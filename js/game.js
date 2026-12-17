// The rules of the game: movement, ghosts, scoring, lives and levels.

import {
    CLEAR_MS,
    DIRS,
    DIR_LIST,
    DOOR_CHAR,
    DOT_POINTS,
    DYING_MS,
    FRUIT_AFTER_SHARE,
    FRUIT_MS,
    GHOST_POINTS,
    MODES,
    MODE_SCHEDULE,
    PELLET_POINTS,
    READY_MS,
    CHALLENGES,
    MAX_COLS,
    MAX_ROWS,
    TILE,
    ghostSetup,
    levelSettings,
    mazeFor,
} from './config.js';
import { t } from './i18n.js';
import { actionFor, getBindings, keyLabel, slotFor } from './controls.js';
import { recordStat } from './stats.js';
import { completeChallenge, recordLevel } from './unlocks.js';
import { getBest, getLastRun, setBest, setLastRun } from './records.js';
import * as view from './render.js';
import { playSound, setAmbience } from './sound.js';
import { ui } from './ui.js';

const DEFAULT_RUN = { style: 'bits', mode: 'classic' };
const CATCH_DISTANCE = 0.55;
const TURN_MEMORY_SECONDS = 0.7;
const MAX_FRAME_SECONDS = 0.05;
// Two players at once make the game harder (faster ghosts) and every point worth more.
const TOGETHER_GHOST_SPEED = 1.1;
const TOGETHER_SCORE_SCALE = 1.5;

// --- Small helpers -------------------------------------------------------------

const isOpposite = (a, b) => a.dx === -b.dx && a.dy === -b.dy;
const opposite = (dir) => ({ dx: -dir.dx, dy: -dir.dy });
const distanceSquared = (a, b) => (a.col - b.col) ** 2 + (a.row - b.row) ** 2;

// Beyond the left and right edge of a tunnel row there is one extra open tile.
function tileAt(maze, col, row) {
    if (maze.tunnelRows.has(row) && (col === -1 || col === maze.cols)) {
        return ' ';
    }
    return maze.rows[row]?.[col] ?? '#';
}

function createEntity(col, row, dir) {
    return { x: col, y: row, dir, fromX: col, fromY: row, targetX: col, targetY: row, atCenter: true, moving: false };
}

// Moves an entity along the grid. It only chooses a direction when it is exactly on a tile,
// so it can never clip a wall. `decide` returns the next direction (or null to stop).
function moveEntity(entity, distance, cols, decide, onArrive) {
    entity.moving = false;

    for (let guard = 0; distance > 1e-6 && guard < 8; guard++) {
        if (entity.atCenter) {
            const dir = decide(entity);
            if (!dir) {
                return;
            }
            entity.dir = dir;
            entity.fromX = entity.x;
            entity.fromY = entity.y;
            entity.targetX = entity.x + dir.dx;
            entity.targetY = entity.y + dir.dy;
            entity.atCenter = false;
        }

        const left = Math.abs(entity.targetX - entity.x) + Math.abs(entity.targetY - entity.y);
        const step = Math.min(distance, left);
        entity.x += entity.dir.dx * step;
        entity.y += entity.dir.dy * step;
        entity.moving = true;
        distance -= step;

        if (step >= left - 1e-9) {
            entity.x = entity.targetX;
            entity.y = entity.targetY;
            entity.atCenter = true;
            if (entity.dir.dx < 0 && entity.x <= -1) {
                entity.x = cols;
            } else if (entity.dir.dx > 0 && entity.x >= cols) {
                entity.x = -1;
            }
            onArrive(entity);
        }
    }
}

// --- The game ------------------------------------------------------------------

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        this.theme = view.readTheme();
        this.run = getLastRun() ?? DEFAULT_RUN;
        this.best = getBest(this.run.style, this.run.mode);
        this.time = 0;
        this.status = 'idle';
        this.paused = false;
        this.particles = [];
        this.floatingTexts = [];

        this.newGame();
        this.status = 'idle';
    }

    // --- Setup -------------------------------------------------------------------

    get mode() {
        return MODES[this.run.mode];
    }

    newGame() {
        this.level = 1;
        this.score = 0;
        this.lives = this.mode.lives;
        this.timeLeftMs = this.mode.timer ? this.mode.timer.startSeconds * 1000 : null;
        this.fruitsEaten = 0;
        this.current = 0;
        this.togetherScores = [0, 0];
        // Two players take turns: the one who is not playing waits here with their own score, lives and board.
        this.profiles = this.twoPlayers ? [null, this.freshProfile()] : [];
        this.startLevel();
    }

    // --- Two players ---------------------------------------------------------------

    get twoPlayers() {
        return this.run.players === 'turns';
    }

    // Two Pac-Men in the same maze at the same time (lives are shared, each has their own score).
    get together() {
        return this.run.players === 'together';
    }

    get scoreScale() {
        return this.mode.scoreScale * (this.together ? TOGETHER_SCORE_SCALE : 1);
    }

    freshProfile() {
        return {
            score: 0,
            lives: this.mode.lives,
            level: 1,
            timeLeftMs: this.mode.timer ? this.mode.timer.startSeconds * 1000 : null,
            fruitsEaten: 0,
            board: null,
        };
    }

    // Everything that belongs to the player in turn, so it can be put back later.
    snapshot() {
        const { score, lives, level, timeLeftMs, fruitsEaten, dots, dotsLeft, totalDots, fruitAtDots, dotsEaten, fruitsShown, diedThisLevel } = this;
        return { score, lives, level, timeLeftMs, fruitsEaten, board: { dots, dotsLeft, totalDots, fruitAtDots, dotsEaten, fruitsShown, diedThisLevel } };
    }

    // Passes the turn to the other player: saves this one, loads the other and starts with "ready".
    switchPlayer() {
        this.profiles[this.current] = this.snapshot();
        this.current = 1 - this.current;
        const { board, ...own } = this.profiles[this.current];
        Object.assign(this, own);
        if (board === null) {
            this.startLevel();
            return;
        }
        this.loadMaze();
        Object.assign(this, board);
        this.fruit = null;
        this.resetPositions();
        this.refreshHud();
    }

    otherPlayerHasLives() {
        return this.twoPlayers && this.profiles[1 - this.current].lives > 0;
    }

    scores() {
        if (this.together) {
            return this.togetherScores;
        }
        return [0, 1].map((player) => (player === this.current ? this.score : this.profiles[player].score));
    }

    // The score cells of the top bar: Score and Best, or one score per player.
    showScores() {
        const isShowingGame = this.status !== 'idle';
        if (this.together && isShowingGame) {
            ui.setVersus(this.scores(), -1);
        } else if (this.twoPlayers && isShowingGame) {
            ui.setVersus(this.scores(), this.current);
        } else {
            ui.setVersus(null);
            ui.setScore(this.score);
            ui.setBest(this.best);
        }
    }

    // The end of a two-player game: who won, and both scores.
    versusMessage() {
        const [first, second] = this.scores();
        return {
            title: first === second ? t('over.draw') : t('over.winner', { n: first > second ? 1 : 2 }),
            text: t('over.versus', { a: first, b: second }),
            primary: t('over.retry'),
            action: 'restart',
            lose: false,
        };
    }

    // Counts something for the statistics and announces the achievements it earned.
    count(name, amount = 1) {
        const earned = recordStat(name, amount);
        if (earned.length > 0) {
            ui.toast(earned.map((id) => t('achievement.earned', { name: t(`ach.${id}.name`) })).join(' · '));
        }
    }

    // Shows one toast for everything that was just unlocked.
    announce(unlocked) {
        const messages = unlocked.map(({ kind, id }) =>
            kind === 'style' ? t('unlocked.style', { name: t(`style.${id}.name`) }) : t('unlocked.skin', { name: t(`skin.${kind}.${id}`) }),
        );
        if (messages.length > 0) {
            ui.toast(messages.join(' · '));
            ui.refreshStyleSwitch();
        }
    }

    completeChallenge(id) {
        this.announce(completeChallenge(id, this.run.mode));
    }

    // The maze and the rules of the current level (also used to bring back a player's saved board).
    loadMaze() {
        this.maze = mazeFor(this.run.style, this.run.mode, this.level);
        this.canvas.width = this.maze.cols * TILE;
        this.canvas.height = this.maze.rowCount * TILE;
        // A smaller maze is shown smaller, so every maze has tiles of the same size on screen.
        this.canvas.style.setProperty('--maze-w', `${(this.maze.cols / MAX_COLS) * 100}%`);
        this.canvas.style.setProperty('--maze-h', `${(this.maze.rowCount / MAX_ROWS) * 100}%`);
        this.settings = levelSettings(this.level);
        this.settings.ghostSpeed *= this.mode.ghostSpeedScale * (this.together ? TOGETHER_GHOST_SPEED : 1);
    }

    startLevel() {
        this.loadMaze();
        this.diedThisLevel = false;
        this.dots = this.maze.rows.map((line) => line.split('').map((char) => (char === '.' || char === 'o' ? char : null)));
        this.dotsLeft = this.dots.flat().filter(Boolean).length;
        this.totalDots = this.dotsLeft;
        this.fruitAtDots = FRUIT_AFTER_SHARE.map((share) => Math.round(this.dotsLeft * share));
        this.dotsEaten = 0;
        this.fruitsShown = 0;
        this.fruit = null;
        this.resetPositions();
        this.refreshHud();

        this.announce(recordLevel(this.level, this.run.mode));
        this.count('topLevel', this.level);
    }

    // Used at the start of a level and after losing a life: the dots stay as they are.
    resetPositions() {
        const spots = this.pacmanSpots();
        // With two, they start back to back: player 1 faces left and player 2 faces right.
        this.pacmen = spots.map((spot, index) => ({
            ...createEntity(spot.col, spot.row, index === 1 ? DIRS.right : DIRS.left),
            desired: null,
            desiredAt: 0,
            active: false,
        }));

        this.ghosts = ghostSetup(this.level, this.maze).map((setup) => ({
            ...createEntity(setup.start.col, setup.start.row, DIRS.up),
            id: setup.id,
            corner: setup.corner,
            releaseMs: setup.releaseMs,
            startCol: setup.start.col,
            mode: setup.releaseMs === 0 ? 'normal' : 'house',
            forceReverse: false,
            frightenedLeftMs: 0,
        }));

        this.playTime = 0;
        this.globalMode = 'scatter';
        this.modeIndex = 0;
        this.modeTimer = MODE_SCHEDULE[0].ms;
        this.frightened = 0;
        this.ghostChain = 0;
        this.statusTimer = READY_MS;
        this.status = 'ready';
    }

    // Where each Pac-Man starts: the maze start, or two tiles of the same corridor in the game for two at once.
    pacmanSpots() {
        const { col, row } = this.maze.start;
        if (!this.together) {
            return [{ col, row }];
        }
        for (const gap of [3, 2, 1]) {
            if (this.canWalk(col - gap, row, false) && this.canWalk(col + gap, row, false)) {
                return [{ col: col - gap, row }, { col: col + gap, row }];
            }
        }
        return [{ col, row }, { col, row }];
    }

    // The first Pac-Man: the one most of the code (and the ghosts of one-player games) cares about.
    get pacman() {
        return this.pacmen[0];
    }

    // Starts a game with the chosen style and mode (or repeats the last one).
    start(run = this.run) {
        this.run = run;
        this.best = getBest(run.style, run.mode);
        setLastRun(run);
        ui.setStyle(run.style);
        this.paused = false;
        this.newGame();
        ui.hideOverlay();
        playSound('start');
        this.count('games');
        if (this.together) {
            ui.toast(t('together.hint', { p1: this.keysOf(0), p2: this.keysOf(1) }));
        }
    }

    // The four direction keys of a player, e.g. "W A S D" (or "arrows"), to remind who plays with what.
    // The pixel font has no arrow symbols, so arrows are written as a word.
    keysOf(slot) {
        const bindings = getBindings();
        const codes = ['up', 'left', 'down', 'right'].map((action) => bindings[action][slot]);
        return codes.every((code) => code?.startsWith('Arrow')) ? t('together.arrows') : codes.map(keyLabel).join(' ');
    }

    // The quiet loop under the game: siren, scared ghosts or eyes going home. Silent when not playing.
    updateAmbience() {
        if (this.paused || this.status !== 'playing') {
            setAmbience(null);
        } else if (this.ghosts.some((ghost) => ghost.mode === 'eaten')) {
            setAmbience('eyes');
        } else if (this.frightened > 0) {
            setAmbience('scared');
        } else {
            setAmbience('siren', 1 - this.dotsLeft / this.totalDots);
        }
    }

    // True while a game is running, so switching style would lose it.
    isPlaying() {
        return ['playing', 'dying', 'clear'].includes(this.status);
    }

    // The style button of the top bar: in the menus it only changes the look; in a game it starts a new one.
    switchStyle(style) {
        if (this.isPlaying()) {
            this.start({ style, mode: this.run.mode, players: this.run.players });
        } else {
            ui.setStyle(style);
        }
    }

    // Gives up the current game and goes back to the main menu.
    toMenu() {
        this.paused = false;
        this.newGame();
        this.status = 'idle';
        this.refreshHud();
        ui.showScreen('menu');
    }

    refreshHud() {
        this.showScores();
        ui.setLevel(this.level);
        ui.setLives(this.lives);
        ui.setTime(this.timeLeftMs);
    }

    refreshTheme() {
        view.setRenderStyle(document.documentElement.dataset.style ?? this.run.style);
        this.theme = view.readTheme();
        view.resetRenderCache();
    }

    // --- Input -------------------------------------------------------------------

    // A turn is remembered for a moment, so pressing a direction slightly before a corner still works.
    steer(name, player = 0) {
        if (this.status !== 'playing' && this.status !== 'ready') {
            return;
        }
        const pacman = this.pacmen[player] ?? this.pacmen[0];
        pacman.desired = DIRS[name];
        pacman.desiredAt = this.time;
        pacman.active = true;
    }

    togglePause() {
        if (this.status !== 'playing' && this.status !== 'ready') {
            return;
        }
        this.paused = !this.paused;
        if (this.paused) {
            ui.showMessage({ title: t('pause.title'), text: t('pause.text'), primary: t('pause.resume'), action: 'resume' });
        } else {
            ui.hideOverlay();
        }
    }

    // Pauses if a game is running (used when the help panel opens).
    pause() {
        if (!this.paused) {
            this.togglePause();
        }
    }

    // --- Update ------------------------------------------------------------------

    update(seconds) {
        this.time += seconds;
        this.updateEffects(seconds);
        this.updateAmbience();

        if (this.paused || this.status === 'idle' || this.status === 'over') {
            return;
        }

        const ms = seconds * 1000;
        if (this.status === 'ready') {
            this.statusTimer -= ms;
            if (this.statusTimer <= 0) {
                this.status = 'playing';
            }
        } else if (this.status === 'playing') {
            this.count('seconds', seconds);
            this.tick(seconds);
        } else if (this.status === 'dying') {
            this.statusTimer -= ms;
            if (this.statusTimer <= 0) {
                this.afterDeath();
            }
        } else if (this.status === 'clear') {
            this.statusTimer -= ms;
            if (this.statusTimer <= 0) {
                this.level += 1;
                this.addTime(this.mode.timer?.perLevelSeconds ?? 0);
                this.startLevel();
            }
        }
    }

    updateEffects(seconds) {
        for (const particle of this.particles) {
            particle.x += particle.vx * seconds;
            particle.y += particle.vy * seconds;
            particle.life -= seconds * 1.8;
        }
        this.particles = this.particles.filter((particle) => particle.life > 0);

        for (const text of this.floatingTexts) {
            text.y -= 26 * seconds;
            text.life -= seconds * 0.9;
        }
        this.floatingTexts = this.floatingTexts.filter((text) => text.life > 0);
    }

    tick(seconds) {
        const ms = seconds * 1000;
        this.playTime += ms;

        if (this.timeLeftMs !== null) {
            this.timeLeftMs -= ms;
            ui.setTime(this.timeLeftMs);
            if (this.timeLeftMs <= 0) {
                this.timeUp();
                return;
            }
        }

        this.updateModes(ms);
        this.releaseGhosts();
        this.movePacman(seconds);
        if (this.status !== 'playing') {
            return;
        }
        this.moveGhosts(seconds);
        this.checkCollisions();
        this.updateFruit(ms);
    }

    updateModes(ms) {
        if (this.frightened > 0) {
            this.frightened -= ms;
            for (const ghost of this.ghosts) {
                ghost.frightenedLeftMs = this.frightened;
            }
            if (this.frightened <= 0) {
                this.frightened = 0;
                for (const ghost of this.ghosts) {
                    if (ghost.mode === 'frightened') {
                        ghost.mode = 'normal';
                    }
                }
            }
            return;
        }

        this.modeTimer -= ms;
        if (this.modeTimer <= 0 && this.modeIndex < MODE_SCHEDULE.length - 1) {
            this.modeIndex += 1;
            this.globalMode = MODE_SCHEDULE[this.modeIndex].mode;
            this.modeTimer = MODE_SCHEDULE[this.modeIndex].ms;
            for (const ghost of this.ghosts) {
                ghost.forceReverse = ghost.mode === 'normal';
            }
        }
    }

    releaseGhosts() {
        for (const ghost of this.ghosts) {
            if (ghost.mode === 'house' && this.playTime >= ghost.releaseMs) {
                ghost.mode = 'leaving';
            }
        }
    }

    // --- Pac-Man -----------------------------------------------------------------

    movePacman(seconds) {
        for (const pacman of this.pacmen) {
            this.movePacmanEntity(pacman, seconds);
        }
    }

    movePacmanEntity(pacman, seconds) {
        if (!pacman.active) {
            return;
        }
        if (this.time - pacman.desiredAt > TURN_MEMORY_SECONDS) {
            pacman.desired = null;
        }

        // Turning around is allowed anywhere, not only on a tile.
        if (!pacman.atCenter && pacman.desired && isOpposite(pacman.desired, pacman.dir)) {
            [pacman.fromX, pacman.targetX] = [pacman.targetX, pacman.fromX];
            [pacman.fromY, pacman.targetY] = [pacman.targetY, pacman.fromY];
            pacman.dir = pacman.desired;
        }

        moveEntity(
            pacman,
            this.settings.playerSpeed * seconds,
            this.maze.cols,
            (entity) => this.choosePacmanDirection(entity),
            (entity) => this.onPacmanArrive(entity),
        );
    }

    // The Pac-Man a ghost chases: the closest one.
    nearestPacman(ghost) {
        return this.pacmen.reduce((best, pacman) =>
            Math.hypot(ghost.x - pacman.x, ghost.y - pacman.y) < Math.hypot(ghost.x - best.x, ghost.y - best.y) ? pacman : best,
        );
    }

    playerOf(pacman) {
        return this.pacmen.indexOf(pacman);
    }

    choosePacmanDirection(pacman) {
        const wanted = pacman.desired;
        if (wanted && this.canWalk(pacman.x + wanted.dx, pacman.y + wanted.dy, false)) {
            return wanted;
        }
        if (this.canWalk(pacman.x + pacman.dir.dx, pacman.y + pacman.dir.dy, false)) {
            return pacman.dir;
        }
        return null;
    }

    onPacmanArrive(pacman) {
        const col = Math.round(pacman.x);
        const row = Math.round(pacman.y);
        const kind = this.dots[row]?.[col];
        if (!kind) {
            return;
        }

        this.dots[row][col] = null;
        this.dotsLeft -= 1;
        this.dotsEaten += 1;
        this.count('dots');

        if (kind === 'o') {
            playSound('pellet');
            this.addScore(PELLET_POINTS, this.playerOf(pacman));
            this.frightenGhosts();
        } else {
            playSound('waka');
            this.addScore(DOT_POINTS, this.playerOf(pacman));
        }

        if (this.fruitsShown < this.fruitAtDots.length && this.dotsEaten >= this.fruitAtDots[this.fruitsShown]) {
            this.fruitsShown += 1;
            this.fruit = { ...this.settings.fruit, leftMs: FRUIT_MS };
        }

        if (this.dotsLeft === 0) {
            this.clearLevel();
        }
    }

    frightenGhosts() {
        this.ghostChain = 0;
        this.frightened = this.settings.frightenedMs;
        for (const ghost of this.ghosts) {
            if (ghost.mode === 'normal' && ghost.id !== 'immune') {
                ghost.mode = 'frightened';
                ghost.forceReverse = true;
                ghost.frightenedLeftMs = this.frightened;
            }
        }
    }

    // --- Ghosts ------------------------------------------------------------------

    moveGhosts(seconds) {
        for (const ghost of this.ghosts) {
            if (ghost.mode === 'house') {
                continue;
            }
            moveEntity(
                ghost,
                this.ghostSpeed(ghost) * seconds,
                this.maze.cols,
                (entity) => this.chooseGhostDirection(entity),
                (entity) => this.onGhostArrive(entity),
            );
        }
    }

    ghostSpeed(ghost) {
        const { ghostSpeed, frightenedSpeed, eatenSpeed, leavingSpeed } = this.settings;
        const speeds = { normal: ghostSpeed, frightened: frightenedSpeed, eaten: eatenSpeed, leaving: leavingSpeed };
        if (ghost.id === 'rager' && ghost.mode === 'normal') {
            // Up to 40 % faster as the last dots disappear.
            return speeds.normal * (1 + 0.4 * (1 - this.dotsLeft / this.totalDots));
        }
        return speeds[ghost.mode];
    }

    canWalk(col, row, isGhostAllowedThroughDoor) {
        const tile = tileAt(this.maze, col, row);
        if (tile === '#') {
            return false;
        }
        return tile !== DOOR_CHAR || isGhostAllowedThroughDoor;
    }

    chooseGhostDirection(ghost) {
        const canPassDoor = ghost.mode === 'leaving' || ghost.mode === 'eaten';
        const canEnter = (dir) => this.canWalk(ghost.x + dir.dx, ghost.y + dir.dy, canPassDoor);

        if (ghost.forceReverse) {
            ghost.forceReverse = false;
            const back = opposite(ghost.dir);
            if (canEnter(back)) {
                return back;
            }
        }

        let options = DIR_LIST.filter((dir) => canEnter(dir) && !isOpposite(dir, ghost.dir));
        if (options.length === 0) {
            options = DIR_LIST.filter(canEnter);
        }
        if (ghost.mode === 'frightened') {
            return options[Math.floor(Math.random() * options.length)];
        }

        const target = this.ghostTarget(ghost);
        let best = options[0];
        let bestDistance = Infinity;
        for (const dir of options) {
            const distance = distanceSquared({ col: ghost.x + dir.dx, row: ghost.y + dir.dy }, target);
            if (distance < bestDistance) {
                best = dir;
                bestDistance = distance;
            }
        }
        return best;
    }

    // Each ghost has its own personality when chasing.
    ghostTarget(ghost) {
        if (ghost.mode === 'eaten') {
            return this.maze.center;
        }
        if (ghost.mode === 'leaving') {
            return this.maze.exit;
        }
        if (this.globalMode === 'scatter' && ghost.id !== 'rager') {
            return ghost.corner;
        }

        const pacman = this.nearestPacman(ghost);
        const pacTile = { col: Math.round(pacman.x), row: Math.round(pacman.y) };
        const ahead = (tiles) => ({ col: pacTile.col + pacman.dir.dx * tiles, row: pacTile.row + pacman.dir.dy * tiles });

        if (ghost.id === 'ambusher') {
            return ahead(4);
        }
        if (ghost.id === 'mirror') {
            return { col: this.maze.cols - 1 - pacTile.col, row: this.maze.rowCount - 1 - pacTile.row };
        }
        if (ghost.id === 'immune') {
            return ahead(2);
        }
        if (ghost.id === 'flanker') {
            const chaser = this.ghosts[0];
            const pivot = ahead(2);
            return { col: 2 * pivot.col - Math.round(chaser.x), row: 2 * pivot.row - Math.round(chaser.y) };
        }
        if (ghost.id === 'wanderer') {
            const isFar = distanceSquared({ col: ghost.x, row: ghost.y }, pacTile) > 64;
            return isFar ? pacTile : ghost.corner;
        }
        return pacTile;
    }

    onGhostArrive(ghost) {
        if (ghost.mode === 'eaten' && ghost.x === this.maze.center.col && ghost.y === this.maze.center.row) {
            ghost.mode = 'leaving';
        } else if (ghost.mode === 'leaving' && ghost.x === this.maze.exit.col && ghost.y === this.maze.exit.row) {
            ghost.mode = 'normal';
        }
    }

    // --- Collisions, fruit and scoring ---------------------------------------------

    checkCollisions() {
        for (const ghost of this.ghosts) {
            if (ghost.mode === 'house' || ghost.mode === 'eaten') {
                continue;
            }
            const caught = this.pacmen.find((pacman) => Math.hypot(ghost.x - pacman.x, ghost.y - pacman.y) <= CATCH_DISTANCE);
            if (!caught) {
                continue;
            }
            if (ghost.mode === 'frightened') {
                this.eatGhost(ghost, this.playerOf(caught));
            } else {
                this.killPacman();
                return;
            }
        }
    }

    eatGhost(ghost, player = 0) {
        const points = GHOST_POINTS[Math.min(this.ghostChain, GHOST_POINTS.length - 1)];
        ui.vibrate(40);
        this.ghostChain += 1;
        this.count('ghosts');
        this.count('combo', this.ghostChain);
        if (this.ghostChain >= CHALLENGES.combo.ghostsAtOnce) {
            this.completeChallenge('combo');
        }
        ghost.mode = 'eaten';
        this.addScore(points, player);
        this.burst(ghost.x, ghost.y, this.theme.scared);
        this.floatText(ghost.x, ghost.y, points * this.scoreScale);
        const bonus = this.mode.timer?.perGhostSeconds ?? 0;
        if (bonus > 0) {
            this.addTime(bonus);
            this.floatText(ghost.x, ghost.y + 0.9, `+${bonus}s`);
        }
        playSound('ghost');
    }

    addTime(seconds) {
        if (this.timeLeftMs !== null && seconds > 0) {
            this.timeLeftMs += seconds * 1000;
            ui.setTime(this.timeLeftMs);
        }
    }

    timeUp() {
        this.timeLeftMs = 0;
        ui.setTime(0);
        if (this.twoPlayers) {
            // Out of time means out of the game for this player; the other one carries on if they can.
            this.lives = 0;
            if (this.otherPlayerHasLives()) {
                this.switchPlayer();
                return;
            }
        }
        this.status = 'over';
        ui.showMessage(
            this.twoPlayers || this.together
                ? this.versusMessage()
                : {
                      title: t('over.title'),
                      text: t('over.timeUp', { level: this.level, score: this.score }),
                      primary: t('over.retry'),
                      action: 'restart',
                      lose: true,
                  },
        );
    }

    updateFruit(ms) {
        if (!this.fruit) {
            return;
        }
        this.fruit.leftMs -= ms;
        const eater = this.pacmen.find((pacman) => Math.hypot(pacman.x - this.maze.fruitSpot.col, pacman.y - this.maze.fruitSpot.row) < 0.6);
        if (eater) {
            this.addScore(this.fruit.points, this.playerOf(eater));
            this.burst(this.maze.fruitSpot.col, this.maze.fruitSpot.row, this.theme.pellet);
            this.floatText(this.maze.fruitSpot.col, this.maze.fruitSpot.row, this.fruit.points * this.scoreScale);
            playSound('fruit');
            this.count('fruits');
            this.fruit = null;
            this.fruitsEaten += 1;
            if (this.fruitsEaten >= CHALLENGES.fruits.perRun) {
                this.completeChallenge('fruits');
            }
        } else if (this.fruit.leftMs <= 0) {
            this.fruit = null;
        }
    }

    addScore(points, player = 0) {
        const earned = Math.round(points * this.scoreScale);
        if (this.together) {
            this.togetherScores[player] += earned;
        }
        this.score = this.together ? Math.max(...this.togetherScores) : this.score + earned;
        this.count('topScore', this.score);
        if (this.score >= CHALLENGES.score.points) {
            this.completeChallenge('score');
        }
        // Records are for one player; two at once (with their own scoring) do not compete with them.
        if (!this.together && this.score > this.best) {
            this.best = this.score;
            setBest(this.run.style, this.run.mode, this.best);
        }
        this.showScores();
    }

    // --- Life cycle ----------------------------------------------------------------

    killPacman() {
        this.status = 'dying';
        this.statusTimer = DYING_MS;
        this.lives -= 1;
        this.count('deaths');
        this.diedThisLevel = true;
        ui.setLives(this.lives);
        playSound('death');
        ui.vibrate([120, 60, 200]);
    }

    afterDeath() {
        if (this.otherPlayerHasLives()) {
            this.switchPlayer();
            return;
        }
        if (this.lives > 0) {
            this.resetPositions();
            return;
        }
        this.status = 'over';
        ui.showMessage(
            this.twoPlayers || this.together
                ? this.versusMessage()
                : {
                      title: t('over.title'),
                      text: t('over.text', { level: this.level, score: this.score }),
                      primary: t('over.retry'),
                      action: 'restart',
                      lose: true,
                  },
        );
    }

    clearLevel() {
        this.status = 'clear';
        this.statusTimer = CLEAR_MS;
        this.fruit = null;
        if (this.level >= CHALLENGES.flawless.fromLevel && !this.diedThisLevel) {
            this.completeChallenge('flawless');
        }
        playSound('victory');
    }

    // --- Effects -------------------------------------------------------------------

    burst(col, row, color) {
        if (ui.options.effects === 'reduced') {
            return;
        }
        for (let i = 0; i < 14; i++) {
            const angle = (i / 14) * Math.PI * 2;
            const speed = 90 + Math.random() * 90;
            this.particles.push({
                x: (col + 0.5) * TILE,
                y: (row + 0.5) * TILE,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 3 + Math.random() * 3,
                life: 1,
                color,
            });
        }
    }

    floatText(col, row, points) {
        this.floatingTexts.push({ x: (col + 0.5) * TILE, y: (row + 0.5) * TILE, label: String(points), life: 1 });
    }

    // --- Drawing -------------------------------------------------------------------

    // Player 2 gets another skin so the two Pac-Men can be told apart.
    skinOfPlayer(index) {
        if (index === 0) {
            return ui.skins.pacman;
        }
        return ui.skins.pacman === 'cheese' ? 'classic' : 'cheese';
    }

    draw() {
        const { ctx, theme } = this;
        const isClearing = this.status === 'clear';
        const isDying = this.status === 'dying';
        const dyingProgress = isDying ? Math.min(Math.max((1 - this.statusTimer / DYING_MS - 0.12) / 0.88, 0), 1) : null;

        view.drawBoardBackground(ctx, this.maze, theme);
        view.drawMaze(ctx, this.maze, theme, isClearing && Math.floor(this.time * 5) % 2 === 0);
        view.drawDots(ctx, theme, this.dots, this.time);

        if (this.fruit) {
            view.drawFruit(ctx, this.maze, this.fruit.name);
        }
        if (!isClearing && !(isDying && dyingProgress > 0)) {
            for (const ghost of this.ghosts) {
                view.drawGhost(ctx, theme, ui.skins.ghost, ghost, this.time);
            }
        }
        this.pacmen.forEach((pacman, index) => {
            view.drawPacman(ctx, theme, this.skinOfPlayer(index), pacman, this.time, dyingProgress);
        });
        if (this.together) {
            this.pacmen.forEach((pacman, index) => view.drawPlayerTag(ctx, theme, pacman, t('hud.versus', { n: index + 1 }), index === 0));
        }

        view.drawParticles(ctx, this.particles);
        view.drawFloatingTexts(ctx, theme, this.floatingTexts);

        if (this.status === 'ready') {
            view.drawBanner(ctx, this.maze, theme, this.twoPlayers ? t('banner.player', { n: this.current + 1 }) : t('banner.ready'));
        } else if (isClearing) {
            view.drawBanner(ctx, this.maze, theme, t('banner.level', { n: this.level + 1 }));
        }
    }
}

// --- Start-up --------------------------------------------------------------------

const game = new Game(document.getElementById('canvas'));
game.refreshHud();

let lastFrame = performance.now();
function frame(now) {
    const seconds = Math.min((now - lastFrame) / 1000, MAX_FRAME_SECONDS);
    lastFrame = now;
    game.update(seconds);
    game.draw();
    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

ui.init({
    start: (run) => game.start(run),
    resume: () => game.togglePause(),
    restart: () => game.start(),
    toMenu: () => game.toMenu(),
    themeChanged: () => game.refreshTheme(),
    switchStyle: (style) => game.switchStyle(style),
    isPlaying: () => game.isPlaying(),
    pause: () => game.pause(),
});
ui.onSteer((direction) => game.steer(direction));

document.addEventListener('keydown', (event) => {
    const action = actionFor(event.code);
    if (action === 'pause') {
        game.togglePause();
    } else if (action) {
        event.preventDefault();
        // Two at once: the first key of each action is player 1, the second one player 2.
        game.steer(action, game.together ? slotFor(event.code) : 0);
    }
});

// Never keep running behind the user's back.
document.addEventListener('visibilitychange', () => {
    if (document.hidden && !game.paused) {
        game.togglePause();
    }
});

// Handy for testing from the console.
window.pacman = game;
window.pacmanUi = ui;
