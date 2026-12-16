// Game constants: the maze, the speeds and the rules of each level.

export const TILE = 48;

// Only the left half (and the centre column) is written; the right half is its mirror image,
// so the maze is always symmetric.
// '#' wall, '.' dot, 'o' power pellet, '-' ghost-house door, 'P' Pac-Man start, ' ' empty floor.
const MAZE_LEFT_HALF = [
    '###########',
    '#o.........',
    '#.##.##.##.',
    '#.##.##.##.',
    '#..........',
    '#.##.#.####',
    '#....#.....',
    '####.##.##.',
    '####.#     ',
    '####.# ###-',
    '     . #   ',
    '####.# ####',
    '####.#     ',
    '####.##.##.',
    '#....#.....',
    '#.##.#.####',
    '#.........P',
    '#.##.##.##.',
    '#o.#.....#.',
    '##.#.#.#.#.',
    '#....#.....',
    '#.######.##',
    '#..........',
    '###########',
];

const mirror = (half) => half + half.slice(0, -1).split('').reverse().join('');
export const MAZE = MAZE_LEFT_HALF.map(mirror);

export const DOOR_CHAR = '-';
export const COLS = MAZE[0].length;
export const ROWS = MAZE.length;

// Row whose two ends open to the outside: leaving one side comes back through the other.
export const TUNNEL_ROW = 10;

export const PLAYER_START = { col: 10, row: 16 };
export const HOUSE_CENTER = { col: 10, row: 10 };
export const HOUSE_EXIT = { col: 10, row: 8 };
export const FRUIT_SPOT = { col: 10, row: 12 };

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
export const SKIN_UNLOCKS = {
    pacman: {
        classic: { level: 1 },
        cheese: { level: 1 },
        cookie: { level: 3 },
        watermelon: { level: 5 },
        moon: { level: 8 },
        modern: { level: 12, mode: 'classic', needsAll: true },
    },
    ghost: {
        classic: { level: 1 },
        cat: { level: 1 },
        bubble: { level: 3 },
        robot: { level: 6 },
        pumpkin: { level: 9 },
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

const CORNERS = {
    topRight: { col: 19, row: 1 },
    topLeft: { col: 1, row: 1 },
    bottomRight: { col: 19, row: 22 },
    bottomLeft: { col: 1, row: 22 },
};

// The ghost types, in the order they join the game. A level has every ghost whose `fromLevel` it has reached,
// so the first levels are gentle and later ones get crowded and nastier.
//   rager: speeds up as the dots run out and never stops chasing
//   mirror: aims at the tile opposite to Pac-Man, so it comes from the other side
//   immune: power pellets do not scare it
export const GHOST_TYPES = [
    { id: 'chaser', fromLevel: 1, corner: CORNERS.topRight },
    { id: 'ambusher', fromLevel: 1, corner: CORNERS.topLeft },
    { id: 'flanker', fromLevel: 3, corner: CORNERS.bottomRight },
    { id: 'wanderer', fromLevel: 4, corner: CORNERS.bottomLeft },
    { id: 'rager', fromLevel: 6, corner: CORNERS.topRight },
    { id: 'mirror', fromLevel: 8, corner: CORNERS.bottomLeft },
    { id: 'immune', fromLevel: 10, corner: CORNERS.bottomRight },
];

// Where each ghost waits (the first one starts outside the house) and when it leaves, in order.
const GHOST_STARTS = [
    { col: 10, row: 8 },
    { col: 10, row: 10 },
    { col: 8, row: 10 },
    { col: 12, row: 10 },
    { col: 9, row: 10 },
    { col: 11, row: 10 },
    { col: 10, row: 10 },
];
const GHOST_RELEASE_MS = [0, 2500, 6000, 10000, 13000, 16000, 19000];

// The ghosts of a level, each with its start, release time (shorter on later levels) and corner.
export function ghostSetup(level) {
    const releaseScale = Math.max(0.35, 1 - 0.08 * (level - 1));
    return GHOST_TYPES.filter((type) => type.fromLevel <= level).map((type, index) => ({
        id: type.id,
        start: GHOST_STARTS[index],
        releaseMs: Math.round(GHOST_RELEASE_MS[index] * releaseScale),
        corner: type.corner,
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
