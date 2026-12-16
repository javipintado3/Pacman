// What the player has unlocked. Everything is unlocked by reaching a level, so one number is enough:
// the highest level ever reached. An item (a style, later skins) is open when its `unlockLevel` is reached.

import { STYLES } from './config.js';

const UNLOCKS_KEY = 'pacman-unlocks';

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(UNLOCKS_KEY));
        return { maxLevel: Number.isInteger(saved?.maxLevel) && saved.maxLevel > 0 ? saved.maxLevel : 1 };
    } catch {
        return { maxLevel: 1 };
    }
}

export const getMaxLevel = () => load().maxLevel;

// Items without an `unlockLevel` are always open.
export const isUnlocked = (item) => getMaxLevel() >= (item.unlockLevel ?? 1);

// Call when the player reaches a level. Returns what this level just unlocked, e.g. [{ kind: 'style', item }].
export function recordLevel(level) {
    const before = getMaxLevel();
    if (level <= before) {
        return [];
    }
    localStorage.setItem(UNLOCKS_KEY, JSON.stringify({ maxLevel: level }));
    return Object.values(STYLES)
        .filter((style) => (style.unlockLevel ?? 1) > before && (style.unlockLevel ?? 1) <= level)
        .map((item) => ({ kind: 'style', item }));
}
