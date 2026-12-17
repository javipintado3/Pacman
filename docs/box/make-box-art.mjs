// Draws the box art of the game (cover and back cover) as two SVG files, with the same pixel sprites the
// game uses. Run it from the repo root:  node docs/box/make-box-art.mjs
// Letters are built from squares (a 5 x 7 pixel font) so the images look the same everywhere, with no fonts.

import { readFileSync, writeFileSync } from 'node:fs';
import { ghostBodyPixels, pacmanPixels } from '../../js/pixel-sprites.js';

const W = 600;
const H = 800;
const BLUE = '#2121ff';
const YELLOW = '#ffe600';
const RED = '#e8341c';
const PINK = '#ffb8ff';
const NAVY = '#05051a';
const GHOSTS = ['#ff2a1c', '#ffb8ff', '#00e5ff', '#ffb852'];
const STRIPES = ['#e8341c', '#ff8a1c', '#ffe600', '#3fd16a', '#2a78ff', '#8f4bff'];

// --- A 5 x 7 pixel font ----------------------------------------------------------------

const FONT = {
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
    C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
    D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
    E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
    F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
    G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
    H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
    J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
    K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
    L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
    M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
    N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
    O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
    Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
    R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
    S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
    T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
    U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
    W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
    X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
    Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
    Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
    0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
    1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
    2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
    3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
    4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
    5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
    6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
    7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
    8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
    9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
    '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
    ',': ['.....', '.....', '.....', '.....', '..#..', '..#..', '.#...'],
    '.': ['.....', '.....', '.....', '.....', '.....', '.....', '..#..'],
    '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
    ':': ['.....', '..#..', '.....', '.....', '..#..', '.....', '.....'],
    '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
    '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
    '*': ['.....', '.....', '.....', '..#..', '.....', '.....', '.....'],
    '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
    ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};

const textWidth = (text, scale) => (text.length * 6 - 1) * scale;

// The squares of a text as one SVG path (all the squares together, so an outline goes around the whole word).
function textPath(text, x, y, scale) {
    let d = '';
    [...text.toUpperCase()].forEach((char, index) => {
        (FONT[char] ?? FONT[' ']).forEach((row, rowIndex) => {
            [...row].forEach((cell, columnIndex) => {
                if (cell === '#') {
                    d += `M${x + (index * 6 + columnIndex) * scale} ${y + rowIndex * scale}h${scale}v${scale}h-${scale}z`;
                }
            });
        });
    });
    return d;
}

const pixelText = (text, x, y, scale, fill) => `<path d="${textPath(text, x, y, scale)}" fill="${fill}"/>`;
const centered = (text, y, scale, fill) => pixelText(text, Math.round((W - textWidth(text, scale)) / 2), y, scale, fill);

// The big logo: yellow letters, a red outline and a blue block shadow, like the menu of the game.
function logo(text, y, scale) {
    const x = Math.round((W - textWidth(text, scale)) / 2);
    const d = textPath(text, x, y, scale);
    const outline = Math.max(2, Math.round(scale * 0.55));
    const shadow = Math.round(scale * 0.8);
    return [
        `<path d="${d}" transform="translate(${shadow} ${shadow})" fill="${BLUE}" stroke="${BLUE}" stroke-width="${outline * 2}" stroke-linejoin="miter"/>`,
        `<path d="${d}" fill="${YELLOW}" stroke="${RED}" stroke-width="${outline * 2}" stroke-linejoin="miter" paint-order="stroke"/>`,
    ].join('\n');
}

// --- Sprites ------------------------------------------------------------------------------

function sprite(pixels, x, y, size, fill) {
    let d = '';
    for (const [px, py] of pixels) {
        d += `M${x + px * size} ${y + py * size}h${size}v${size}h-${size}z`;
    }
    return `<path d="${d}" fill="${fill}"/>`;
}

function ghost(x, y, size, color, frame) {
    const eye = (ex) => `<rect x="${x + ex * size}" y="${y + 4 * size}" width="${2 * size}" height="${3 * size}" fill="#fff"/><rect x="${x + (ex + 1) * size}" y="${y + 5 * size}" width="${size}" height="${2 * size}" fill="#1a1aff"/>`;
    return sprite(ghostBodyPixels(frame), x, y, size, color) + eye(3) + eye(8);
}

const pacman = (x, y, size, open = 0.7, facing = 0) => sprite(pacmanPixels(open, facing), x, y, size, YELLOW);

// --- Shared pieces ----------------------------------------------------------------------------

// A small deterministic random generator, so the files only change when the art does.
function random(seed) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

function stars(seed, count) {
    const next = random(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
        const size = next() < 0.8 ? 3 : 6;
        const color = ['#ffffff', '#8a8aff', PINK, '#2a78ff'][Math.floor(next() * 4)];
        out += `<rect x="${Math.round(24 + next() * (W - 48 - size))}" y="${Math.round(24 + next() * (H - 48 - size))}" width="${size}" height="${size}" fill="${color}" opacity="${(0.35 + next() * 0.5).toFixed(2)}"/>`;
    }
    return out;
}

const frame = () =>
    `<rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="${BLUE}" stroke-width="8"/>` +
    `<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${BLUE}" stroke-width="2" opacity="0.7"/>`;

const background = (seed) => `<rect width="${W}" height="${H}" fill="${NAVY}"/>${stars(seed, 70)}`;

const stripes = (y, height) => STRIPES.map((color, i) => `<rect x="14" y="${y + i * height}" width="${W - 28}" height="${height}" fill="${color}"/>`).join('');

function svg(body, title) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}" shape-rendering="crispEdges">\n<title>${title}</title>\n${body}\n</svg>\n`;
}

// A starburst with a few words inside.
function burst(cx, cy, radius, lines) {
    const points = [];
    for (let i = 0; i < 24; i++) {
        const angle = (i * Math.PI) / 12 - Math.PI / 2;
        const r = i % 2 === 0 ? radius : radius * 0.8;
        points.push(`${Math.round(cx + Math.cos(angle) * r)},${Math.round(cy + Math.sin(angle) * r)}`);
    }
    let out = `<polygon points="${points.join(' ')}" fill="${RED}" stroke="${YELLOW}" stroke-width="4" shape-rendering="auto"/>`;
    const start = cy - (lines.length * 26) / 2 + 4;
    lines.forEach(({ text, scale, color }, i) => {
        const y = start + lines.slice(0, i).reduce((sum, line) => sum + line.scale * 7 + 8, 0);
        out += pixelText(text, Math.round(cx - textWidth(text, scale) / 2), Math.round(y), scale, color);
    });
    return out;
}

// --- Cover -----------------------------------------------------------------------------------

// Rays coming out of one point, like the sun behind the hero of an old box or an arcade flyer.
function rays(cx, cy, count, colorA, colorB) {
    let out = '';
    for (let i = 0; i < count; i++) {
        const a0 = (i * 2 * Math.PI) / count;
        const a1 = ((i + 1) * 2 * Math.PI) / count;
        const far = 1200;
        out += `<polygon points="${cx},${cy} ${Math.round(cx + Math.cos(a0) * far)},${Math.round(cy + Math.sin(a0) * far)} ${Math.round(cx + Math.cos(a1) * far)},${Math.round(cy + Math.sin(a1) * far)}" fill="${i % 2 ? colorA : colorB}" shape-rendering="auto"/>`;
    }
    return `<clipPath id="inside"><rect x="14" y="14" width="${W - 28}" height="${H - 28}"/></clipPath><g clip-path="url(#inside)">${out}</g>`;
}

// The strip along the top of old console boxes: the platform on one side, how many play on the other.
function topStrip() {
    return (
        `<rect x="14" y="14" width="${W - 28}" height="40" fill="#000"/>` +
        `<rect x="14" y="54" width="${W - 28}" height="4" fill="${YELLOW}"/>` +
        pixelText('BROWSER EDITION', 34, 28, 2, YELLOW) +
        pixelText('1-2 PLAYERS', W - 34 - textWidth('1-2 PLAYERS', 2), 28, 2, '#fff')
    );
}

// A round seal, like the ones on the corner of old boxes.
function seal(cx, cy, radius, big, small) {
    return (
        `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${YELLOW}" stroke="${RED}" stroke-width="5" shape-rendering="auto"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${radius - 8}" fill="none" stroke="${RED}" stroke-width="2" shape-rendering="auto"/>` +
        pixelText(big, Math.round(cx - textWidth(big, 3) / 2), cy - 18, 3, '#000') +
        pixelText(small, Math.round(cx - textWidth(small, 2) / 2), cy + 8, 2, RED)
    );
}

function cover() {
    let out = background(7) + rays(300, 500, 28, '#0a0a3c', '#14146e') + stars(5, 28) + frame() + topStrip();

    out += logo('PAC-MAN', 94, 9);
    out += centered('THE ARCADE CLASSIC, REBUILT', 206, 3, PINK);

    // The hero, big, with the ghosts coming at him in a zig-zag and a trail of dots behind.
    out += pacman(40, 374, 18, 0.75, 0);
    [
        [336, 292],
        [452, 354],
        [348, 440],
        [456, 500],
    ].forEach(([x, y], i) => {
        out += ghost(x, y, 7, GHOSTS[i], i % 2);
    });
    for (let i = 0; i < 18; i++) {
        out += `<rect x="${44 + i * 29}" y="664" width="8" height="8" fill="#ffb8ae"/>`;
    }
    out += `<rect x="${44 + 18 * 29 - 8}" y="656" width="24" height="24" fill="#ffb8ae"/>`;

    out += burst(112, 296, 76, [
        { text: 'NEW!', scale: 3, color: YELLOW },
        { text: '2 PLAYERS', scale: 2, color: '#fff' },
    ]);
    out += seal(538, 120, 36, '2.2', 'FREE');

    out += centered('4 MODES * 2 STYLES * SKINS', 640, 2, '#fff');
    out += stripes(686, 9);
    out += centered('PLAY FREE IN YOUR BROWSER', 752, 2, YELLOW);
    return svg(out, 'Cover of the game Pac-Man: a big Pac-Man and four ghosts');
}

// --- Back cover ---------------------------------------------------------------------------------

const imageOf = (file) => `data:image/png;base64,${readFileSync(new URL(`../screenshots/${file}`, import.meta.url)).toString('base64')}`;

function barcode(x, y, width, height) {
    const next = random(22);
    let out = `<rect x="${x - 8}" y="${y - 8}" width="${width + 16}" height="${height + 28}" fill="#fff"/>`;
    for (let cursor = x; cursor < x + width; ) {
        const bar = 1 + Math.floor(next() * 4);
        if (cursor + bar > x + width) {
            break;
        }
        out += `<rect x="${cursor}" y="${y}" width="${bar}" height="${height}" fill="#000"/>`;
        cursor += bar + 1 + Math.floor(next() * 3);
    }
    return out + `<text x="${x + width / 2}" y="${y + height + 11}" text-anchor="middle" font-family="Courier New, monospace" font-size="10" fill="#000" shape-rendering="auto">JPG-0022-2026</text>`;
}

function backCover() {
    const mono = 'font-family="Courier New, Courier, monospace" shape-rendering="auto"';
    let out = background(11) + frame();

    out += logo('PAC-MAN', 50, 6);
    out += centered('VERSION 2.2', 112, 3, PINK);

    const blurb = [
        'Eat every dot. Dodge the ghosts. Then turn the',
        'tables and hunt them down! Chase the high score',
        'alone, or grab a friend: two Pac-Men can share',
        'the same maze at the same time.',
    ];
    out += blurb.map((line, i) => `<text x="300" y="${172 + i * 22}" text-anchor="middle" ${mono} font-size="16" fill="#fff">${line}</text>`).join('');

    out += pixelText('FEATURES', 60, 278, 3, YELLOW);
    const features = [
        'Two looks: old-school BITS and glowing HD',
        '4 modes: Classic, Time attack, One life, Relaxed',
        '1 player, 2 in turns, or 2 at once on one keyboard',
        'Ghosts with personality, nastier every level',
        '3 mazes, unlockable skins, stats and achievements',
        'Play in the browser or install it as an app',
    ];
    features.forEach((text, i) => {
        const y = 322 + i * 26;
        out += `<rect x="60" y="${y - 10}" width="9" height="9" fill="${YELLOW}"/><text x="82" y="${y}" ${mono} font-size="14" fill="#fff">${text}</text>`;
    });

    // Three real screens of the game.
    const shots = [
        ['menu.png', 'Main menu in the Bits style'],
        ['game-bits.png', 'A game in the Bits style'],
        ['menu-hd.png', 'Main menu in the HD neon style'],
    ];
    shots.forEach(([file, label], i) => {
        const x = 57 + i * 168;
        out += `<rect x="${x - 4}" y="478" width="158" height="232" fill="#000" stroke="${BLUE}" stroke-width="4"/>`;
        out += `<image href="${imageOf(file)}" x="${x}" y="482" width="150" height="224" preserveAspectRatio="xMidYMid slice"><title>${label}</title></image>`;
    });
    out += `<text x="300" y="468" text-anchor="middle" ${mono} font-size="11" fill="#8a8aff">REAL SCREENS OF THE GAME</text>`;

    out += `<text x="300" y="730" text-anchor="middle" ${mono} font-size="12" fill="${YELLOW}">REQUIRES: any modern browser. Keyboard or touch screen.</text>`;
    out += barcode(60, 744, 120, 16);
    out += `<text x="226" y="754" ${mono} font-size="8" fill="#8a8aff">Unofficial fan-made version. PAC-MAN is a trademark of its owners.</text>`;
    out += `<text x="226" y="767" ${mono} font-size="8" fill="#8a8aff">github.com/javipintado3/Pacman</text>`;
    return svg(out, 'Back cover of the game Pac-Man: description, features and screenshots');
}

writeFileSync(new URL('./cover.svg', import.meta.url), cover());
writeFileSync(new URL('./back-cover.svg', import.meta.url), backCover());
console.log('docs/box/cover.svg and docs/box/back-cover.svg written');
