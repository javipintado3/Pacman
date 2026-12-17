// Arcade sound made on the fly with the Web Audio API: no audio files are needed.
// One-shot effects (waka, ghost, fruit, death...) plus a quiet looping siren while playing.

import { ui } from './ui.js';

const MASTER_GAIN = 0.35;
const AMBIENCE_GAIN = 0.07;

let context = null;
let master = null;
let wakaFlip = false;

// The siren: one oscillator whose pitch wobbles with a slow oscillator (LFO).
let siren = null;

function getContext() {
    if (!context) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
            return null;
        }
        context = new AudioContextClass();
        master = context.createGain();
        master.connect(context.destination);
    }
    if (context.state === 'suspended') {
        context.resume().catch(() => {});
    }
    master.gain.value = ui.options.muted ? 0 : ui.options.volume * MASTER_GAIN;
    return context;
}

// One note: a pitch that glides from `from` to `to` with a small volume envelope.
function tone({ from, to = from, start = 0, length = 0.1, type = 'square', gain = 1 }) {
    const ctx = getContext();
    if (!ctx) {
        return;
    }
    const at = ctx.currentTime + start;
    const oscillator = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, at);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(to, 1), at + length);
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(gain, at + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(volume);
    volume.connect(master);
    oscillator.start(at);
    oscillator.stop(at + length + 0.02);
}

// A list of [frequency, seconds] steps played one after another.
function melody(notes, { type = 'square', gain = 0.8, gap = 0.01 } = {}) {
    let start = 0;
    for (const [frequency, length] of notes) {
        if (frequency > 0) {
            tone({ from: frequency, start, length: length - gap, type, gain });
        }
        start += length;
    }
}

// Note frequencies (Hz) used by the jingles.
const C4 = 262, E4 = 330, G4 = 392, B4 = 494, C5 = 523, D5 = 587, E5 = 659, G5 = 784, C6 = 1047;

const EFFECTS = {
    // Two alternating pitches: the famous waka-waka.
    waka() {
        wakaFlip = !wakaFlip;
        tone(wakaFlip ? { from: 220, to: 440, length: 0.09, type: 'triangle', gain: 1 } : { from: 440, to: 220, length: 0.09, type: 'triangle', gain: 1 });
    },
    pellet() {
        tone({ from: 150, to: 600, length: 0.22, type: 'square', gain: 0.7 });
        tone({ from: 300, to: 1200, length: 0.22, type: 'triangle', gain: 0.6 });
    },
    ghost() {
        tone({ from: 200, to: 1400, length: 0.3, type: 'square', gain: 0.8 });
        tone({ from: 400, to: 2000, start: 0.08, length: 0.22, type: 'triangle', gain: 0.5 });
    },
    fruit() {
        melody([[E5, 0.07], [G5, 0.07], [C6, 0.14]], { type: 'square', gain: 0.7 });
    },
    // The short tune before every game.
    start() {
        melody([[C4, 0.12], [C5, 0.12], [G4, 0.12], [E4, 0.12], [C5, 0.08], [G4, 0.2], [E4, 0.24],
            [D5, 0.12], [B4, 0.12], [G4, 0.12], [E4, 0.12], [B4, 0.08], [G4, 0.2], [E4, 0.24]], { type: 'square', gain: 0.7 });
    },
    // Falls down in a wobble and ends with little pops.
    death() {
        for (let step = 0; step < 8; step += 1) {
            const from = 900 - step * 90;
            tone({ from, to: from * 0.55, start: step * 0.11, length: 0.1, type: 'square', gain: 0.8 });
        }
        for (let pop = 0; pop < 3; pop += 1) {
            tone({ from: 420, to: 90, start: 0.95 + pop * 0.1, length: 0.08, type: 'triangle', gain: 0.9 });
        }
    },
    victory() {
        melody([[C5, 0.1], [E5, 0.1], [G5, 0.1], [C6, 0.2], [G5, 0.1], [C6, 0.1], [E5, 0.1], [G5, 0.1], [C6, 0.5]], { type: 'square', gain: 0.7 });
    },
    // A tiny beep used when moving the volume slider.
    blip() {
        tone({ from: 660, length: 0.08, type: 'square', gain: 0.6 });
    },
};

export function playSound(name) {
    if (ui.options.muted) {
        return;
    }
    EFFECTS[name]?.();
}

function createSiren(ctx) {
    const oscillator = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    const volume = ctx.createGain();
    oscillator.type = 'triangle';
    lfo.type = 'triangle';
    depth.gain.value = 60;
    volume.gain.value = 0;
    lfo.connect(depth);
    depth.connect(oscillator.frequency);
    oscillator.connect(volume);
    volume.connect(master);
    oscillator.start();
    lfo.start();
    return { oscillator, lfo, depth, volume };
}

const AMBIENCES = {
    // The pitch goes up a little as the board empties (`tension` from 0 to 1).
    siren: (tension) => ({ base: 330 + tension * 150, depth: 70, rate: 1.4 + tension * 1.2, gain: AMBIENCE_GAIN }),
    scared: () => ({ base: 520, depth: 160, rate: 7, gain: AMBIENCE_GAIN * 0.9 }),
    eyes: () => ({ base: 900, depth: 300, rate: 9, gain: AMBIENCE_GAIN * 0.9 }),
};

// Called every frame: `kind` is 'siren', 'scared', 'eyes' or null (silence).
export function setAmbience(kind, tension = 0) {
    if (!kind && !siren) {
        return;
    }
    const ctx = getContext();
    if (!ctx) {
        return;
    }
    siren = siren ?? createSiren(ctx);
    const now = ctx.currentTime;
    const settings = kind && !ui.options.muted ? AMBIENCES[kind](tension) : null;
    siren.volume.gain.setTargetAtTime(settings ? settings.gain : 0, now, 0.05);
    if (settings) {
        siren.oscillator.frequency.setTargetAtTime(settings.base, now, 0.08);
        siren.depth.gain.setTargetAtTime(settings.depth, now, 0.08);
        siren.lfo.frequency.setTargetAtTime(settings.rate, now, 0.08);
    }
}
