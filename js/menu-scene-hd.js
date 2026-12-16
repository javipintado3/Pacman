// The main-menu animation for the soft HD style: Pac-Man (with the chosen skin) crosses the screen eating
// dots, with three ghosts behind him. Like the pixel version, everything is a function of time.

import { paintGhostSkin, paintPacmanSkin, readTheme } from './render.js';

const LOOP_SECONDS = 7;
const FROZEN_AT_SECONDS = 2.6;
const GHOSTS = ['chaser', 'ambusher', 'flanker'];

export function createMenuSceneHd(canvas, getSkins) {
    const ctx = canvas.getContext('2d');
    let frameRequest = null;
    let elapsed = 0;
    let lastFrame = 0;
    let isFrozen = () => false;

    function render(time) {
        const scale = window.devicePixelRatio || 1;
        const width = Math.round(canvas.clientWidth * scale);
        const height = Math.round(canvas.clientHeight * scale);
        if (width === 0 || height === 0) {
            return;
        }
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }

        const theme = readTheme();
        const skins = getSkins();
        const radius = Math.min(height * 0.3, 30 * scale);
        const centerY = height / 2;
        const progress = (time % LOOP_SECONDS) / LOOP_SECONDS;
        const pacmanX = -radius * 2 + progress * (width + radius * 4);

        ctx.clearRect(0, 0, width, height);

        // The dots he has not reached yet.
        const spacing = radius * 1.1;
        ctx.fillStyle = theme.dot;
        for (let x = spacing / 2; x < width; x += spacing) {
            if (x > pacmanX + radius * 0.4) {
                ctx.beginPath();
                ctx.arc(x, centerY, radius * 0.1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const mouth = 0.14 + 0.12 * Math.sin(time * 9);
        paintPacmanSkin(ctx, theme, skins.pacman, pacmanX, centerY, radius, 0, mouth);
        GHOSTS.forEach((id, index) => {
            const x = pacmanX - radius * (2.6 + 2.3 * index);
            const bob = Math.sin(time * 5 + index) * radius * 0.08;
            paintGhostSkin(ctx, theme, skins.ghost, id, x, centerY + bob, radius * 0.95, { dx: 1, dy: 0 }, time);
        });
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
