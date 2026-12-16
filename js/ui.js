// The page around the canvas: HUD, overlays, skin picker, theme and touch controls.

import { GHOST_SKINS, PACMAN_SKINS, paintGhost, paintPacman, readTheme } from './render.js';

const SKINS_KEY = 'pacman-skins';
const THEME_KEY = 'pacman-theme';
const SWIPE_MIN_DISTANCE = 30;
const PREVIEW_SIZE = 96;
// Previews use a different ghost colour per skin, so the options also show the palette.
const PREVIEW_GHOST_IDS = ['chaser', 'ambusher', 'flanker', 'wanderer', 'chaser'];

const element = (id) => document.getElementById(id);

function loadSkins() {
    try {
        const saved = JSON.parse(localStorage.getItem(SKINS_KEY));
        return {
            pacman: saved?.pacman in PACMAN_SKINS ? saved.pacman : 'classic',
            ghost: saved?.ghost in GHOST_SKINS ? saved.ghost : 'classic',
        };
    } catch {
        return { pacman: 'classic', ghost: 'classic' };
    }
}

export const ui = {
    skins: loadSkins(),

    // --- HUD ---------------------------------------------------------------------

    setScore(value) {
        element('score').textContent = value;
    },

    setBest(value) {
        element('best').textContent = value;
    },

    setLevel(value) {
        element('level').textContent = value;
    },

    setLives(count) {
        element('lives').innerHTML = '<span class="life"></span>'.repeat(Math.max(count, 0));
    },

    // --- Overlay -------------------------------------------------------------------

    showOverlay({ title, text, button, lose = false }) {
        element('overlay-title').textContent = title;
        element('overlay-title').classList.toggle('overlay__title--lose', lose);
        element('overlay-text').textContent = text;
        element('overlay-button').textContent = button;
        element('overlay').classList.remove('overlay--hidden');
        element('overlay-button').focus();
    },

    hideOverlay() {
        element('overlay').classList.add('overlay--hidden');
    },

    onPrimaryAction(callback) {
        element('overlay-button').addEventListener('click', callback);
    },

    // --- Sound and theme -----------------------------------------------------------

    onMuteToggle(callback) {
        let muted = false;
        element('mute').addEventListener('click', () => {
            muted = !muted;
            element('mute').textContent = muted ? 'Sonido: no' : 'Sonido: sí';
            callback(muted);
        });
    },

    onThemeChange(callback) {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved) {
            document.documentElement.dataset.theme = saved;
        }

        const refresh = () => {
            callback();
            renderPreviews();
        };

        element('theme').addEventListener('click', () => {
            const isDark = getComputedStyle(document.documentElement).getPropertyValue('--is-dark').trim() === '1';
            const next = isDark ? 'light' : 'dark';
            document.documentElement.dataset.theme = next;
            localStorage.setItem(THEME_KEY, next);
            refresh();
        });
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refresh);

        buildSkinPicker();
        refresh();
    },

    // --- Touch controls: on-screen arrows and swipes on the board --------------------

    onSteer(callback) {
        document.querySelectorAll('[data-direction]').forEach((button) => {
            button.addEventListener('pointerdown', () => callback(button.dataset.direction));
        });

        let swipeStart = null;
        const board = element('board');
        board.addEventListener('pointerdown', (event) => {
            swipeStart = { x: event.clientX, y: event.clientY };
        });
        board.addEventListener('pointerup', (event) => {
            if (!swipeStart) {
                return;
            }
            const dx = event.clientX - swipeStart.x;
            const dy = event.clientY - swipeStart.y;
            swipeStart = null;

            if (Math.max(Math.abs(dx), Math.abs(dy)) >= SWIPE_MIN_DISTANCE) {
                callback(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
            }
        });
    },
};

// --- Skin picker -------------------------------------------------------------------

function buildSkinPicker() {
    fillPicker('pacman-skins', 'pacman', PACMAN_SKINS);
    fillPicker('ghost-skins', 'ghost', GHOST_SKINS);
}

function fillPicker(containerId, kind, skins) {
    const container = element(containerId);
    container.innerHTML = '';

    Object.entries(skins).forEach(([key, skin], index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'skin';
        button.dataset.kind = kind;
        button.dataset.skin = key;
        button.dataset.index = index;
        button.setAttribute('aria-pressed', String(ui.skins[kind] === key));
        button.innerHTML = `<canvas width="${PREVIEW_SIZE}" height="${PREVIEW_SIZE}"></canvas><span>${skin.label}</span>`;

        button.addEventListener('click', () => {
            ui.skins[kind] = key;
            localStorage.setItem(SKINS_KEY, JSON.stringify(ui.skins));
            container.querySelectorAll('.skin').forEach((other) => {
                other.setAttribute('aria-pressed', String(other === button));
            });
        });
        container.appendChild(button);
    });
}

function renderPreviews() {
    const theme = readTheme();
    document.querySelectorAll('.skin').forEach((button) => {
        const canvas = button.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

        const center = PREVIEW_SIZE / 2;
        if (button.dataset.kind === 'pacman') {
            paintPacman(ctx, theme, button.dataset.skin, center, center, 34, 0, 0.2);
        } else {
            const ghostId = PREVIEW_GHOST_IDS[Number(button.dataset.index) % PREVIEW_GHOST_IDS.length];
            paintGhost(ctx, theme, button.dataset.skin, ghostId, center, center + 4, 32, { dx: 1, dy: 0 }, 0);
        }
    });
}
