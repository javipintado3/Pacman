// Best scores (one per style and mode) and the last style and mode played.

import { MODES, STYLES } from './config.js';
import { isUnlocked } from './unlocks.js';

const BEST_KEY = 'pacman-best-scores';
const OLD_BEST_KEY = 'pacman-best-score';
const LAST_RUN_KEY = 'pacman-last-run';

function readJson(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch {
        return null;
    }
}

const bestKey = (style, mode) => `${style}:${mode}`;

function loadScores() {
    const scores = readJson(BEST_KEY) ?? {};
    // The single record of older versions becomes the HD · Classic one.
    const oldBest = Number(localStorage.getItem(OLD_BEST_KEY)) || 0;
    if (oldBest > (scores[bestKey('hd', 'classic')] ?? 0)) {
        scores[bestKey('hd', 'classic')] = oldBest;
    }
    return scores;
}

export function getBest(style, mode) {
    return loadScores()[bestKey(style, mode)] ?? 0;
}

export function setBest(style, mode, score) {
    const scores = loadScores();
    scores[bestKey(style, mode)] = score;
    localStorage.setItem(BEST_KEY, JSON.stringify(scores));
}

export function getLastRun() {
    const saved = readJson(LAST_RUN_KEY);
    const isPlayable = STYLES[saved?.style]?.available && isUnlocked('style', saved.style) && MODES[saved?.mode]?.available;
    return isPlayable ? { style: saved.style, mode: saved.mode, players: ['turns', 'together'].includes(saved.players) ? saved.players : saved.players === 2 ? 'turns' : 1 } : null;
}

export function setLastRun({ style, mode, players = 1 }) {
    localStorage.setItem(LAST_RUN_KEY, JSON.stringify({ style, mode, players }));
}
