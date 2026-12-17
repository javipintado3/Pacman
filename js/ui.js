// The page around the canvas: HUD, menu screens, options, skin picker and touch controls.

import { MODES, STYLES } from './config.js';
import { applyTranslations, getLang, setLang, t } from './i18n.js';
import { ACTIONS, getBindings, keyLabel, resetControls, setKey } from './controls.js';
import { createMenuScene } from './menu-scene.js';
import { createMenuSceneHd } from './menu-scene-hd.js';
import { GHOST_SKINS, PACMAN_SKINS, paintGhostSkin, paintPacmanSkin, readTheme } from './render.js';
import { playSound } from './sound.js';
import { getBest, getLastRun } from './records.js';
import { ACHIEVEMENTS, getStat, isEarned } from './stats.js';
import { bestLevel, isUnlocked, ruleOf } from './unlocks.js';

const SKINS_KEY = 'pacman-skins';
const THEME_KEY = 'pacman-theme';
const OPTIONS_KEY = 'pacman-options';
const SWIPE_MIN_DISTANCE = { low: 50, normal: 30, high: 16 };
const STYLE_KEY = 'pacman-style';
const RESET_KEYS = [STYLE_KEY, 'pacman-best-scores', 'pacman-best-score', 'pacman-last-run', 'pacman-unlocks', 'pacman-skins', 'pacman-stats'];
const RESET_CONFIRM_MS = 4000;
const TOAST_MS = 4000;
const DEFAULT_STYLE = 'bits';
const PREVIEW_SIZE = 96;
// Previews use a different ghost colour per skin, so the options also show the palette.
const PREVIEW_GHOST_IDS = ['chaser', 'ambusher', 'flanker', 'wanderer', 'chaser'];

// Where Escape or "Back" leads from each screen.
const PARENT_SCREEN = { style: 'menu', mode: 'style', options: 'menu', stats: 'menu', skins: 'options', controls: 'options' };

const element = (id) => document.getElementById(id);

// What the game does when the player presses a menu button. The game fills these in with `ui.init`.
const actions = { start() {}, resume() {}, restart() {}, toMenu() {}, themeChanged() {}, switchStyle() {}, isPlaying: () => false, pause() {} };

let currentScreen = 'menu';
let menuScene = null;
let toastTimer = null;
let pendingStyle = 'hd';
let messageAction = 'resume';

function loadSkins() {
    try {
        const saved = JSON.parse(localStorage.getItem(SKINS_KEY));
        return {
            pacman: saved?.pacman in PACMAN_SKINS && isUnlocked('pacman', saved.pacman) ? saved.pacman : 'classic',
            ghost: saved?.ghost in GHOST_SKINS && isUnlocked('ghost', saved.ghost) ? saved.ghost : 'classic',
        };
    } catch {
        return { pacman: 'classic', ghost: 'classic' };
    }
}

function loadOptions() {
    const defaults = { volume: 0.8, muted: false, effects: 'full', arrows: 'on', swipe: 'normal', vibration: 'on', players: 1 };
    try {
        const saved = JSON.parse(localStorage.getItem(OPTIONS_KEY));
        return {
            volume: typeof saved?.volume === 'number' ? Math.min(Math.max(saved.volume, 0), 1) : defaults.volume,
            muted: saved?.muted === true,
            effects: saved?.effects === 'reduced' ? 'reduced' : defaults.effects,
            arrows: saved?.arrows === 'off' ? 'off' : defaults.arrows,
            swipe: saved?.swipe in SWIPE_MIN_DISTANCE ? saved.swipe : defaults.swipe,
            vibration: saved?.vibration === 'off' ? 'off' : defaults.vibration,
            // Old versions saved a plain 2, which was the game by turns.
            players: ['turns', 'together'].includes(saved?.players) ? saved.players : saved?.players === 2 ? 'turns' : defaults.players,
        };
    } catch {
        return defaults;
    }
}

const saveOptions = () => localStorage.setItem(OPTIONS_KEY, JSON.stringify(ui.options));

export const ui = {
    skins: loadSkins(),
    options: loadOptions(),

    // --- HUD ---------------------------------------------------------------------

    setScore(value) {
        element('score').textContent = value;
    },

    setBest(value) {
        element('best').textContent = value;
    },

    // Two players: the Score and Best cells show one score each and the player in turn is highlighted.
    // Pass null to go back to the normal Score and Best.
    setVersus(scores, active = 0) {
        const cells = [element('score'), element('best')].map((value) => value.parentElement);
        cells.forEach((cell, index) => {
            cell.classList.toggle('stat--active', scores !== null && index === active);
            cell.querySelector('.stat__label').textContent = scores
                ? t('hud.versus', { n: index + 1 })
                : t(index === 0 ? 'hud.score' : 'hud.best');
        });
        if (scores) {
            element('score').textContent = scores[0];
            element('best').textContent = scores[1];
        }
    },

    setLevel(value) {
        element('level').textContent = value;
    },

    // Time-attack only: shows the clock as m:ss; null hides it.
    setTime(milliseconds) {
        const isShown = milliseconds !== null;
        element('time-stat').hidden = !isShown;
        element('stats').classList.toggle('stats--timed', isShown);
        if (isShown) {
            const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
            element('time').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
            element('time').classList.toggle('stat__value--low', seconds <= 10);
        }
    },

    setLives(count) {
        element('lives').innerHTML = '<span class="life"></span>'.repeat(Math.max(count, 0));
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

            if (Math.max(Math.abs(dx), Math.abs(dy)) >= SWIPE_MIN_DISTANCE[ui.options.swipe]) {
                callback(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
            }
        });
    },

    // A short buzz on phones (when the option is on and the device can vibrate).
    vibrate(milliseconds) {
        if (ui.options.vibration === 'on' && navigator.vibrate) {
            navigator.vibrate(milliseconds);
        }
    },

    // The whole page takes the look of the chosen style: 'bits' (old arcade) or 'hd' (soft pastel).
    setStyle(style) {
        document.documentElement.dataset.style = style;
        localStorage.setItem(STYLE_KEY, style);
        actions.themeChanged();
        renderPreviews();
        ui.refreshStyleSwitch();
        if (currentScreen === 'menu') {
            ui.showScreen('menu');
        }
    },

    // Marks the style in use in the top bar and locks the ones that are not unlocked yet.
    refreshStyleSwitch() {
        document.querySelectorAll('[data-style-pick]').forEach((button) => {
            const id = button.dataset.stylePick;
            const isLocked = !isUnlocked('style', id);
            button.setAttribute('aria-disabled', String(isLocked));
            button.textContent = isLocked ? `${t(`style.${id}.name`)} 🔒` : t(`style.${id}.name`);
            button.title = isLocked ? t('style.hd.howto', { n: bestLevel() }) : '';
            button.setAttribute('aria-pressed', String(document.documentElement.dataset.style === id));
        });
    },

    // A short message over the board, e.g. when something gets unlocked.
    toast(text) {
        const box = element('toast');
        box.textContent = text;
        box.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            box.hidden = true;
        }, TOAST_MS);
    },

    // --- Screens -------------------------------------------------------------------

    showScreen(name) {
        currentScreen = name;
        document.querySelectorAll('[data-screen]').forEach((screen) => {
            screen.hidden = screen.dataset.screen !== name;
        });
        renderScreen(name);
        element('overlay').classList.remove('overlay--hidden');
        const isHd = document.documentElement.dataset.style === 'hd';
        element('overlay').classList.toggle('overlay--menu', name === 'menu' && !isHd);
        element('overlay').classList.toggle('overlay--menu-hd', name === 'menu' && isHd);
        if (name === 'menu') {
            menuScene.start(() => ui.options.effects === 'reduced');
        } else {
            menuScene.stop();
        }
        document.querySelector(`[data-screen="${name}"] button:not([hidden]):not(:disabled)`)?.focus();
    },

    // Pause and game over share one screen: a title, a sentence, a main button and a way back to the menu.
    showMessage({ title, text, primary, action, lose = false }) {
        element('message-title').textContent = title;
        element('message-title').classList.toggle('overlay__title--lose', lose);
        element('message-text').textContent = text;
        element('message-primary').textContent = primary;
        messageAction = action;
        ui.showScreen('message');
    },

    hideOverlay() {
        menuScene.stop();
        element('overlay').classList.add('overlay--hidden');
    },

    // --- Start-up --------------------------------------------------------------------

    init(handlers) {
        Object.assign(actions, handlers);
        // Two animations share the same canvas; the one of the style in use is the one that plays.
        const sceneBits = createMenuScene(element('menu-scene'));
        const sceneHd = createMenuSceneHd(element('menu-scene'), () => ui.skins);
        const current = () => (document.documentElement.dataset.style === 'hd' ? sceneHd : sceneBits);
        menuScene = {
            render: (seconds) => current().render(seconds),
            start: (frozen) => {
                (current() === sceneHd ? sceneBits : sceneHd).stop();
                current().start(frozen);
            },
            stop: () => {
                sceneBits.stop();
                sceneHd.stop();
            },
        };
        ui.scene = menuScene;

        if (savedTheme() !== 'system') {
            document.documentElement.dataset.theme = savedTheme();
        }

        const saved = [localStorage.getItem(STYLE_KEY), getLastRun()?.style, DEFAULT_STYLE].find((id) => id in STYLES && isUnlocked('style', id));
        document.documentElement.dataset.style = saved;
        actions.themeChanged();

        bindMenu();
        bindStyleSwitch();
        bindHelp();
        bindOptions();
        buildSkinPicker();
        applyTranslations();
        renderPreviews();
        ui.refreshStyleSwitch();
        ui.showScreen('menu');
    },
};

// --- Screen contents ---------------------------------------------------------------

// While the skins screen is open, the previews are redrawn every frame so the cards are alive.
let previewLoopRunning = false;

function startPreviewLoop() {
    if (previewLoopRunning) {
        return;
    }
    previewLoopRunning = true;
    const tick = (milliseconds) => {
        if (currentScreen !== 'skins') {
            previewLoopRunning = false;
            return;
        }
        renderPreviews(milliseconds / 1000);
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

// The statistics screen: a grid of totals and the list of achievements with their progress.
const STAT_ORDER = ['games', 'seconds', 'dots', 'ghosts', 'fruits', 'deaths', 'topLevel', 'topScore', 'combo'];

function formatStat(name) {
    const value = getStat(name);
    if (name === 'seconds') {
        const minutes = Math.floor(value / 60);
        return minutes >= 60 ? t('time.hm', { h: Math.floor(minutes / 60), m: minutes % 60 }) : t('time.m', { m: minutes });
    }
    return value.toLocaleString(getLang());
}

function renderStats() {
    element('stats-grid').replaceChildren(
        ...STAT_ORDER.flatMap((name) => {
            const label = document.createElement('dt');
            label.textContent = t(`stat.${name}`);
            const value = document.createElement('dd');
            value.textContent = formatStat(name);
            return [label, value];
        }),
    );

    const earned = ACHIEVEMENTS.filter(({ id }) => isEarned(id)).length;
    element('achievements-title').textContent = t('achievements.title', { done: earned, total: ACHIEVEMENTS.length });
    element('achievements').replaceChildren(
        ...ACHIEVEMENTS.map(({ id, stat, target }) => {
            const item = document.createElement('li');
            const done = isEarned(id);
            item.className = done ? 'achievement achievement--done' : 'achievement';
            const name = document.createElement('strong');
            name.textContent = t(`ach.${id}.name`);
            const text = document.createElement('span');
            text.textContent = t(`ach.${id}.text`, { n: target.toLocaleString(getLang()) });
            const progress = document.createElement('progress');
            progress.max = target;
            progress.value = Math.min(getStat(stat), target);
            item.append(name, text, ...(done ? [] : [progress]));
            return item;
        }),
    );
}

function renderScreen(name) {
    if (name === 'menu') {
        renderLastRun();
    } else if (name === 'style') {
        const howto = element('style-howto');
        howto.hidden = isUnlocked('style', 'hd');
        howto.textContent = t('style.hd.howto', { n: bestLevel() });
        renderChoices('style-choices', Object.values(STYLES), 'style', (item) => ({
            meta: '',
            onPick: () => {
                pendingStyle = item.id;
                ui.showScreen('mode');
            },
        }));
    } else if (name === 'mode') {
        syncOptions();
        renderChoices('mode-choices', Object.values(MODES), 'mode', (item) => ({
            meta: t('record', { n: getBest(pendingStyle, item.id) }),
            onPick: () => actions.start({ style: pendingStyle, mode: item.id, players: ui.options.players }),
        }));
    } else if (name === 'stats') {
        renderStats();
    } else if (name === 'skins') {
        buildSkinPicker();
        renderPreviews();
        startPreviewLoop();
    } else if (name === 'controls') {
        renderKeymap();
        syncOptions();
    } else if (name === 'options') {
        syncOptions();
    }
}

// One card per style or mode. Cards that are not playable yet show "coming soon" and cannot be pressed.
function renderChoices(containerId, items, kind, describe) {
    const container = element(containerId);
    container.innerHTML = '';

    items.forEach((item) => {
        const { meta, onPick } = describe(item);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'choice';
        const isLocked = kind === 'style' && !isUnlocked('style', item.id);
        card.disabled = !item.available || isLocked;
        card.innerHTML = `
            <span class="choice__name">${t(`${kind}.${item.id}.name`)}</span>
            <span class="choice__desc">${t(`${kind}.${item.id}.desc`)}</span>
            <span class="choice__meta">${isLocked ? t('locked', { n: ruleOf('style', item.id).level }) : item.available ? meta : t('soon')}</span>`;
        card.addEventListener('click', onPick);
        container.appendChild(card);
    });
}

function renderLastRun() {
    const lastRun = getLastRun();
    const button = element('menu-last');
    button.hidden = lastRun === null;
    if (lastRun) {
        button.textContent = t(lastRun.players === 1 ? 'menu.last' : `menu.last.${lastRun.players}`, {
            style: t(`style.${lastRun.style}.name`),
            mode: t(`mode.${lastRun.mode}.name`),
            best: getBest(lastRun.style, lastRun.mode),
        });
    }
}

// --- Buttons -----------------------------------------------------------------------

// The Bits / HD buttons in the top bar. During a game the first press only asks, because the
// switch starts a new game (records and mazes depend on the style).
function bindStyleSwitch() {
    let askedAbout = null;
    let askTimer = null;
    document.querySelectorAll('[data-style-pick]').forEach((button) => {
        button.addEventListener('click', () => {
            const id = button.dataset.stylePick;
            button.blur();
            if (!isUnlocked('style', id)) {
                ui.toast(t('style.hd.howto', { n: bestLevel() }));
                return;
            }
            if (document.documentElement.dataset.style === id) {
                return;
            }
            if (actions.isPlaying() && askedAbout !== id) {
                askedAbout = id;
                ui.toast(t('style.switch.confirm'));
                clearTimeout(askTimer);
                askTimer = setTimeout(() => {
                    askedAbout = null;
                }, RESET_CONFIRM_MS);
                return;
            }
            askedAbout = null;
            actions.switchStyle(id);
        });
    });
}

// --- Keyboard controls: the key map screen and the help panel -----------------------------

let listeningFor = null;

function renderKeymap() {
    const keymap = element('keymap');
    keymap.innerHTML = '';
    const bindings = getBindings();
    for (const action of ACTIONS) {
        const row = document.createElement('div');
        row.className = 'option';
        row.innerHTML = `<span class="option__label">${t(`action.${action}`)}</span><div class="segmented"></div>`;
        bindings[action].forEach((code, slot) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'segmented__button';
            const isListening = listeningFor?.action === action && listeningFor.slot === slot;
            button.textContent = isListening ? t('controls.press') : keyLabel(code);
            button.setAttribute('aria-pressed', String(isListening));
            button.addEventListener('click', () => {
                listeningFor = { action, slot };
                renderKeymap();
            });
            row.querySelector('.segmented').appendChild(button);
        });
        keymap.appendChild(row);
    }
}

function renderHelp() {
    const list = element('help-list');
    list.innerHTML = '';
    const bindings = getBindings();
    for (const action of ACTIONS) {
        const term = document.createElement('dt');
        term.textContent = t(`action.${action}`);
        const detail = document.createElement('dd');
        detail.textContent = bindings[action].filter(Boolean).map(keyLabel).join(' · ') || '—';
        list.append(term, detail);
    }
}

function bindHelp() {
    const button = element('help-button');
    const panel = element('help-panel');
    const setOpen = (open) => {
        if (open) {
            renderHelp();
            if (actions.isPlaying()) {
                actions.pause();
            }
        }
        panel.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
    };
    button.addEventListener('click', () => setOpen(panel.hidden));
    element('help-change').addEventListener('click', () => {
        setOpen(false);
        ui.showScreen('controls');
    });
    document.addEventListener('pointerdown', (event) => {
        if (!panel.hidden && !panel.contains(event.target) && event.target !== button) {
            setOpen(false);
        }
    });
    document.addEventListener(
        'keydown',
        (event) => {
            if (event.code === 'Escape' && !panel.hidden) {
                event.stopImmediatePropagation();
                setOpen(false);
            }
        },
        true,
    );

    // Waiting for a key: the next key press becomes the new binding (Escape cancels).
    document.addEventListener(
        'keydown',
        (event) => {
            if (!listeningFor) {
                return;
            }
            event.preventDefault();
            event.stopImmediatePropagation();
            if (event.code !== 'Escape') {
                setKey(listeningFor.action, listeningFor.slot, event.code);
            }
            listeningFor = null;
            renderKeymap();
        },
        true,
    );
    element('reset-controls').addEventListener('click', () => {
        resetControls();
        renderKeymap();
    });
}

function bindMenu() {
    element('menu-play').addEventListener('click', () => ui.showScreen('style'));
    element('menu-options').addEventListener('click', () => ui.showScreen('options'));
    element('menu-stats').addEventListener('click', () => ui.showScreen('stats'));
    element('menu-last').addEventListener('click', () => actions.start(getLastRun()));
    element('open-skins').addEventListener('click', () => ui.showScreen('skins'));
    element('open-controls').addEventListener('click', () => ui.showScreen('controls'));
    element('message-primary').addEventListener('click', () => actions[messageAction]());
    element('message-menu').addEventListener('click', () => actions.toMenu());

    document.querySelectorAll('[data-back]').forEach((button) => {
        button.addEventListener('click', () => ui.showScreen(PARENT_SCREEN[currentScreen]));
    });

    document.addEventListener('keydown', (event) => {
        const isOverlayOpen = !element('overlay').classList.contains('overlay--hidden');
        if (event.code === 'Escape' && isOverlayOpen && PARENT_SCREEN[currentScreen]) {
            ui.showScreen(PARENT_SCREEN[currentScreen]);
        }
    });
}

// A row of buttons where exactly one is selected, e.g. Light / Dark.
function bindSegmented(name, onPick) {
    const group = document.querySelector(`[data-option="${name}"]`);
    group.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (button) {
            onPick(button.dataset.value);
            syncOptions();
        }
    });
}

function markSelected(name, value) {
    document.querySelectorAll(`[data-option="${name}"] button`).forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.value === value));
    });
}

function savedTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
}

function applyTheme(value) {
    if (value === 'system') {
        localStorage.removeItem(THEME_KEY);
        delete document.documentElement.dataset.theme;
    } else {
        localStorage.setItem(THEME_KEY, value);
        document.documentElement.dataset.theme = value;
    }
    actions.themeChanged();
    renderPreviews();
}

function bindOptions() {
    const volume = element('volume');
    volume.addEventListener('input', () => {
        ui.options.volume = Number(volume.value) / 100;
        saveOptions();
    });
    // A beep when you let go of the slider, so you hear the new volume.
    volume.addEventListener('change', () => playSound('blip'));

    element('mute').addEventListener('click', () => {
        ui.options.muted = !ui.options.muted;
        saveOptions();
        syncOptions();
    });

    bindSegmented('players', (value) => {
        ui.options.players = value === '1' ? 1 : value;
        saveOptions();
    });

    bindSegmented('lang', (value) => {
        setLang(value);
        applyTranslations();
        buildSkinPicker();
        ui.refreshStyleSwitch();
        renderPreviews();
        renderScreen(currentScreen);
    });
    bindSegmented('theme', applyTheme);
    bindSegmented('effects', (value) => {
        ui.options.effects = value;
        saveOptions();
    });
    bindSegmented('arrows', (value) => {
        ui.options.arrows = value;
        saveOptions();
        document.documentElement.dataset.arrows = value;
    });
    bindSegmented('swipe', (value) => {
        ui.options.swipe = value;
        saveOptions();
    });
    bindSegmented('vibration', (value) => {
        ui.options.vibration = value;
        saveOptions();
    });
    element('vibration-row').hidden = !navigator.vibrate;
    document.documentElement.dataset.arrows = ui.options.arrows;

    // Erasing is two presses: the first asks, the second erases records, unlocks and skins.
    const reset = element('reset-progress');
    let resetTimer = null;
    reset.addEventListener('click', () => {
        if (resetTimer === null) {
            reset.textContent = t('reset.confirm');
            resetTimer = setTimeout(() => {
                resetTimer = null;
                reset.textContent = t('reset.button');
            }, RESET_CONFIRM_MS);
            return;
        }
        RESET_KEYS.forEach((key) => localStorage.removeItem(key));
        location.reload();
    });

    const fullscreenRow = element('fullscreen-row');
    fullscreenRow.hidden = !document.fullscreenEnabled;
    element('fullscreen').addEventListener('click', () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            document.documentElement.requestFullscreen().catch(() => {});
        }
    });
    document.addEventListener('fullscreenchange', syncOptions);
    bindInstall();
    // Two at once needs two sets of keys, so it is not offered on phones and tablets.
    document.querySelector('[data-option="players"] [data-value="together"]').hidden = window.matchMedia('(pointer: coarse)').matches;
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        actions.themeChanged();
        renderPreviews();
    });
}

// The "install as an app" row. Chrome and Edge give us an install prompt to trigger; iPhones have none,
// so there the button only tells how to do it by hand. The row stays hidden once the game is installed.
let installPrompt = null;

function isInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

const isIosDevice = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

// Shows or hides the install buttons (the one in the main menu and the one in Options): they are there when the
// browser gave us an install prompt, or on an iPhone that has not installed the game yet.
function updateInstallButtons() {
    const available = !isInstalled() && (installPrompt !== null || isIosDevice());
    element('install-row').hidden = !available;
    element('menu-install').hidden = !available;
}

// Chrome and Edge install with their own prompt. An iPhone has none, so there we explain the steps by hand.
async function runInstall() {
    if (installPrompt) {
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        updateInstallButtons();
    } else if (isIosDevice()) {
        ui.toast(t('install.iosHelp'));
    }
}

function bindInstall() {
    element('install').textContent = t(isIosDevice() && !installPrompt ? 'install.ios' : 'install.button');
    updateInstallButtons();

    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        installPrompt = event;
        element('install').textContent = t('install.button');
        updateInstallButtons();
    });
    window.addEventListener('appinstalled', () => {
        installPrompt = null;
        updateInstallButtons();
    });
    element('install').addEventListener('click', runInstall);
    element('menu-install').addEventListener('click', runInstall);
}

// Makes the options screen show what is currently saved.
function syncOptions() {
    element('volume').value = Math.round(ui.options.volume * 100);
    element('mute').setAttribute('aria-pressed', String(ui.options.muted));
    markSelected('lang', getLang());
    markSelected('theme', savedTheme());
    markSelected('effects', ui.options.effects);
    markSelected('arrows', ui.options.arrows);
    markSelected('swipe', ui.options.swipe);
    markSelected('vibration', ui.options.vibration);
    markSelected('players', String(ui.options.players));
    element('reset-progress').textContent = t('reset.button');
    element('fullscreen').textContent = t(document.fullscreenElement ? 'fullscreen.exit' : 'fullscreen.enter');
    element('install').textContent = t(installPrompt || !/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'install.button' : 'install.ios');
}

// --- Skin picker -------------------------------------------------------------------

function buildSkinPicker() {
    fillPicker('pacman-skins', 'pacman', PACMAN_SKINS);
    fillPicker('ghost-skins', 'ghost', GHOST_SKINS);
}

// Short text on a locked skin: the challenge to complete, or the level (and mode) to reach.
function lockLabel(rule) {
    if (rule.challenge) {
        return t(`challenge.${rule.challenge}`);
    }
    return rule.mode ? t('lock.levelMode', { n: rule.level, mode: t(`mode.${rule.mode}.name`) }) : t('lock.level', { n: rule.level });
}

function fillPicker(containerId, kind, skins) {
    const container = element(containerId);
    container.innerHTML = '';

    Object.keys(skins).forEach((key, index) => {
        const isLocked = !isUnlocked(kind, key);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'skin';
        button.dataset.kind = kind;
        button.dataset.skin = key;
        button.dataset.index = index;
        button.dataset.locked = String(isLocked);
        button.disabled = isLocked;
        button.setAttribute('aria-pressed', String(!isLocked && ui.skins[kind] === key));
        const label = isLocked ? lockLabel(ruleOf(kind, key)) : t(`skin.${kind}.${key}`);
        button.innerHTML = `<canvas width="${PREVIEW_SIZE}" height="${PREVIEW_SIZE}"></canvas><span>${label}</span>`;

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

// A small padlock drawn over the preview of a skin that is still locked.
function paintPadlock(ctx, color) {
    const center = PREVIEW_SIZE / 2;
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(center, center - 6, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillRect(center - 16, center - 6, 32, 24);
    ctx.restore();
}

// `seconds` moves the previews: Pac-Man chews and the ghosts bob. At 0 they are still.
function renderPreviews(seconds = 0) {
    const theme = readTheme();
    document.querySelectorAll('.skin').forEach((button) => {
        const canvas = button.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

        const center = PREVIEW_SIZE / 2;
        const isLocked = button.dataset.locked === 'true';
        ctx.globalAlpha = isLocked ? 0.25 : 1;
        if (button.dataset.kind === 'pacman') {
            const mouth = 0.14 + 0.12 * Math.sin(seconds * 9);
            paintPacmanSkin(ctx, theme, button.dataset.skin, center, center, 34, 0, mouth);
        } else {
            const ghostId = PREVIEW_GHOST_IDS[Number(button.dataset.index) % PREVIEW_GHOST_IDS.length];
            const bob = Math.sin(seconds * 4 + Number(button.dataset.index)) * 2;
            paintGhostSkin(ctx, theme, button.dataset.skin, ghostId, center, center + 4 + bob, 32, { dx: 1, dy: 0 }, seconds);
        }
        ctx.globalAlpha = 1;
        if (isLocked) {
            paintPadlock(ctx, theme.text);
        }
    });
}
