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

export const MODES = {
    classic: { id: 'classic', available: true, lives: 3 },
    timed: { id: 'timed', available: false, lives: 3 },
    single: { id: 'single', available: false, lives: 1 },
    relaxed: { id: 'relaxed', available: false, lives: 5 },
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

// Each ghost: where it waits, when it leaves the house and the corner it heads to when scattering.
export const GHOST_SETUP = [
    { id: 'chaser', start: { col: 10, row: 8 }, releaseMs: 0, corner: { col: 19, row: 1 } },
    { id: 'ambusher', start: { col: 10, row: 10 }, releaseMs: 2500, corner: { col: 1, row: 1 } },
    { id: 'flanker', start: { col: 8, row: 10 }, releaseMs: 6000, corner: { col: 19, row: 22 } },
    { id: 'wanderer', start: { col: 12, row: 10 }, releaseMs: 10000, corner: { col: 1, row: 22 } },
];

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
