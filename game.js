// Pac-Man built with Phaser 3. The page (index.html) owns the HUD and the overlays;
// this file owns the game itself and talks to the page through the small `ui` object.

const GAME_WIDTH = 1152;
const GAME_HEIGHT = 1344;

const PLAYER_SPEED = 160;
const PLAYER_START = { x: 120, y: 672 };
// The sprites are 64px but the corridors are tight, so the hitboxes are smaller than the art.
const PLAYER_HITBOX = 44;
const GHOST_HITBOX = 40;
// How far ahead a turn is checked. It must be larger than the gap between Pac-Man and the wall,
// otherwise a wall right next to the corridor is mistaken for an opening.
const TURN_LOOKAHEAD = 24;

const WALL_TILES = [34, 36];
const POINT_TILE = 149;
const POINT_VALUE = 10;

const START_LIVES = 3;
const INVULNERABLE_MS = 2000;
const DEATH_PAUSE_MS = 900;
const BEST_SCORE_KEY = 'pacman-best-score';

const DIRECTIONS = {
    left: { x: -PLAYER_SPEED, y: 0 },
    right: { x: PLAYER_SPEED, y: 0 },
    up: { x: 0, y: -PLAYER_SPEED },
    down: { x: 0, y: PLAYER_SPEED },
};

const KEY_DIRECTIONS = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
};

// Frames of the ghost sheet for each direction (two frames per direction).
const GHOST_FRAMES = {
    right: { start: 0, end: 1 },
    left: { start: 2, end: 3 },
    up: { start: 4, end: 5 },
    down: { start: 6, end: 7 },
};

// Each ghost walks a fixed loop. A step moves one axis to a target in `duration` ms.
// `hue` recolours the red sprite sheet so the four ghosts look different.
const GHOSTS = [
    {
        start: { x: 970, y: 670 },
        hue: 0,
        steps: [
            { x: 735, duration: 2000 },
            { y: 320, duration: 2000 },
            { x: 960, duration: 2000 },
            { y: 670, duration: 2000 },
        ],
    },
    {
        start: { x: 514, y: 220 },
        hue: 180,
        steps: [
            { x: 65, duration: 2000 },
            { y: 65, duration: 2000 },
            { x: 513, duration: 2000 },
            { y: 225, duration: 2000 },
        ],
    },
    {
        start: { x: 288, y: 1022 },
        hue: 300,
        steps: [
            { x: 510, duration: 1700 },
            { y: 1245, duration: 1700 },
            { x: 70, duration: 1700 },
            { y: 1150, duration: 1700 },
            { x: 285, duration: 1700 },
            { y: 1025, duration: 1700 },
        ],
    },
    {
        start: { x: 640, y: 1022 },
        hue: 30,
        steps: [
            { x: 1020, duration: 1700 },
            { y: 1150, duration: 1700 },
            { x: 1088, duration: 1700 },
            { y: 1245, duration: 1700 },
            { x: 638, duration: 1700 },
            { y: 1025, duration: 1700 },
        ],
    },
];

// ---------------------------------------------------------------------------
// Page (DOM) helpers
// ---------------------------------------------------------------------------

const ui = {
    score: document.getElementById('score'),
    best: document.getElementById('best'),
    lives: document.getElementById('lives'),
    overlay: document.getElementById('overlay'),
    overlayTitle: document.getElementById('overlay-title'),
    overlayText: document.getElementById('overlay-text'),
    overlayButton: document.getElementById('overlay-button'),
    muteButton: document.getElementById('mute'),

    setScore(value) {
        this.score.textContent = value;
    },

    setBest(value) {
        this.best.textContent = value;
    },

    setLives(count) {
        this.lives.innerHTML = '<span class="life"></span>'.repeat(Math.max(count, 0));
    },

    showOverlay({ title, text, button, lose = false }) {
        this.overlayTitle.textContent = title;
        this.overlayTitle.classList.toggle('overlay__title--lose', lose);
        this.overlayText.textContent = text;
        this.overlayButton.textContent = button;
        this.overlay.classList.remove('overlay--hidden');
        this.overlayButton.focus();
    },

    hideOverlay() {
        this.overlay.classList.add('overlay--hidden');
    },
};

function loadBestScore() {
    return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

class PacmanScene extends Phaser.Scene {
    constructor() {
        super('pacman');
    }

    preload() {
        this.load.image('tiles-walls', 'assets/azulejos.png');
        this.load.image('tiles-floor', 'assets/pacman-tiles.png');
        this.load.image('tiles-points', 'assets/puntos.png');
        this.load.tilemapTiledJSON('map', 'assets/MapaPacman.json');

        for (const direction of ['left', 'right', 'up', 'down']) {
            const file = { left: 'izquierda', right: 'derecha', up: 'arriba', down: 'abajo' }[direction];
            this.load.spritesheet(`pacman-${direction}`, `assets/sprites/pacman${file}.png`, {
                frameWidth: 64,
                frameHeight: 64,
            });
        }
        this.load.spritesheet('ghost-0', 'assets/fantasmas.png', { frameWidth: 64, frameHeight: 64 });

        this.load.audio('chomp', 'assets/pacmanchomp.wav');
        this.load.audio('death', 'assets/pacmandeath.wav');
        this.load.audio('victory', 'assets/pacmanvictory.wav');
    }

    create() {
        this.score = 0;
        this.lives = START_LIVES;
        this.heading = null;
        this.pendingHeading = null;
        this.pendingUntil = 0;
        this.invulnerableUntil = 0;
        this.state = 'playing';

        this.createMap();
        this.createPlayer();
        this.createGhosts();
        this.createInput();

        ui.setScore(0);
        ui.setBest(loadBestScore());
        ui.setLives(this.lives);

        // Lets the page (touch buttons, swipes) steer Pac-Man.
        window.steerPacman = (direction) => this.steer(direction);
    }

    // --- Setup ---------------------------------------------------------------

    createMap() {
        const map = this.make.tilemap({ key: 'map', tileWidth: 32, tileHeight: 32 });
        const walls = map.addTilesetImage('azulejos', 'tiles-walls');
        const floor = map.addTilesetImage('pacman-tiles', 'tiles-floor');
        const points = map.addTilesetImage('puntos', 'tiles-points');

        this.walls = map.createLayer('pared', walls, 0, 0);
        map.createLayer('suelo', floor, 0, 0);
        this.points = map.createLayer('point', points, 0, 30);

        this.walls.setCollision(WALL_TILES, true);
        this.points.setTileIndexCallback(POINT_TILE, this.eatPoint, this);

        // Counted from the map so the win condition never goes out of sync with it.
        this.pointsLeft = this.points.filterTiles((tile) => tile.index === POINT_TILE).length;
    }

    createPlayer() {
        for (const direction of Object.keys(DIRECTIONS)) {
            const key = `pacman-${direction}`;
            if (!this.anims.exists(key)) {
                this.anims.create({
                    key,
                    frames: this.anims.generateFrameNumbers(key, { start: 0, end: 2 }),
                    frameRate: 12,
                    repeat: -1,
                });
            }
        }

        this.player = this.physics.add.sprite(PLAYER_START.x, PLAYER_START.y, 'pacman-left');
        this.player.body.setSize(PLAYER_HITBOX, PLAYER_HITBOX, true);

        this.physics.add.collider(this.player, this.walls);
        this.physics.add.overlap(this.player, this.points);
    }

    createGhosts() {
        this.ghosts = GHOSTS.map((config, index) => {
            const texture = this.ensureGhostTexture(index, config.hue);
            this.createGhostAnimations(texture);

            const ghost = this.physics.add.sprite(config.start.x, config.start.y, texture);
            ghost.body.setSize(GHOST_HITBOX, GHOST_HITBOX, true);
            ghost.texturePrefix = texture;
            ghost.lastX = ghost.x;
            ghost.lastY = ghost.y;

            this.tweens.timeline({
                loop: -1,
                tweens: config.steps.map((step) => ({ targets: ghost, ease: 'Power1', ...step })),
            });

            this.physics.add.overlap(this.player, ghost, () => this.onGhostHit());
            return ghost;
        });
    }

    // Ghost 0 uses the sheet as it is; the others are the same sheet with its hue rotated.
    ensureGhostTexture(index, hue) {
        const key = `ghost-${index}`;
        if (this.textures.exists(key)) {
            return key;
        }

        const source = this.textures.get('ghost-0').getSourceImage();
        const canvas = this.textures.createCanvas(key, source.width, source.height);
        const context = canvas.getContext();
        context.filter = `hue-rotate(${hue}deg)`;
        context.drawImage(source, 0, 0);
        canvas.refresh();

        for (let frame = 0; frame < source.width / 64; frame++) {
            canvas.add(frame, 0, frame * 64, 0, 64, 64);
        }
        return key;
    }

    createGhostAnimations(texture) {
        for (const [direction, frames] of Object.entries(GHOST_FRAMES)) {
            const key = `${texture}-${direction}`;
            if (!this.anims.exists(key)) {
                this.anims.create({
                    key,
                    frames: this.anims.generateFrameNumbers(texture, frames),
                    frameRate: 8,
                    repeat: -1,
                });
            }
        }
    }

    // Listening to key events (instead of polling) catches even very quick taps.
    createInput() {
        this.input.keyboard.on('keydown', (event) => {
            const direction = KEY_DIRECTIONS[event.code];
            if (direction) {
                this.steer(direction);
            }
        });
    }

    // --- Game loop -----------------------------------------------------------

    update(time) {
        if (this.state !== 'playing') {
            return;
        }

        this.movePlayer(time);
        this.animateGhosts();
        this.blinkWhileInvulnerable(time);
    }

    // The requested turn is remembered for a moment, so pressing a direction just before
    // a corner still takes the turn once the corridor opens.
    steer(direction) {
        if (this.state !== 'playing' || direction === this.heading) {
            return;
        }
        this.pendingHeading = direction;
        this.pendingUntil = this.time.now + 400;
    }

    movePlayer(time) {
        if (this.pendingHeading && time > this.pendingUntil) {
            this.pendingHeading = null;
        }

        if (this.pendingHeading && this.canMove(this.pendingHeading)) {
            this.heading = this.pendingHeading;
            this.pendingHeading = null;
        }

        if (this.heading) {
            const velocity = DIRECTIONS[this.heading];
            this.player.setVelocity(velocity.x, velocity.y);
            this.player.anims.play(`pacman-${this.heading}`, true);
        }

        const isBlocked = this.player.body.speed < 5;
        if (this.heading && isBlocked) {
            this.player.anims.pause();
        } else {
            this.player.anims.resume();
        }
    }

    // True when a small step in `direction` does not hit a wall.
    canMove(direction) {
        const probe = TURN_LOOKAHEAD;
        const { x, y } = DIRECTIONS[direction];
        const body = this.player.body;
        const dx = Math.sign(x) * probe;
        const dy = Math.sign(y) * probe;

        const corners = [
            [body.left, body.top],
            [body.right, body.top],
            [body.left, body.bottom],
            [body.right, body.bottom],
        ];
        return corners.every(([cornerX, cornerY]) => {
            const tile = this.walls.getTileAtWorldXY(cornerX + dx - (dx > 0 ? 1 : 0), cornerY + dy - (dy > 0 ? 1 : 0));
            return !tile || !tile.collides;
        });
    }

    animateGhosts() {
        for (const ghost of this.ghosts) {
            const dx = ghost.x - ghost.lastX;
            const dy = ghost.y - ghost.lastY;
            ghost.lastX = ghost.x;
            ghost.lastY = ghost.y;

            if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
                continue;
            }
            const direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
            ghost.anims.play(`${ghost.texturePrefix}-${direction}`, true);
        }
    }

    blinkWhileInvulnerable(time) {
        const isInvulnerable = time < this.invulnerableUntil;
        this.player.setAlpha(isInvulnerable && Math.floor(time / 120) % 2 === 0 ? 0.35 : 1);
    }

    // --- Events --------------------------------------------------------------

    eatPoint(_sprite, tile) {
        this.points.removeTileAt(tile.x, tile.y);
        this.sound.play('chomp');

        this.score += POINT_VALUE;
        this.pointsLeft -= 1;
        ui.setScore(this.score);
        this.saveBestScore();

        if (this.pointsLeft === 0) {
            this.win();
        }
    }

    onGhostHit() {
        if (this.state !== 'playing' || this.time.now < this.invulnerableUntil) {
            return;
        }

        this.state = 'dying';
        this.lives -= 1;
        ui.setLives(this.lives);

        this.sound.play('death');
        this.physics.pause();
        this.tweens.pauseAll();
        this.player.setTint(0xff4040);

        this.time.delayedCall(DEATH_PAUSE_MS, () => {
            if (this.lives <= 0) {
                this.lose();
            } else {
                this.respawn();
            }
        });
    }

    respawn() {
        this.player.clearTint();
        this.player.setPosition(PLAYER_START.x, PLAYER_START.y);
        this.player.setVelocity(0, 0);
        this.heading = null;
        this.pendingHeading = null;

        this.invulnerableUntil = this.time.now + INVULNERABLE_MS;
        this.state = 'playing';
        this.physics.resume();
        this.tweens.resumeAll();
    }

    win() {
        this.finish('victory');
        this.sound.play('victory');
        ui.showOverlay({
            title: '¡VICTORIA!',
            text: `Te has comido todos los puntos. Puntuación: ${this.score}`,
            button: 'JUGAR OTRA VEZ',
        });
    }

    lose() {
        this.finish('lost');
        ui.showOverlay({
            title: 'GAME OVER',
            text: `Te han atrapado los fantasmas. Puntuación: ${this.score}`,
            button: 'REINTENTAR',
            lose: true,
        });
    }

    finish(state) {
        this.state = state;
        this.physics.pause();
        this.tweens.pauseAll();
        this.player.setVelocity(0, 0);
        this.player.setAlpha(1);
        this.saveBestScore();
    }

    saveBestScore() {
        if (this.score > loadBestScore()) {
            localStorage.setItem(BEST_SCORE_KEY, this.score);
            ui.setBest(this.score);
        }
    }
}

// ---------------------------------------------------------------------------
// Start-up: the game is created on the first click so the browser allows audio.
// ---------------------------------------------------------------------------

let game = null;
let muted = false;

function startGame() {
    ui.hideOverlay();

    if (game) {
        game.scene.getScene('pacman').scene.restart();
        return;
    }

    game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: 'game',
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        backgroundColor: '#000000',
        pixelArt: true,
        physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: PacmanScene,
    });
    game.sound.mute = muted;
}

ui.setBest(loadBestScore());
ui.setLives(START_LIVES);
ui.overlayButton.addEventListener('click', startGame);

ui.muteButton.addEventListener('click', () => {
    muted = !muted;
    ui.muteButton.textContent = muted ? '🔇' : '🔊';
    if (game) {
        game.sound.mute = muted;
    }
});

// Touch controls: on-screen arrows and swipes on the board.
document.querySelectorAll('[data-direction]').forEach((button) => {
    button.addEventListener('pointerdown', () => window.steerPacman?.(button.dataset.direction));
});

const SWIPE_MIN_DISTANCE = 30;
let swipeStart = null;
const board = document.getElementById('board');

board.addEventListener('pointerdown', (event) => {
    swipeStart = { x: event.clientX, y: event.clientY };
});

board.addEventListener('pointerup', (event) => {
    if (!swipeStart) {
        return;
    }
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN_DISTANCE) {
        return;
    }
    const direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    window.steerPacman?.(direction);
});
