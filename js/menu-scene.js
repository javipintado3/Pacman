// The animation on the main menu: Pac-Man runs across eating dots with four ghosts behind him,
// grabs a power pellet, turns around and chases them away. It repeats forever.
// Everything is a function of time, so a frame can be drawn for any moment (handy for testing).

import { GHOST_POINTS } from './config.js';
import { paintGhost, paintPacman, readTheme } from './render.js';

const GHOST_IDS = ['chaser', 'ambusher', 'flanker', 'wanderer'];
const FULL_CIRCLE = Math.PI * 2;

// Speeds in "pixels per second", relative to the lane speed `v`.
const CHASE_SPEED = 1; // Pac-Man and the ghosts while the ghosts hunt him
const REVENGE_PAC_SPEED = 1.8;
const SCARED_GHOST_SPEED = 0.5;
const EATEN_GHOST_SPEED = 2.5;
const PAUSE_SECONDS = 0.8;
const SCORE_SECONDS = 0.9;
// When the menu is shown with reduced effects, the scene stays frozen at a pose that looks good.
const FROZEN_AT_SECONDS = 2.2;

export function createMenuScene(canvas, getSkins) {
    const ctx = canvas.getContext('2d');
    let theme = readTheme();
    let frameRequest = null;
    let elapsed = 0;
    let lastFrame = 0;
    let isFrozen = () => false;

    // Sizes everything from the canvas, so the lane fits phones and wide screens alike.
    function measure() {
        const ratio = window.devicePixelRatio || 1;
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
        }
        const radius = Math.max(14, Math.min(height * 0.3, width / 18, 46));
        return { ratio, width, height, radius };
    }

    function render(time) {
        const { ratio, width, height, radius } = measure();
        if (width === 0 || height === 0) {
            return;
        }
        const skins = getSkins();
        const laneY = height / 2;
        const speed = width / 5;
        const pelletX = width - radius * 2.2;
        const startX = -radius * 3;
        const gaps = GHOST_IDS.map((_, index) => radius * (2.7 + 2.4 * index));
        const closingSpeed = (REVENGE_PAC_SPEED - SCARED_GHOST_SPEED) * speed;

        const chaseSeconds = (pelletX - startX) / (CHASE_SPEED * speed);
        const catchTimes = gaps.map((gap) => gap / closingSpeed);
        const revengeSeconds = (pelletX - startX) / (REVENGE_PAC_SPEED * speed);
        const cycle = chaseSeconds + revengeSeconds + PAUSE_SECONDS;
        const t = time % cycle;
        const isChasing = t < chaseSeconds;
        const revengeTime = t - chaseSeconds;

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);

        // Pac-Man's position and direction.
        let pacX;
        let facing;
        let pacVisible = true;
        if (isChasing) {
            pacX = startX + CHASE_SPEED * speed * t;
            facing = 0;
        } else {
            pacX = pelletX - REVENGE_PAC_SPEED * speed * revengeTime;
            facing = Math.PI;
            pacVisible = pacX > startX;
        }

        // Dots lie along the lane and vanish as Pac-Man passes; they come back on the next lap.
        const dotSpacing = radius * 1.5;
        ctx.fillStyle = theme.dot;
        for (let x = radius * 1.2; x < pelletX - radius; x += dotSpacing) {
            if (isChasing && x >= pacX) {
                ctx.beginPath();
                ctx.arc(x, laneY, radius * 0.13, 0, FULL_CIRCLE);
                ctx.fill();
            }
        }

        // The power pellet pulses until he eats it.
        if (isChasing && pacX < pelletX) {
            const pulse = radius * (0.34 + 0.05 * Math.sin(time * 7));
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = theme.pellet;
            ctx.beginPath();
            ctx.arc(pelletX, laneY, pulse + radius * 0.2, 0, FULL_CIRCLE);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.arc(pelletX, laneY, pulse, 0, FULL_CIRCLE);
            ctx.fill();
        }

        // Ghosts: hunting behind him, then scared and running, then eaten (just eyes).
        const floatingScores = [];
        GHOST_IDS.forEach((ghostId, index) => {
            const bob = Math.sin(time * 6 + index * 1.4) * radius * 0.08;
            let x;
            let dir = { dx: 1, dy: 0 };
            let state = { mode: 'normal' };

            if (isChasing) {
                x = pacX - gaps[index];
            } else {
                const scaredX = pelletX - gaps[index] - SCARED_GHOST_SPEED * speed * revengeTime;
                if (revengeTime < catchTimes[index]) {
                    x = scaredX;
                    dir = { dx: -1, dy: 0 };
                    state = { mode: 'frightened', frightenedLeftMs: 9999 };
                } else {
                    const sinceCatch = revengeTime - catchTimes[index];
                    const catchX = pelletX - gaps[index] - SCARED_GHOST_SPEED * speed * catchTimes[index];
                    x = catchX - EATEN_GHOST_SPEED * speed * sinceCatch;
                    dir = { dx: -1, dy: 0 };
                    state = { mode: 'eaten' };
                    if (sinceCatch < SCORE_SECONDS) {
                        floatingScores.push({ label: GHOST_POINTS[index], x: catchX, progress: sinceCatch / SCORE_SECONDS });
                    }
                }
            }

            if (x > -radius * 2 && x < width + radius * 2 && !(t > chaseSeconds + revengeSeconds)) {
                paintGhost(ctx, theme, skins.ghost, ghostId, x, laneY + bob, radius * 0.92, dir, time, state);
            }
        });

        if (pacVisible && t <= chaseSeconds + revengeSeconds) {
            const mouth = 0.04 + 0.2 * Math.abs(Math.sin(time * 11));
            paintPacman(ctx, theme, skins.pacman, pacX, laneY, radius, facing, mouth);
        }

        ctx.font = `800 ${Math.round(radius * 0.7)}px Nunito, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = theme.text;
        for (const score of floatingScores) {
            ctx.globalAlpha = 1 - score.progress;
            ctx.fillText(score.label, score.x, laneY - radius * (1.1 + score.progress * 0.8));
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
            theme = readTheme();
            if (frameRequest === null) {
                lastFrame = performance.now();
                frameRequest = requestAnimationFrame(loop);
            }
        },
        stop() {
            cancelAnimationFrame(frameRequest);
            frameRequest = null;
        },
        refreshTheme() {
            theme = readTheme();
        },
    };
}
