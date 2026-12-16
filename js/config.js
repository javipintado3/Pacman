import { MAZE_HALVES } from './mazes.js';

// Game constants: the maze, the speeds and the rules of each level.

export const TILE = 48;

// The maze drawings live in mazes.js; everything else about a maze is worked out from its drawing.
export const DOOR_CHAR = '-';

const mirror = (half) => half + half.slice(0, -1).split('').reverse().join('');

function locate(rows, char) {
    const row = rows.findIndex((line) => line.includes(char));
    return row < 0 ? null : { col: rows[row].indexOf(char), row };
}

// Reads a maze drawing and works out everything the game needs to know about it.
function buildMaze(id, half) {
    const rows = half.map(mirror);
    const cols = rows[0].length;
    const rowCount = rows.length;
    const start = locate(rows, 'P');
    const center = locate(rows, 'H');
    const door = locate(rows, DOOR_CHAR);

    // The ghost house is the run of empty tiles around its centre.
    const houseCells = [center];
    for (const step of [-1, 1]) {
        for (let col = center.col + step; rows[center.row][col] === ' '; col += step) {
            houseCells.push({ col, row: center.row });
        }
    }
    houseCells.sort((p, q) => Math.abs(p.col - center.col) - Math.abs(q.col - center.col) || p.col - q.col);

    // The exit is just outside the door; the fruit appears two tiles below the house centre.
    const exit = { col: 2 * door.col - center.col, row: 2 * door.row - center.row };
    const fruitSpot = { col: center.col + 2 * (center.col - door.col), row: center.row + 2 * (center.row - door.row) };

    // Each ghost's scatter corner is the dot tile closest to a corner of the maze.
    const dotTiles = [];
    rows.forEach((line, row) => [...line].forEach((char, col) => (char === '.' || char === 'o' ? dotTiles.push({ col, row }) : null)));
    const closestTo = (corner) =>
        dotTiles.reduce((best, tile) =>
            (tile.col - corner.col) ** 2 + (tile.row - corner.row) ** 2 < (best.col - corner.col) ** 2 + (best.row - corner.row) ** 2 ? tile : best,
        );
    const corners = {
        topLeft: closestTo({ col: 0, row: 0 }),
        topRight: closestTo({ col: cols - 1, row: 0 }),
        bottomLeft: closestTo({ col: 0, row: rowCount - 1 }),
        bottomRight: closestTo({ col: cols - 1, row: rowCount - 1 }),
    };

    // Rows whose left end is open are tunnels: leaving one side comes back through the other.
    const tunnelRows = new Set(rows.map((line, row) => (line[0] === ' ' ? row : -1)).filter((row) => row >= 0));

    // The first ghost waits outside the house, the others inside, one after another.
    const ghostStarts = [exit, ...Array.from({ length: 6 }, (_, index) => houseCells[index % houseCells.length])];

    return { id, rows, cols, rowCount, start, center, door, exit, fruitSpot, corners, tunnelRows, ghostStarts };
}

export const MAZES = Object.fromEntries(Object.entries(MAZE_HALVES).map(([id, half]) => [id, buildMaze(id, half)]));

// Every maze is drawn with the same tile size, the one that fits the biggest maze on the board.
export const MAX_COLS = Math.max(...Object.values(MAZES).map((maze) => maze.cols));
export const MAX_ROWS = Math.max(...Object.values(MAZES).map((maze) => maze.rowCount));

// Which maze each style and mode uses; it changes every two levels, cycling through the list.
const MAP_PLAN = {
    bits: { classic: ['arcade'], timed: ['arcade', 'classic'], single: ['classic', 'arcade'], relaxed: ['classic'] },
    hd: { classic: ['garden', 'classic'], timed: ['garden', 'arcade'], single: ['garden', 'arcade'], relaxed: ['garden'] },
};

export function mazeFor(style, mode, level) {
    const list = MAP_PLAN[style][mode];
    return MAZES[list[Math.floor((level - 1) / 2) % list.length]];
}

export const DIRS = {
    up: { dx: 0, dy: -1 },
    left: { dx: -1, dy: 0 },
    down: { dx: 0, dy: 1 },
    right: { dx: 1, dy: 0 },
};
// Order matters: when two moves are equally good, ghosts prefer up, left, down, right.
export const DIR_LIST = [DIRS.up, DIRS.left, DIRS.down, DIRS.right];

// Looks and rules the player picks before a game. Only the available ones can be played for now;
// the names and descriptions live in i18n.js (style.<id>.name, mode.<id>.desc...).
// `unlockLevel`: the player must have reached that level (in any game) to pick it.
export const STYLES = {
    bits: { id: 'bits', available: true, unlockLevel: 1 },
    hd: { id: 'hd', available: true, unlockLevel: 3 },
};

// Rules that change with the mode. `timer` (seconds) is only used by the time-attack mode;
// `countsForUnlocks: false` means the levels reached there do not unlock anything.
// What it takes to unlock each skin: reach `level` (in any mode, or only in `mode` when given).
// `needsAll`: every other skin of the same kind must be unlocked first.
// Challenges that unlock skins. Each one is completed by the game with `completeChallenge(id)`.
export const CHALLENGES = {
    combo: { ghostsAtOnce: 4 },
    score: { points: 5000 },
    flawless: { fromLevel: 3 },
    fruits: { perRun: 3 },
};

export const SKIN_UNLOCKS = {
    pacman: {
        classic: { level: 1 },
        cheese: { level: 1 },
        cookie: { level: 3 },
        watermelon: { level: 5 },
        moon: { level: 8 },
        pizza: { challenge: 'combo' },
        galaxy: { challenge: 'score' },
        gold: { challenge: 'flawless' },
        modern: { level: 12, mode: 'classic', needsAll: true },
    },
    ghost: {
        classic: { level: 1 },
        cat: { level: 1 },
        bubble: { level: 3 },
        robot: { level: 6 },
        pumpkin: { level: 9 },
        skull: { challenge: 'fruits' },
        flame: { level: 4, mode: 'single' },
    },
};

export const MODES = {
    classic: { id: 'classic', available: true, lives: 3, ghostSpeedScale: 1, scoreScale: 1 },
    timed: {
        id: 'timed',
        available: true,
        lives: 3,
        ghostSpeedScale: 1,
        scoreScale: 1,
        timer: { startSeconds: 90, perGhostSeconds: 4, perLevelSeconds: 20 },
    },
    single: { id: 'single', available: true, lives: 1, ghostSpeedScale: 1.1, scoreScale: 2 },
    relaxed: { id: 'relaxed', available: true, lives: 5, ghostSpeedScale: 0.8, scoreScale: 1, countsForUnlocks: false },
};

export const DOT_POINTS = 10;
export const PELLET_POINTS = 50;
export const GHOST_POINTS = [200, 400, 800, 1600];

// Fruit shows up when this share of the dots has been eaten, and stays for a while.
export const FRUIT_AFTER_SHARE = [0.3, 0.7];
export const FRUIT_MS = 9500;
export const FRUITS = [
    { name: 'cherry', points: 100 },
    { name: 'strawberry', points: 300 },
    { name: 'orange', points: 500 },
    { name: 'apple', points: 700 },
    { name: 'melon', points: 1000 },
];

export const READY_MS = 1900;
export const DYING_MS = 1300;
export const CLEAR_MS = 2300;

// Ghosts alternate between scattering to their corner and chasing Pac-Man.
export const MODE_SCHEDULE = [
    { mode: 'scatter', ms: 7000 },
    { mode: 'chase', ms: 20000 },
    { mode: 'scatter', ms: 7000 },
    { mode: 'chase', ms: 20000 },
    { mode: 'scatter', ms: 5000 },
    { mode: 'chase', ms: Infinity },
];

// The ghost types, in the order they join the game. A level has every ghost whose `fromLevel` it has reached,
// so the first levels are gentle and later ones get crowded and nastier.
//   rager: speeds up as the dots run out and never stops chasing
//   mirror: aims at the tile opposite to Pac-Man, so it comes from the other side
//   immune: power pellets do not scare it
export const GHOST_TYPES = [
    { id: 'chaser', fromLevel: 1, corner: 'topRight' },
    { id: 'ambusher', fromLevel: 1, corner: 'topLeft' },
    { id: 'flanker', fromLevel: 3, corner: 'bottomRight' },
    { id: 'wanderer', fromLevel: 4, corner: 'bottomLeft' },
    { id: 'rager', fromLevel: 6, corner: 'topRight' },
    { id: 'mirror', fromLevel: 8, corner: 'bottomLeft' },
    { id: 'immune', fromLevel: 10, corner: 'bottomRight' },
];

const GHOST_RELEASE_MS = [0, 2500, 6000, 10000, 13000, 16000, 19000];

// The ghosts of a level in a maze, each with its start, release time (shorter on later levels) and corner.
export function ghostSetup(level, maze) {
    const releaseScale = Math.max(0.35, 1 - 0.08 * (level - 1));
    return GHOST_TYPES.filter((type) => type.fromLevel <= level).map((type, index) => ({
        id: type.id,
        start: maze.ghostStarts[index],
        releaseMs: Math.round(GHOST_RELEASE_MS[index] * releaseScale),
        corner: maze.corners[type.corner],
    }));
}

export function levelSettings(level) {
    const step = level - 1;
    const playerSpeed = Math.min(6.4 * (1 + 0.04 * step), 8.2);
    return {
        playerSpeed,
        ghostSpeed: playerSpeed * 0.92,
        frightenedSpeed: playerSpeed * 0.55,
        eatenSpeed: playerSpeed * 2.3,
        leavingSpeed: playerSpeed * 0.5,
        frightenedMs: Math.max(2500, 8000 - step * 1000),
        fruit: FRUITS[Math.min(step, FRUITS.length - 1)],
    };
}
