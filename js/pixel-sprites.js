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
export function ghostBodyPixels(feetFrame) {
    return remember(`ghost:${feetFrame}`, () => {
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
    });
}

// Draws a sprite centred on (cx, cy) with each art pixel `pixelSize` wide. Edges are rounded
// to whole pixels so neighbouring squares never leave seams.
export function paintPixels(ctx, pixels, cx, cy, pixelSize, color) {
    const left = cx - (SPRITE * pixelSize) / 2;
    const top = cy - (SPRITE * pixelSize) / 2;
    ctx.fillStyle = color;
    for (const [x, y] of pixels) {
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
