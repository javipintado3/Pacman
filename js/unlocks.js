// What the player has unlocked: styles and skins. Everything opens by reaching a level, so two kinds of
// numbers are enough: the highest level ever reached, and the highest level reached in each mode.

import { MODES, SKIN_UNLOCKS, STYLES } from './config.js';

const UNLOCKS_KEY = 'pacman-unlocks';

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(UNLOCKS_KEY));
        return {
            maxLevel: Number.isInteger(saved?.maxLevel) && saved.maxLevel > 0 ? saved.maxLevel : 1,
            byMode: typeof saved?.byMode === 'object' && saved.byMode !== null ? saved.byMode : {},
            done: Array.isArray(saved?.done) ? saved.done : [],
        };
    } catch {
        return { maxLevel: 1, byMode: {}, done: [] };
    }
}

// The rule of an item: { level, mode?, needsAll? }. Kinds: 'style', 'pacman' and 'ghost'.
export function ruleOf(kind, id) {
    if (kind === 'style') {
        return { level: STYLES[id]?.unlockLevel ?? 1 };
    }
    return SKIN_UNLOCKS[kind]?.[id] ?? { level: 1 };
}

function isOpen(kind, id, state) {
    const rule = ruleOf(kind, id);
    if (rule.challenge) {
        return state.done.includes(rule.challenge);
    }
    const reached = rule.mode ? state.byMode[rule.mode] ?? 1 : state.maxLevel;
    if (reached < rule.level) {
        return false;
    }
    if (rule.needsAll) {
        return Object.keys(SKIN_UNLOCKS[kind]).every((other) => other === id || ruleOf(kind, other).needsAll || isOpen(kind, other, state));
    }
    return true;
}

export const isUnlocked = (kind, id) => isOpen(kind, id, load());

function everyItem() {
    return [
        ...Object.keys(STYLES).map((id) => ({ kind: 'style', id })),
        ...Object.keys(SKIN_UNLOCKS.pacman).map((id) => ({ kind: 'pacman', id })),
        ...Object.keys(SKIN_UNLOCKS.ghost).map((id) => ({ kind: 'ghost', id })),
    ];
}

// Call when the player reaches a level. Returns what that unlocked, e.g. [{ kind: 'pacman', id: 'cookie' }].
// Modes marked `countsForUnlocks: false` (Relaxed) never unlock anything.
export function recordLevel(level, modeId) {
    if (MODES[modeId]?.countsForUnlocks === false) {
        return [];
    }
    const before = load();
    const after = {
        maxLevel: Math.max(before.maxLevel, level),
        byMode: { ...before.byMode, [modeId]: Math.max(before.byMode[modeId] ?? 1, level) },
        done: before.done,
    };
    if (after.maxLevel === before.maxLevel && after.byMode[modeId] === before.byMode[modeId]) {
        return [];
    }
    localStorage.setItem(UNLOCKS_KEY, JSON.stringify(after));
    return everyItem().filter(({ kind, id }) => !isOpen(kind, id, before) && isOpen(kind, id, after));
}

// Call when the player completes a challenge. Returns what it unlocked (empty if it was already done).
export function completeChallenge(challengeId, modeId) {
    if (MODES[modeId]?.countsForUnlocks === false) {
        return [];
    }
    const before = load();
    if (before.done.includes(challengeId)) {
        return [];
    }
    const after = { ...before, done: [...before.done, challengeId] };
    localStorage.setItem(UNLOCKS_KEY, JSON.stringify(after));
    return everyItem().filter(({ kind, id }) => !isOpen(kind, id, before) && isOpen(kind, id, after));
}

// The highest level reached so far (the progress towards unlocking HD).
export const bestLevel = () => load().maxLevel;
