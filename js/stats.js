// Lifetime statistics and the achievements built on top of them. Everything is counted in memory and saved
// a moment later, so eating a dot never writes to localStorage on its own.

const STATS_KEY = 'pacman-stats';
const SAVE_DELAY_MS = 2000;

// Counters add up (`sum`) or keep the best value ever seen (`max`).
export const STAT_KINDS = {
    games: 'sum',
    dots: 'sum',
    ghosts: 'sum',
    fruits: 'sum',
    deaths: 'sum',
    seconds: 'sum',
    topLevel: 'max',
    topScore: 'max',
    combo: 'max',
};

// Each achievement is reached when its stat gets to the target.
export const ACHIEVEMENTS = [
    { id: 'first', stat: 'games', target: 1 },
    { id: 'dots1', stat: 'dots', target: 100 },
    { id: 'dots2', stat: 'dots', target: 1000 },
    { id: 'dots3', stat: 'dots', target: 10000 },
    { id: 'ghosts1', stat: 'ghosts', target: 10 },
    { id: 'ghosts2', stat: 'ghosts', target: 100 },
    { id: 'combo', stat: 'combo', target: 4 },
    { id: 'fruits', stat: 'fruits', target: 25 },
    { id: 'level1', stat: 'topLevel', target: 5 },
    { id: 'level2', stat: 'topLevel', target: 10 },
    { id: 'score1', stat: 'topScore', target: 5000 },
    { id: 'score2', stat: 'topScore', target: 20000 },
    { id: 'time', stat: 'seconds', target: 3600 },
];

function load() {
    const empty = { values: Object.fromEntries(Object.keys(STAT_KINDS).map((name) => [name, 0])), done: [] };
    try {
        const saved = JSON.parse(localStorage.getItem(STATS_KEY));
        for (const name of Object.keys(STAT_KINDS)) {
            if (Number.isFinite(saved?.values?.[name])) {
                empty.values[name] = saved.values[name];
            }
        }
        empty.done = Array.isArray(saved?.done) ? saved.done : [];
    } catch {
        // Broken data: start again from zero.
    }
    return empty;
}

const state = load();
let saveTimer = null;

function save() {
    clearTimeout(saveTimer);
    saveTimer = null;
    localStorage.setItem(STATS_KEY, JSON.stringify(state));
}

function scheduleSave() {
    if (saveTimer === null) {
        saveTimer = setTimeout(save, SAVE_DELAY_MS);
    }
}

// Saves what is pending when the page is left or hidden.
window.addEventListener('pagehide', () => saveTimer !== null && save());
document.addEventListener('visibilitychange', () => document.hidden && saveTimer !== null && save());

// Adds to a counter, or raises it if it is a "best" one. Returns the achievements this just earned.
export function recordStat(name, amount = 1) {
    const kind = STAT_KINDS[name];
    const before = state.values[name];
    state.values[name] = kind === 'max' ? Math.max(before, amount) : before + amount;
    if (state.values[name] === before) {
        return [];
    }
    scheduleSave();
    const earned = ACHIEVEMENTS.filter(({ id, stat, target }) => stat === name && !state.done.includes(id) && state.values[name] >= target);
    state.done.push(...earned.map(({ id }) => id));
    return earned.map(({ id }) => id);
}

export const getStat = (name) => state.values[name];
export const isEarned = (id) => state.done.includes(id);
