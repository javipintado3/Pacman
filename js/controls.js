// The keyboard controls: which key does what. Every action has two keys, and the player can change them.

const CONTROLS_KEY = 'pacman-controls';

export const ACTIONS = ['up', 'left', 'down', 'right', 'pause'];

const DEFAULTS = {
    up: ['ArrowUp', 'KeyW'],
    left: ['ArrowLeft', 'KeyA'],
    down: ['ArrowDown', 'KeyS'],
    right: ['ArrowRight', 'KeyD'],
    pause: ['KeyP', 'Escape'],
};

const copyDefaults = () => Object.fromEntries(ACTIONS.map((action) => [action, [...DEFAULTS[action]]]));

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(CONTROLS_KEY));
        const bindings = copyDefaults();
        for (const action of ACTIONS) {
            if (Array.isArray(saved?.[action]) && saved[action].length === 2) {
                bindings[action] = saved[action].map((code) => (typeof code === 'string' ? code : null));
            }
        }
        return bindings;
    } catch {
        return copyDefaults();
    }
}

let bindings = load();
const save = () => localStorage.setItem(CONTROLS_KEY, JSON.stringify(bindings));

export const getBindings = () => bindings;

// The action a key triggers, or null.
export const actionFor = (code) => ACTIONS.find((action) => bindings[action].includes(code)) ?? null;

// Which of the two slots of its action a key is in (0 or 1), or -1. In the two-player game at once,
// player 1 uses the first slot of every action (arrows) and player 2 the second (W A S D).
export const slotFor = (code) => {
    const action = actionFor(code);
    return action ? bindings[action].indexOf(code) : -1;
};

// Gives `code` to one slot of an action. If another slot had that key, it is left empty.
export function setKey(action, slot, code) {
    for (const other of ACTIONS) {
        bindings[other] = bindings[other].map((current) => (current === code ? null : current));
    }
    bindings[action][slot] = code;
    save();
}

export function resetControls() {
    bindings = copyDefaults();
    save();
}

const SPECIAL_LABELS = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Escape: 'Esc', Space: 'Espacio', Enter: 'Enter' };

// A short name to show for a key code, e.g. KeyW -> W.
export function keyLabel(code) {
    if (!code) {
        return '—';
    }
    return SPECIAL_LABELS[code] ?? code.replace(/^Key|^Digit|^Numpad/, '');
}
