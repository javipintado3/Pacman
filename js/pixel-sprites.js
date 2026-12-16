// Pixel-art sprites of the old arcade look, built pixel by pixel. They are used by the menu scene
// and by the Bits style of the game.

export const SPRITE = 14; // every sprite is 14 x 14 pixels

const cache = new Map();

function remember(key, build) {
    if (!cache.has(key)) {
        cache.set(key, build());
    }
    return cache.get(key);
}

// Pac-Man: a disc with a wedge cut out in the direction he faces (`facing`, in radians).
// `open` is the half-angle of the mouth in radians; 0 means closed.
export function pacmanPixels(open, facing) {
    const openStep = Math.round(open * 20);
    const direction = Math.round(facing / (Math.PI / 2)) % 4;
    return remember(`pac:${openStep}:${direction}`, () => {
        const pixels = [];
        const center = (SPRITE - 1) / 2;
        const mouth = openStep / 20;
        const angle = (direction * Math.PI) / 2;
        for (let y = 0; y < SPRITE; y++) {
            for (let x = 0; x < SPRITE; x++) {
                const dx = x - center;
                const dy = y - center;
                const insideDisc = dx * dx + dy * dy <= 6.6 * 6.6;
                let difference = Math.atan2(dy, dx) - angle;
                difference = Math.atan2(Math.sin(difference), Math.cos(difference));
                const inMouth = mouth > 0 && (dx !== 0 || dy !== 0) && Math.abs(difference) < mouth;
                if (insideDisc && !inMouth) {
                    pixels.push([x, y]);
                }
            }
        }
        return pixels;
    });
}

// A ghost: round head, straight sides and a zig-zag bottom that alternates between two frames.
// With `square`, the head is a box (the robot) instead of a dome.
export function ghostBodyPixels(feetFrame, square = false) {
    return remember(`ghost:${feetFrame}:${square}`, () => {
        const pixels = [];
        const center = (SPRITE - 1) / 2;
        for (let y = 0; y < SPRITE; y++) {
            for (let x = 0; x < SPRITE; x++) {
                const dx = x - center;
                const dy = y - center;
                const inDome = y > center ? true : dx * dx + dy * dy <= 6.9 * 6.9;
                const inBox = y >= 2 && !((y === 2) && (x === 0 || x === SPRITE - 1));
                const inHead = square ? inBox : inDome;
                const phase = (x + feetFrame * 2) % 4;
                const isNotch = (y === SPRITE - 1 && phase < 2) || (y === SPRITE - 2 && phase === 0);
                if (inHead && !isNotch) {
                    pixels.push([x, y]);
                }
            }
        }
        return pixels;
    });
}

// Draws a sprite centred on (cx, cy) with each art pixel `pixelSize` wide. Edges are rounded
// to whole pixels so neighbouring squares never leave seams.
// `color` is one colour, or a function (x, y) => colour to paint each pixel differently.
export function paintPixels(ctx, pixels, cx, cy, pixelSize, color) {
    const left = cx - (SPRITE * pixelSize) / 2;
    const top = cy - (SPRITE * pixelSize) / 2;
    for (const [x, y] of pixels) {
        ctx.fillStyle = typeof color === 'function' ? color(x, y) : color;
        const x0 = Math.round(left + x * pixelSize);
        const y0 = Math.round(top + y * pixelSize);
        ctx.fillRect(x0, y0, Math.round(left + (x + 1) * pixelSize) - x0, Math.round(top + (y + 1) * pixelSize) - y0);
    }
}

// Rectangle in art pixels, relative to the sprite's top-left corner.
export function paintBlock(ctx, cx, cy, pixelSize, x, y, width, height, color) {
    const left = cx - (SPRITE * pixelSize) / 2;
    const top = cy - (SPRITE * pixelSize) / 2;
    const x0 = Math.round(left + x * pixelSize);
    const y0 = Math.round(top + y * pixelSize);
    ctx.fillStyle = color;
    ctx.fillRect(x0, y0, Math.round(left + (x + width) * pixelSize) - x0, Math.round(top + (y + height) * pixelSize) - y0);
}

// Eyes (and for a scared ghost, the face) in the direction the ghost looks.
export function paintGhostFace(ctx, cx, cy, pixelSize, dir, scared, eyeColor, pupilColor) {
    if (scared) {
        paintBlock(ctx, cx, cy, pixelSize, 4, 5, 2, 2, '#ffffff');
        paintBlock(ctx, cx, cy, pixelSize, 8, 5, 2, 2, '#ffffff');
        for (const x of [2, 4, 6, 8]) {
            paintBlock(ctx, cx, cy, pixelSize, 1 + x, 10 + ((x / 2) % 2), 2, 1, '#ffffff');
        }
        return;
    }
    const shiftX = Math.sign(dir.dx);
    const shiftY = Math.sign(dir.dy);
    for (const eyeX of [3, 8]) {
        paintBlock(ctx, cx, cy, pixelSize, eyeX, 4, 3, 4, eyeColor);
        paintBlock(ctx, cx, cy, pixelSize, eyeX + 0.5 + shiftX * 0.5, 5 + 0.5 + shiftY * 1, 2, 2, pupilColor);
    }
}

// --- Skins in pixels ------------------------------------------------------------------

const SPOTS = {
    cheese: [[4, 3], [5, 3], [9, 7], [9, 8], [3, 8], [6, 10]],
    cookie: [[4, 4], [8, 3], [3, 8], [7, 9], [9, 10]],
    watermelon: [[5, 6], [4, 8], [7, 5], [6, 9]],
    moon: [[4, 4], [5, 4], [4, 5], [8, 8], [9, 8], [6, 10]],
    modern: [[4, 3], [5, 3], [3, 4], [4, 4]],
    pizza: [[4, 4], [5, 4], [8, 8], [9, 8], [4, 9], [8, 3]],
    galaxy: [[3, 4], [8, 3], [9, 9], [5, 10], [4, 7], [10, 6]],
    gold: [[4, 3], [5, 3], [3, 4], [4, 4], [4, 5]],
};

// Colour of one pixel of a Pac-Man skin. Rings and spots are read from the distance to the centre.
export function pacmanPixelColor(skinKey, x, y, theme) {
    const center = (SPRITE - 1) / 2;
    const radius = Math.hypot(x - center, y - center);
    const isSpot = (SPOTS[skinKey] ?? []).some(([spotX, spotY]) => spotX === x && spotY === y);

    switch (skinKey) {
        case 'cheese':
            return isSpot ? '#d99a00' : '#ffd23f';
        case 'cookie':
            return isSpot ? '#5b3a1e' : radius > 5.8 ? '#b07a3c' : '#d9a066';
        case 'watermelon':
            return isSpot ? '#111111' : radius > 5.6 ? '#2e9e4f' : radius > 4.6 ? '#e8f5c8' : '#ff4d6d';
        case 'moon':
            return isSpot ? '#b0b0cc' : '#e8e8f2';
        case 'modern':
            return isSpot ? '#fffbe0' : radius > 5.6 ? '#d9a300' : '#ffe14d';
        case 'pizza':
            return isSpot ? '#d62828' : radius > 5.8 ? '#c98a2b' : '#f4c04a';
        case 'galaxy':
            return isSpot ? '#ffffff' : radius > 5.6 ? '#241a66' : '#3d2e9e';
        case 'gold':
            return isSpot ? '#fffbe0' : radius > 5.6 ? '#b8860b' : '#ffd700';
        default:
            return theme.pacman;
    }
}

// Ghost skins: a boxy head and extra pixels on top of the body. 'body' means "the ghost's own colour".
const GHOST_PIXEL_SKINS = {
    classic: {},
    cat: {
        extras: [[3, 0, 'body'], [4, 0, 'body'], [2, 1, 'body'], [9, 0, 'body'], [10, 0, 'body'], [11, 1, 'body'], [6, 8, '#ff9ec0'], [7, 8, '#ff9ec0']],
    },
    bubble: {
        extras: [[3, 3, '#ffffff'], [4, 2, '#ffffff'], [3, 4, '#ffffff']],
    },
    robot: {
        square: true,
        extras: [[6, 0, '#cfd3e8'], [7, 0, '#cfd3e8'], [6, 1, '#cfd3e8'], [7, 1, '#cfd3e8'], [1, 10, '#cfd3e8'], [12, 10, '#cfd3e8']],
    },
    skull: {
        extras: [[4, 10, '#ffffff'], [6, 10, '#ffffff'], [8, 10, '#ffffff'], [3, 4, '#111111'], [4, 4, '#111111'], [9, 4, '#111111'], [10, 4, '#111111'], [6, 7, '#111111'], [7, 7, '#111111']],
    },
    flame: {
        extras: [[3, 0, '#ff9f1c'], [4, 0, '#ff9f1c'], [6, 0, '#ffd23f'], [7, 0, '#ffd23f'], [9, 0, '#ff9f1c'], [10, 0, '#ff9f1c'], [5, 1, '#ff9f1c'], [8, 1, '#ff9f1c']],
    },
    pumpkin: {
        extras: [
            [6, 0, '#3a9b3a'], [7, 0, '#3a9b3a'], [6, 1, '#3a9b3a'],
            ...[4, 5, 6, 7, 8, 9, 10].flatMap((y) => [[4, y, 'rgba(0, 0, 0, 0.22)'], [9, y, 'rgba(0, 0, 0, 0.22)']]),
        ],
    },
};

// Draws a ghost body of a skin (without eyes).
export function paintGhostPixels(ctx, skinKey, bodyColor, cx, cy, pixelSize, feetFrame) {
    const skin = GHOST_PIXEL_SKINS[skinKey] ?? GHOST_PIXEL_SKINS.classic;
    paintPixels(ctx, ghostBodyPixels(feetFrame, skin.square === true), cx, cy, pixelSize, bodyColor);
    for (const [x, y, color] of skin.extras ?? []) {
        paintBlock(ctx, cx, cy, pixelSize, x, y, 1, 1, color === 'body' ? bodyColor : color);
    }
}
