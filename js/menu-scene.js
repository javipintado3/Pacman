// The animation on the main menu, in the look of the old arcade: Pac-Man runs across eating dots with
// four ghosts behind him, grabs a power pellet, turns around and chases them away. It repeats forever.
// The canvas is tiny and scaled up without smoothing, and every sprite is built pixel by pixel.
// Everything is a function of time, so a frame can be drawn for any moment (handy for testing).

import { GHOST_POINTS } from './config.js';

const SPRITE = 14; // sprites are 14 x 14 pixels
const COLORS = {
    pacman: '#ffff00',
    dot: '#ffb8ae',
    scared: '#2121ff',
    white: '#ffffff',
    ghosts: ['#ff0000', '#ffb8ff', '#00ffff', '#ffb852'],
};

// Speeds in "art pixels per second", relative to the lane speed.
const CHASE_SPEED = 1;
const REVENGE_PAC_SPEED = 1.8;
const SCARED_GHOST_SPEED = 0.5;
const EATEN_GHOST_SPEED = 2.5;
const PAUSE_SECONDS = 0.8;
const SCORE_SECONDS = 0.9;
// With reduced effects the scene stays frozen at a pose that looks good.
const FROZEN_AT_SECONDS = 2.2;

// --- Pixel sprites -------------------------------------------------------------------

// Pac-Man: a disc with a wedge cut out in the direction he faces. `open` is the half-angle of the mouth.
function pacmanPixels(open, facing) {
    const pixels = [];
    const center = (SPRITE - 1) / 2;
    for (let y = 0; y < SPRITE; y++) {
        for (let x = 0; x < SPRITE; x++) {
            const dx = (x - center) * facing;
            const dy = y - center;
            const insideDisc = dx * dx + dy * dy <= 6.6 * 6.6;
            const inMouth = open > 0 && dx > 0 && Math.abs(Math.atan2(dy, dx)) < open;
            if (insideDisc && !inMouth) {
                pixels.push([x, y]);
            }
        }
    }
    return pixels;
}

// A ghost: round head, straight sides and a zig-zag bottom that alternates between two frames.
function ghostBodyPixels(feetFrame) {
    const pixels = [];
    const center = (SPRITE - 1) / 2;
    for (let y = 0; y < SPRITE; y++) {
        for (let x = 0; x < SPRITE; x++) {
            const dx = x - center;
            const dy = y - center;
            const inHead = y > center ? true : dx * dx + dy * dy <= 6.9 * 6.9;
            const phase = (x + feetFrame * 2) % 4;
            const isNotch = (y === SPRITE - 1 && phase < 2) || (y === SPRITE - 2 && phase === 0);
            if (inHead && !isNotch) {
                pixels.push([x, y]);
            }
        }
    }
    return pixels;
}

const PACMAN_FRAMES = [0, 0.5, 0.95, 0.5].map((open) => pacmanPixels(open, 1));
const PACMAN_FRAMES_LEFT = [0, 0.5, 0.95, 0.5].map((open) => pacmanPixels(open, -1));
const GHOST_BODIES = [ghostBodyPixels(0), ghostBodyPixels(1)];

// Tiny 3 x 5 digits for the points that pop up when a ghost is eaten.
const DIGITS = {
    0: ['111', '101', '101', '101', '111'],
    1: ['010', '110', '010', '010', '111'],
    2: ['111', '001', '111', '100', '111'],
    4: ['101', '101', '111', '001', '001'],
    6: ['111', '100', '111', '101', '111'],
    8: ['111', '101', '111', '101', '111'],
};

export function createMenuScene(canvas) {
    const ctx = canvas.getContext('2d');
    let frameRequest = null;
    let elapsed = 0;
    let lastFrame = 0;
    let isFrozen = () => false;

    const plot = (pixels, left, top, color) => {
        ctx.fillStyle = color;
        for (const [x, y] of pixels) {
            ctx.fillRect(left + x, top + y, 1, 1);
        }
    };
    const rect = (x, y, width, height, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), width, height);
    };

    function drawGhost(x, y, colorIndex, mode, direction, time) {
        const left = Math.round(x - SPRITE / 2);
        const top = Math.round(y - SPRITE / 2);
        const frame = Math.floor(time * 6) % 2;

        if (mode !== 'eaten') {
            plot(GHOST_BODIES[frame], left, top, mode === 'scared' ? COLORS.scared : COLORS.ghosts[colorIndex]);
        }

        if (mode === 'scared') {
            rect(left + 4, top + 5, 2, 2, COLORS.white);
            rect(left + 8, top + 5, 2, 2, COLORS.white);
            for (const mouthX of [2, 4, 6, 8]) {
                rect(left + 1 + mouthX, top + 10 + ((mouthX / 2) % 2), 2, 1, COLORS.white);
            }
            return;
        }

        const shift = direction > 0 ? 1 : 0;
        for (const eyeX of [3, 8]) {
            rect(left + eyeX, top + 4, 3, 4, COLORS.white);
            rect(left + eyeX + shift, top + 5, 2, 2, COLORS.scared);
        }
    }

    function render(time) {
        const cssWidth = canvas.clientWidth;
        const cssHeight = canvas.clientHeight;
        if (cssWidth === 0 || cssHeight === 0) {
            return;
        }

        // One art pixel is several screen pixels: bigger on big screens, but the lane must still fit.
        const pixelSize = Math.max(2, Math.min(6, Math.floor(cssHeight / 18), Math.round(cssWidth / 110)));
        const width = Math.floor(cssWidth / pixelSize);
        const height = Math.floor(cssHeight / pixelSize);
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }

        const laneY = Math.floor(height / 2);
        const speed = width / 5;
        const pelletX = width - SPRITE;
        const startX = -SPRITE * 1.5;
        const gaps = GHOST_POINTS.map((_, index) => SPRITE * (1.4 + 1.25 * index));
        const closingSpeed = (REVENGE_PAC_SPEED - SCARED_GHOST_SPEED) * speed;

        const chaseSeconds = (pelletX - startX) / (CHASE_SPEED * speed);
        const catchTimes = gaps.map((gap) => gap / closingSpeed);
        const revengeSeconds = (pelletX - startX) / (REVENGE_PAC_SPEED * speed);
        const cycle = chaseSeconds + revengeSeconds + PAUSE_SECONDS;
        const t = time % cycle;
        const isChasing = t < chaseSeconds;
        const isRunning = t < chaseSeconds + revengeSeconds;
        const revengeTime = t - chaseSeconds;

        ctx.clearRect(0, 0, width, height);

        const pacX = isChasing ? startX + CHASE_SPEED * speed * t : pelletX - REVENGE_PAC_SPEED * speed * revengeTime;
        const facing = isChasing ? 1 : -1;

        // Dots along the lane vanish as Pac-Man passes; they come back on the next lap.
        if (isChasing) {
            for (let x = SPRITE; x < pelletX - SPRITE / 2; x += 8) {
                if (x >= pacX) {
                    rect(x, laneY - 1, 2, 2, COLORS.dot);
                }
            }
            // The power pellet blinks until he eats it.
            if (pacX < pelletX && Math.floor(time * 4) % 2 === 0) {
                rect(pelletX - 3, laneY - 3, 6, 6, COLORS.dot);
            }
        }

        // Ghosts: hunting behind him, then scared and running, then eaten (just eyes).
        const scores = [];
        GHOST_POINTS.forEach((points, index) => {
            const bob = Math.round(Math.sin(time * 6 + index * 1.4));
            let x;
            let mode = 'normal';
            let direction = 1;

            if (isChasing) {
                x = pacX - gaps[index];
            } else {
                const caught = revengeTime >= catchTimes[index];
                const catchX = pelletX - gaps[index] - SCARED_GHOST_SPEED * speed * catchTimes[index];
                direction = -1;
                if (caught) {
                    const sinceCatch = revengeTime - catchTimes[index];
                    x = catchX - EATEN_GHOST_SPEED * speed * sinceCatch;
                    mode = 'eaten';
                    if (sinceCatch < SCORE_SECONDS) {
                        scores.push({ points, x: catchX, progress: sinceCatch / SCORE_SECONDS });
                    }
                } else {
                    x = pelletX - gaps[index] - SCARED_GHOST_SPEED * speed * revengeTime;
                    mode = 'scared';
                }
            }

            if (isRunning && x > -SPRITE && x < width + SPRITE) {
                drawGhost(x, laneY + bob, index, mode, direction, time);
            }
        });

        if (isRunning && pacX > -SPRITE && pacX < width + SPRITE) {
            const frames = facing > 0 ? PACMAN_FRAMES : PACMAN_FRAMES_LEFT;
            const frame = frames[Math.floor(time * 12) % frames.length];
            plot(frame, Math.round(pacX - SPRITE / 2), laneY - SPRITE / 2, COLORS.pacman);
        }

        for (const score of scores) {
            const digits = String(score.points).split('');
            const left = Math.round(score.x - (digits.length * 4 - 1) / 2);
            const top = Math.round(laneY - SPRITE * (0.9 + score.progress * 0.6)) - 2;
            ctx.globalAlpha = score.progress < 0.75 ? 1 : 0.4;
            digits.forEach((digit, index) => {
                DIGITS[digit].forEach((row, y) => {
                    [...row].forEach((on, x) => (on === '1' ? rect(left + index * 4 + x, top + y, 1, 1, COLORS.white) : null));
                });
            });
        }
        ctx.globalAlpha = 1;
    }

    function loop(now) {
        const seconds = Math.min((now - lastFrame) / 1000, 0.05);
        lastFrame = now;
        elapsed = isFrozen() ? FROZEN_AT_SECONDS : elapsed + seconds;
        render(elapsed);
        frameRequest = requestAnimationFrame(loop);
    }

    return {
        render,
        // `frozen()` tells whether to hold a still pose (reduced effects).
        start(frozen = () => false) {
            isFrozen = frozen;
            if (frameRequest === null) {
                lastFrame = performance.now();
                frameRequest = requestAnimationFrame(loop);
            }
        },
        stop() {
            cancelAnimationFrame(frameRequest);
            frameRequest = null;
        },
    };
}
