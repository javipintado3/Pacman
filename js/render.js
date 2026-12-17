// Everything that draws on the canvas. No game rules live here.

import { DOOR_CHAR, TILE } from './config.js';
import { SPRITE, pacmanPixelColor, pacmanPixels, paintGhostFace, paintGhostPixels, paintPixels } from './pixel-sprites.js';

const FULL_CIRCLE = Math.PI * 2;
const mazeLayers = new Map();

// 'hd' is the modern neon look (glowing lights on dark, glossy sprites); 'bits' is the old arcade look (hollow walls, square dots, pixel sprites).
let renderStyle = 'hd';
const PIXEL_FONT = '"Press Start 2P", "Courier New", monospace';
const isBits = () => renderStyle === 'bits';

export function setRenderStyle(style) {
    renderStyle = style;
    mazeLayers.clear();
}

// Colours come from CSS variables, so light and dark themes only need a stylesheet change.
export function readTheme() {
    const css = getComputedStyle(document.documentElement);
    const color = (name) => css.getPropertyValue(name).trim();
    return {
        board: color('--board'),
        maze: color('--maze'),
        mazeFill: color('--maze-fill'),
        mazeFlash: color('--maze-flash'),
        door: color('--door'),
        dot: color('--dot'),
        pellet: color('--pellet'),
        pacman: color('--pacman'),
        scared: color('--scared'),
        scaredFlash: color('--scared-flash'),
        text: color('--text'),
        eyes: color('--eyes'),
        ghosts: {
            chaser: color('--ghost-chaser'),
            ambusher: color('--ghost-ambusher'),
            flanker: color('--ghost-flanker'),
            wanderer: color('--ghost-wanderer'),
            rager: color('--ghost-rager'),
            mirror: color('--ghost-mirror'),
            immune: color('--ghost-immune'),
        },
    };
}

export function resetRenderCache() {
    mazeLayers.clear();
}

function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
}

// --- Maze ------------------------------------------------------------------

// Walls are drawn once into their own canvas, as thick rounded tubes that join their neighbours:
// a darker outline first and a lighter fill on top.
function strokeWalls(ctx, maze, color, thickness) {
    const isWall = (col, row) => maze.rows[row]?.[col] === '#';
    ctx.fillStyle = color;

    for (let row = 0; row < maze.rowCount; row++) {
        for (let col = 0; col < maze.cols; col++) {
            if (!isWall(col, row)) {
                continue;
            }
            const cx = (col + 0.5) * TILE;
            const cy = (row + 0.5) * TILE;

            ctx.beginPath();
            ctx.arc(cx, cy, thickness / 2, 0, FULL_CIRCLE);
            ctx.fill();

            if (isWall(col + 1, row)) {
                ctx.fillRect(cx, cy - thickness / 2, TILE, thickness);
            }
            if (isWall(col, row + 1)) {
                ctx.fillRect(cx - thickness / 2, cy, thickness, TILE);
            }

            // Inside a block of walls the corners of four cells meet: fill the gap so it has no holes.
            if (isWall(col + 1, row) && isWall(col, row + 1) && isWall(col + 1, row + 1)) {
                ctx.fillRect(cx, cy, TILE, TILE);
            }
        }
    }
}

function buildMazeLayer(maze, theme, outline) {
    const layer = document.createElement('canvas');
    layer.width = maze.cols * TILE;
    layer.height = maze.rowCount * TILE;
    const ctx = layer.getContext('2d');

    // In HD the outline glows like a neon tube; in Bits it stays a flat line.
    if (!isBits()) {
        ctx.shadowColor = outline;
        ctx.shadowBlur = 22;
        strokeWalls(ctx, maze, outline, TILE * 0.62);
        strokeWalls(ctx, maze, outline, TILE * 0.62);
        ctx.shadowBlur = 0;
    } else {
        strokeWalls(ctx, maze, outline, TILE * 0.62);
    }
    strokeWalls(ctx, maze, theme.mazeFill, TILE * 0.62 - 8);

    // The ghost-house door is a glowing bar.
    ctx.fillStyle = theme.door;
    ctx.shadowColor = theme.door;
    ctx.shadowBlur = isBits() ? 0 : 14;
    for (let row = 0; row < maze.rowCount; row++) {
        for (let col = 0; col < maze.cols; col++) {
            if (maze.rows[row][col] === DOOR_CHAR) {
                roundedRect(ctx, col * TILE + 2, (row + 0.5) * TILE - 4, TILE - 4, 8, 4);
                ctx.fill();
            }
        }
    }
    ctx.shadowBlur = 0;
    return layer;
}

export function drawMaze(ctx, maze, theme, flashing) {
    const color = flashing ? theme.mazeFlash : theme.maze;
    const key = `${maze.id}|${color}|${theme.mazeFill}|${theme.door}`;
    if (!mazeLayers.has(key)) {
        mazeLayers.set(key, buildMazeLayer(maze, theme, color));
    }
    ctx.drawImage(mazeLayers.get(key), 0, 0);
}

export function drawBoardBackground(ctx, maze, theme) {
    const width = maze.cols * TILE;
    const height = maze.rowCount * TILE;
    ctx.fillStyle = theme.board;
    ctx.fillRect(0, 0, width, height);
    if (isBits()) {
        return;
    }
    // A soft glow in the middle and a faint grid, like a sci-fi screen.
    const glow = ctx.createRadialGradient(width / 2, height / 2, TILE, width / 2, height / 2, Math.max(width, height) * 0.7);
    glow.addColorStop(0, 'rgba(46, 90, 255, 0.16)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(120, 160, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += TILE) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += TILE) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
    }
    ctx.stroke();
}

export function drawDots(ctx, theme, dots, time) {
    for (let row = 0; row < dots.length; row++) {
        for (let col = 0; col < dots[row].length; col++) {
            const kind = dots[row][col];
            if (!kind) {
                continue;
            }
            const cx = (col + 0.5) * TILE;
            const cy = (row + 0.5) * TILE;

            if (isBits()) {
                // Square dots; the power pellets blink on and off like the arcade.
                if (kind === 'o') {
                    if (Math.floor(time * 4) % 2 === 0) {
                        ctx.fillStyle = theme.pellet;
                        ctx.beginPath();
                        ctx.arc(cx, cy, TILE * 0.28, 0, FULL_CIRCLE);
                        ctx.fill();
                    }
                } else {
                    ctx.fillStyle = theme.dot;
                    ctx.fillRect(Math.round(cx - TILE * 0.07), Math.round(cy - TILE * 0.07), Math.round(TILE * 0.14), Math.round(TILE * 0.14));
                }
                continue;
            }

            ctx.beginPath();
            if (kind === 'o') {
                const pulse = 0.24 + 0.05 * Math.sin(time * 6);
                ctx.shadowColor = theme.pellet;
                ctx.shadowBlur = 26;
                ctx.fillStyle = theme.pellet;
                ctx.arc(cx, cy, TILE * pulse, 0, FULL_CIRCLE);
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.beginPath();
                ctx.arc(cx - TILE * 0.06, cy - TILE * 0.07, TILE * pulse * 0.35, 0, FULL_CIRCLE);
            } else {
                ctx.shadowColor = theme.dot;
                ctx.shadowBlur = 9;
                ctx.fillStyle = theme.dot;
                ctx.arc(cx, cy, TILE * 0.075, 0, FULL_CIRCLE);
            }
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
}

// --- Pac-Man skins -----------------------------------------------------------
// Every skin paints inside the Pac-Man wedge (already clipped), so the mouth always shows.

export const PACMAN_SKINS = {
    classic: {
        fill: (theme) => theme.pacman,
        decorate: () => {},
    },
    cheese: {
        fill: () => '#ffd45c',
        decorate: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#f2b73a';
            for (const [x, y, size] of [[-0.35, -0.3, 0.16], [0.3, 0.3, 0.19], [0.38, -0.42, 0.11], [-0.42, 0.4, 0.13], [0, 0.05, 0.09]]) {
                ctx.beginPath();
                ctx.arc(cx + x * r, cy + y * r, size * r, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
    },
    cookie: {
        fill: () => '#e0a96d',
        decorate: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#5d3b2a';
            for (const [x, y, angle] of [[-0.4, -0.25, 0.4], [0.3, -0.45, -0.3], [0.35, 0.3, 0.9], [-0.3, 0.42, -0.6], [0.0, 0.05, 0.2]]) {
                ctx.beginPath();
                ctx.ellipse(cx + x * r, cy + y * r, r * 0.13, r * 0.09, angle, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
    },
    watermelon: {
        fill: () => '#ff6f7d',
        decorate: (ctx, cx, cy, r) => {
            ctx.strokeStyle = '#5cc98a';
            ctx.lineWidth = r * 0.2;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.9, 0, FULL_CIRCLE);
            ctx.stroke();
            ctx.fillStyle = '#3a2a33';
            for (const [x, y] of [[-0.35, -0.2], [0.05, -0.45], [0.3, 0.2], [-0.2, 0.35]]) {
                ctx.beginPath();
                ctx.ellipse(cx + x * r, cy + y * r, r * 0.06, r * 0.1, 0.5, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
    },
    moon: {
        fill: () => '#e8ebf7',
        decorate: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#ccd2ea';
            for (const [x, y, size] of [[-0.35, -0.3, 0.2], [0.35, 0.25, 0.15], [0.1, -0.5, 0.1], [-0.25, 0.4, 0.12]]) {
                ctx.beginPath();
                ctx.arc(cx + x * r, cy + y * r, size * r, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
    },
    pizza: {
        fill: () => '#f4c04a',
        decorate: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#d62828';
            for (const [x, y] of [[-0.4, -0.3], [0.2, -0.5], [0.4, 0.3], [-0.3, 0.4], [0.05, 0.05]]) {
                ctx.beginPath();
                ctx.arc(cx + x * r, cy + y * r, r * 0.14, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
    },
    galaxy: {
        fill: () => '#3d2e9e',
        decorate: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#ffffff';
            for (const [x, y, size] of [[-0.4, -0.35, 0.07], [0.35, -0.5, 0.05], [0.45, 0.25, 0.08], [-0.25, 0.45, 0.05], [0.0, 0.0, 0.04], [-0.55, 0.1, 0.04]]) {
                ctx.beginPath();
                ctx.arc(cx + x * r, cy + y * r, size * r, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
    },
    gold: {
        fill: () => '#ffd700',
        decorate: (ctx, cx, cy, r) => {
            const shine = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
            shine.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
            shine.addColorStop(0.35, 'rgba(255, 255, 255, 0)');
            shine.addColorStop(0.7, 'rgba(184, 134, 11, 0)');
            shine.addColorStop(1, 'rgba(184, 134, 11, 0.55)');
            ctx.fillStyle = shine;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, FULL_CIRCLE);
            ctx.fill();
        },
    },
    modern: {
        fill: () => '#ffd23a',
        // A glossy sphere: a bright highlight up left and a darker rim, like a 3D ball.
        decorate: (ctx, cx, cy, r) => {
            const shade = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
            shade.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            shade.addColorStop(0.3, 'rgba(255, 255, 255, 0)');
            shade.addColorStop(0.72, 'rgba(217, 140, 0, 0)');
            shade.addColorStop(1, 'rgba(190, 110, 0, 0.6)');
            ctx.fillStyle = shade;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, FULL_CIRCLE);
            ctx.fill();
        },
    },
};

export function paintPacman(ctx, theme, skinKey, cx, cy, radius, facing, mouth) {
    const skin = PACMAN_SKINS[skinKey] ?? PACMAN_SKINS.classic;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, facing + mouth * Math.PI, facing - mouth * Math.PI + FULL_CIRCLE);
    ctx.closePath();
    const base = skin.fill(theme);
    ctx.shadowColor = base;
    ctx.shadowBlur = radius * 0.9;
    ctx.fillStyle = base;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.clip();
    skin.decorate(ctx, cx, cy, radius);
    // Gloss: a bright spot up left and a darker rim, so he looks like a shiny ball.
    const shade = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.05, cx, cy, radius);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    shade.addColorStop(0.35, 'rgba(255, 255, 255, 0)');
    shade.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    ctx.fillStyle = shade;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();

    // A little eye keeps every skin recognisable as Pac-Man.
    ctx.fillStyle = '#2b2d42';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(facing - 1.0) * radius * 0.45, cy + Math.sin(facing - 1.0) * radius * 0.45, radius * 0.1, 0, FULL_CIRCLE);
    ctx.fill();
}

// Draws a Pac-Man skin in the active style: pixels in Bits, smooth shapes in HD. Also used by the skin previews.
export function paintPacmanSkin(ctx, theme, skinKey, cx, cy, radius, facing, mouth) {
    if (isBits()) {
        paintPixels(ctx, pacmanPixels(mouth * Math.PI, facing), cx, cy, (radius * 2.2) / SPRITE, (x, y) => pacmanPixelColor(skinKey, x, y, theme));
        return;
    }
    paintPacman(ctx, theme, skinKey, cx, cy, radius, facing, mouth);
}

// A small tag (J1 / P1...) over a Pac-Man, to tell player 1 from player 2 when both play at once.
export function drawPlayerTag(ctx, theme, pacman, text, isFirstPlayer) {
    const cx = (pacman.x + 0.5) * TILE;
    const cy = (pacman.y + 0.5) * TILE - TILE * 0.95;
    ctx.save();
    ctx.font = `900 ${Math.round(TILE * 0.62)}px "Nunito", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.strokeText(text, cx, cy);
    ctx.fillStyle = isFirstPlayer ? theme.pacman ?? '#ffe600' : '#ff8bd0';
    ctx.fillText(text, cx, cy);
    ctx.restore();
}

export function drawPacman(ctx, theme, skinKey, pacman, time, dying) {
    const cx = (pacman.x + 0.5) * TILE;
    const cy = (pacman.y + 0.5) * TILE;
    const facing = Math.atan2(pacman.dir.dy, pacman.dir.dx);

    let mouth = 0.04 + 0.22 * Math.abs(Math.sin(time * 14));
    if (!pacman.moving) {
        mouth = 0.14;
    }
    if (dying !== null) {
        // The mouth opens until nothing is left of Pac-Man.
        mouth = 0.04 + dying * 0.96;
    }
    paintPacmanSkin(ctx, theme, skinKey, cx, cy, TILE * 0.43, facing, mouth);
}

// --- Ghost skins -------------------------------------------------------------
// A ghost skin has a body (filled with the ghost colour), eyes, and optional extras on top.

function wavyBody(ctx, cx, cy, radius, time) {
    const left = cx - radius;
    const right = cx + radius;
    const bottom = cy + radius;
    const waves = 3;
    const waveWidth = (radius * 2) / waves;
    const waveHeight = radius * 0.28;
    const shift = Math.sin(time * 10) * 2;

    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(left, cy);
    ctx.arc(cx, cy, radius, Math.PI, 0);
    ctx.lineTo(right, bottom);
    for (let i = waves; i > 0; i--) {
        const x = left + i * waveWidth;
        const wiggle = i % 2 === 0 ? shift : -shift;
        ctx.quadraticCurveTo(x - waveWidth / 2 + wiggle, bottom - waveHeight * 1.6, x - waveWidth, bottom);
    }
    ctx.closePath();
    ctx.fill();
}

function roundEyes(ctx, theme, cx, cy, radius, dir) {
    const eyeY = cy - radius * 0.12;
    const eyeRadius = radius * 0.3;
    for (const side of [-1, 1]) {
        const ex = cx + side * radius * 0.42;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, eyeY, eyeRadius, 0, FULL_CIRCLE);
        ctx.fill();

        ctx.fillStyle = theme.eyes;
        ctx.beginPath();
        ctx.arc(ex + dir.dx * eyeRadius * 0.4, eyeY + dir.dy * eyeRadius * 0.4, radius * 0.15, 0, FULL_CIRCLE);
        ctx.fill();
    }
}

export const GHOST_SKINS = {
    classic: {
        body: wavyBody,
        eyes: roundEyes,
        extras: () => {},
    },
    cat: {
        behind: (ctx, cx, cy, r, color) => {
            ctx.fillStyle = color;
            ctx.strokeStyle = color;
            ctx.lineWidth = 5;
            ctx.lineJoin = 'round';
            for (const side of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(cx + side * r * 0.95, cy - r * 0.05);
                ctx.lineTo(cx + side * r * 0.82, cy - r * 1.2);
                ctx.lineTo(cx + side * r * 0.25, cy - r * 0.8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        },
        body: wavyBody,
        eyes: roundEyes,
        extras: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#ffb3c1';
            ctx.beginPath();
            ctx.moveTo(cx - r * 0.1, cy + r * 0.2);
            ctx.lineTo(cx + r * 0.1, cy + r * 0.2);
            ctx.lineTo(cx, cy + r * 0.33);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = 'rgba(43, 45, 66, 0.35)';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (const side of [-1, 1]) {
                ctx.moveTo(cx + side * r * 0.5, cy + r * 0.28);
                ctx.lineTo(cx + side * r * 1.05, cy + r * 0.2);
                ctx.moveTo(cx + side * r * 0.5, cy + r * 0.4);
                ctx.lineTo(cx + side * r * 1.05, cy + r * 0.48);
            }
            ctx.stroke();
        },
    },
    bubble: {
        body: (ctx, cx, cy, r) => {
            ctx.globalAlpha = 0.88;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, FULL_CIRCLE);
            ctx.fill();
            ctx.globalAlpha = 1;
        },
        eyes: roundEyes,
        extras: (ctx, cx, cy, r) => {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.ellipse(cx - r * 0.45, cy - r * 0.55, r * 0.22, r * 0.12, -0.6, 0, FULL_CIRCLE);
            ctx.fill();
        },
    },
    robot: {
        behind: (ctx, cx, cy, r, color) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx, cy - r * 0.85);
            ctx.lineTo(cx, cy - r * 1.2);
            ctx.stroke();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(cx, cy - r * 1.25, r * 0.13, 0, FULL_CIRCLE);
            ctx.fill();
        },
        body: (ctx, cx, cy, r) => {
            roundedRect(ctx, cx - r, cy - r * 0.9, r * 2, r * 1.8, r * 0.55);
            ctx.fill();
        },
        eyes: (ctx, theme, cx, cy, r, dir) => {
            ctx.fillStyle = '#2b2d42';
            roundedRect(ctx, cx - r * 0.78, cy - r * 0.45, r * 1.56, r * 0.62, r * 0.3);
            ctx.fill();
            ctx.fillStyle = '#8ff7ff';
            for (const side of [-1, 1]) {
                ctx.beginPath();
                ctx.arc(cx + side * r * 0.36 + dir.dx * r * 0.12, cy - r * 0.14 + dir.dy * r * 0.08, r * 0.14, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
        extras: (ctx, cx, cy, r) => {
            ctx.strokeStyle = 'rgba(43, 45, 66, 0.3)';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (const x of [-0.45, 0, 0.45]) {
                ctx.moveTo(cx + x * r, cy + r * 0.42);
                ctx.lineTo(cx + x * r, cy + r * 0.7);
            }
            ctx.stroke();
        },
    },
    skull: {
        body: wavyBody,
        eyes: (ctx, theme, cx, cy, r, dir) => {
            for (const side of [-1, 1]) {
                const ex = cx + side * r * 0.4;
                ctx.fillStyle = '#16171f';
                ctx.beginPath();
                ctx.ellipse(ex, cy - r * 0.12, r * 0.27, r * 0.33, 0, 0, FULL_CIRCLE);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(ex + dir.dx * r * 0.08, cy - r * 0.12 + dir.dy * r * 0.08, r * 0.07, 0, FULL_CIRCLE);
                ctx.fill();
            }
        },
        extras: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#16171f';
            ctx.beginPath();
            ctx.moveTo(cx - r * 0.09, cy + r * 0.22);
            ctx.lineTo(cx + r * 0.09, cy + r * 0.22);
            ctx.lineTo(cx, cy + r * 0.07);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(22, 23, 31, 0.7)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (const x of [-0.3, -0.1, 0.1, 0.3]) {
                ctx.moveTo(cx + x * r, cy + r * 0.42);
                ctx.lineTo(cx + x * r, cy + r * 0.6);
            }
            ctx.stroke();
        },
    },
    flame: {
        behind: (ctx, cx, cy, r) => {
            for (const [x, h, color] of [[-0.55, 0.55, '#ff9f1c'], [-0.15, 0.85, '#ffd23f'], [0.3, 0.7, '#ff9f1c'], [0.6, 0.45, '#ff6b35']]) {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(cx + (x - 0.2) * r, cy - r * 0.6);
                ctx.quadraticCurveTo(cx + (x - 0.05) * r, cy - r * (0.6 + h * 0.6), cx + x * r, cy - r * (0.7 + h));
                ctx.quadraticCurveTo(cx + (x + 0.1) * r, cy - r * (0.6 + h * 0.5), cx + (x + 0.2) * r, cy - r * 0.6);
                ctx.closePath();
                ctx.fill();
            }
        },
        body: wavyBody,
        eyes: roundEyes,
        extras: () => {},
    },
    pumpkin: {
        behind: (ctx, cx, cy, r) => {
            ctx.fillStyle = '#5cc98a';
            roundedRect(ctx, cx - r * 0.1, cy - r * 1.18, r * 0.2, r * 0.3, 3);
            ctx.fill();
        },
        body: wavyBody,
        eyes: (ctx, theme, cx, cy, r, dir) => {
            ctx.fillStyle = '#2b2d42';
            for (const side of [-1, 1]) {
                const ex = cx + side * r * 0.4 + dir.dx * r * 0.08;
                const ey = cy - r * 0.15 + dir.dy * r * 0.08;
                ctx.beginPath();
                ctx.moveTo(ex - r * 0.2, ey + r * 0.2);
                ctx.lineTo(ex, ey - r * 0.22);
                ctx.lineTo(ex + r * 0.2, ey + r * 0.2);
                ctx.closePath();
                ctx.fill();
            }
        },
        extras: (ctx, cx, cy, r) => {
            ctx.strokeStyle = 'rgba(43, 45, 66, 0.16)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (const side of [-1, 1]) {
                ctx.moveTo(cx + side * r * 0.62, cy - r * 0.62);
                ctx.quadraticCurveTo(cx + side * r * 0.9, cy, cx + side * r * 0.62, cy + r * 0.85);
            }
            ctx.stroke();
        },
    },
};

function ghostBodyColor(theme, ghostId, mode, frightenedLeftMs, time) {
    if (mode !== 'frightened') {
        return theme.ghosts[ghostId];
    }
    const flashing = frightenedLeftMs < 2000 && Math.floor(time * 6) % 2 === 0;
    return flashing ? theme.scaredFlash : theme.scared;
}

function scaredFace(ctx, cx, cy, radius) {
    ctx.fillStyle = '#ffffff';
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + side * radius * 0.36, cy - radius * 0.12, radius * 0.12, 0, FULL_CIRCLE);
        ctx.fill();
    }

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.5, cy + radius * 0.32);
    ctx.quadraticCurveTo(cx - radius * 0.25, cy + radius * 0.1, cx, cy + radius * 0.32);
    ctx.quadraticCurveTo(cx + radius * 0.25, cy + radius * 0.55, cx + radius * 0.5, cy + radius * 0.32);
    ctx.stroke();
}

// `state`: { mode, frightenedLeftMs } of the ghost; previews pass { mode: 'normal' }.
export function paintGhost(ctx, theme, skinKey, ghostId, cx, cy, radius, dir, time, state = { mode: 'normal' }) {
    const skin = GHOST_SKINS[skinKey] ?? GHOST_SKINS.classic;
    const color = ghostBodyColor(theme, ghostId, state.mode, state.frightenedLeftMs ?? 0, time);

    if (state.mode !== 'eaten') {
        skin.behind?.(ctx, cx, cy, radius, color);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = radius * 0.8;
        skin.body(ctx, cx, cy, radius, time);
        ctx.shadowBlur = 0;
        // A glossy highlight on the head.
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.ellipse(cx - radius * 0.42, cy - radius * 0.62, radius * 0.3, radius * 0.14, -0.5, 0, FULL_CIRCLE);
        ctx.fill();
    }

    if (state.mode === 'frightened') {
        scaredFace(ctx, cx, cy, radius);
    } else {
        skin.eyes(ctx, theme, cx, cy, radius, dir);
        if (state.mode !== 'eaten') {
            skin.extras(ctx, cx, cy, radius);
        }
    }
}

// Draws a ghost skin in the active style, like `paintPacmanSkin`. `state` is { mode, frightenedLeftMs }.
export function paintGhostSkin(ctx, theme, skinKey, ghostId, cx, cy, radius, dir, time, state = { mode: 'normal' }) {
    if (!isBits()) {
        paintGhost(ctx, theme, skinKey, ghostId, cx, cy, radius, dir, time, state);
        return;
    }
    const pixelSize = (radius * 2.2) / SPRITE;
    const scared = state.mode === 'frightened';
    if (state.mode !== 'eaten') {
        const color = ghostBodyColor(theme, ghostId, state.mode, state.frightenedLeftMs ?? 0, time);
        paintGhostPixels(ctx, scared ? 'classic' : skinKey, color, cx, cy, pixelSize, Math.floor(time * 6) % 2);
    }
    paintGhostFace(ctx, cx, cy, pixelSize, dir, scared, '#ffffff', theme.maze);
}

export function drawGhost(ctx, theme, skinKey, ghost, time) {
    const cx = (ghost.x + 0.5) * TILE;
    const bob = ghost.mode === 'house' ? Math.sin(time * 6 + ghost.startCol * 1.7) * 3 : 0;
    const cy = (ghost.y + 0.5) * TILE + bob;

    paintGhostSkin(ctx, theme, skinKey, ghost.id, cx, cy, TILE * 0.42, ghost.dir, time, ghost);
}

// --- Fruit, effects and text -------------------------------------------------

export function drawFruit(ctx, maze, name) {
    const cx = (maze.fruitSpot.col + 0.5) * TILE;
    const cy = (maze.fruitSpot.row + 0.5) * TILE;
    const r = TILE * 0.27;
    const leaf = '#5cc98a';
    const stem = '#7a5c3e';

    ctx.save();
    ctx.lineCap = 'round';

    if (name === 'cherry') {
        ctx.strokeStyle = stem;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.8, cy + r * 0.5);
        ctx.quadraticCurveTo(cx - r * 0.2, cy - r * 1.4, cx + r * 0.6, cy - r * 1.5);
        ctx.moveTo(cx + r * 0.9, cy + r * 0.5);
        ctx.quadraticCurveTo(cx + r * 0.9, cy - r * 1.2, cx + r * 0.6, cy - r * 1.5);
        ctx.stroke();
        ctx.fillStyle = '#ff5d73';
        for (const side of [-0.8, 0.9]) {
            ctx.beginPath();
            ctx.arc(cx + r * side, cy + r * 0.7, r * 0.75, 0, FULL_CIRCLE);
            ctx.fill();
        }
    } else {
        ctx.fillStyle = { strawberry: '#ff6b81', orange: '#ffa24d', apple: '#7bd88f', melon: '#a8e063' }[name];
        ctx.beginPath();
        if (name === 'strawberry') {
            ctx.moveTo(cx - r, cy - r * 0.5);
            ctx.quadraticCurveTo(cx, cy - r * 1.1, cx + r, cy - r * 0.5);
            ctx.quadraticCurveTo(cx + r * 0.7, cy + r * 1.1, cx, cy + r * 1.3);
            ctx.quadraticCurveTo(cx - r * 0.7, cy + r * 1.1, cx - r, cy - r * 0.5);
        } else {
            ctx.arc(cx, cy + r * 0.1, r * 1.1, 0, FULL_CIRCLE);
        }
        ctx.fill();

        ctx.fillStyle = leaf;
        ctx.beginPath();
        ctx.ellipse(cx + r * 0.4, cy - r * 1.05, r * 0.55, r * 0.28, -0.5, 0, FULL_CIRCLE);
        ctx.fill();
    }
    ctx.restore();
}

export function drawParticles(ctx, particles) {
    for (const particle of particles) {
        ctx.globalAlpha = Math.max(particle.life, 0);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, FULL_CIRCLE);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

export function drawFloatingTexts(ctx, theme, texts) {
    ctx.font = isBits() ? `${Math.round(TILE * 0.3)}px ${PIXEL_FONT}` : `800 ${TILE * 0.42}px Nunito, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const text of texts) {
        ctx.globalAlpha = Math.min(text.life * 1.6, 1);
        ctx.fillStyle = theme.text;
        ctx.fillText(text.label, text.x, text.y);
    }
    ctx.globalAlpha = 1;
}

export function drawBanner(ctx, maze, theme, label) {
    ctx.font = isBits() ? `${Math.round(TILE * 0.42)}px ${PIXEL_FONT}` : `800 ${TILE * 0.62}px Nunito, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = theme.board;
    ctx.strokeText(label, (maze.cols * TILE) / 2, (maze.fruitSpot.row + 0.5) * TILE);
    ctx.fillStyle = theme.pacman;
    ctx.fillText(label, (maze.cols * TILE) / 2, (maze.fruitSpot.row + 0.5) * TILE);
}
