// Every text the player reads, once per language. Adding a language means adding one more column.

const LANG_KEY = 'pacman-lang';
const DEFAULT_LANG = 'es';

const TEXTS = {
    es: {
        'hud.score': 'Puntos',
        'hud.best': 'Récord',
        'hud.level': 'Nivel',
        'hud.lives': 'Vidas',
        'hud.time': 'Tiempo',
        'hud.board': 'Tablero de Pac-Man',
        'hud.touch': 'Controles táctiles',
        'dir.up': 'Arriba',
        'dir.left': 'Izquierda',
        'dir.right': 'Derecha',
        'dir.down': 'Abajo',

        'menu.tagline': 'Come todos los puntos y esquiva a los fantasmas. Las bolas grandes te dejan comerlos.',
        'menu.play': 'Jugar',
        'menu.options': 'Opciones',
        'menu.last': '{style} · {mode} — Récord {best}',
        'style.switch': 'Cambiar de estilo',
        'style.switch.confirm': 'Pulsa otra vez: empezará una partida nueva',
        'back': 'Atrás',
        'soon': 'Próximamente',
        'locked': 'Bloqueado · Nivel {n}',
        'unlocked.style': '¡Desbloqueado el estilo {name}!',
        'unlocked.skin': '¡Nueva skin: {name}!',
        'lock.level': 'Nivel {n}',
        'lock.levelMode': 'Nivel {n} en {mode}',
        'skins.modernHint': 'El Moderno pide nivel 12 en Clásico y tener todas las demás skins.',
        'skin.pacman.modern': 'Moderno',
        'record': 'Récord {n}',

        'play.styleTitle': 'Elige un estilo',
        'play.modeTitle': 'Elige un modo',

        'style.hd.name': 'HD',
        'style.hd.desc': 'El aspecto moderno: neón, brillos y colores vivos.',
        'style.hd.howto': 'Para desbloquear HD, llega al nivel 3 en cualquier modo (el modo Relajado no cuenta). Tu mejor nivel: {n}.',
        'style.bits.name': 'Bits',
        'style.bits.desc': 'Arcade de bits antiguos: fondo negro, paredes azules y píxeles.',

        'mode.classic.name': 'Clásico',
        'mode.classic.desc': '3 vidas y sin límite de tiempo.',
        'mode.timed.name': 'Contrarreloj',
        'mode.timed.desc': '90 segundos, con tiempo extra por fantasma y por nivel.',
        'mode.single.name': 'Una vida',
        'mode.single.desc': 'Solo una vida, fantasmas más rápidos y el doble de puntos.',
        'mode.relaxed.name': 'Relajado',
        'mode.relaxed.desc': '5 vidas y fantasmas más lentos.',

        'options.title': 'Opciones',
        'options.skins': 'Skins',
        'options.controls': 'Controls',
        'controls.title': 'Controls',
        'controls.press': 'Press a key…',
        'controls.reset': 'Reset keys',
        'help.open': 'Help: controls',
        'help.title': 'Controls',
        'help.touch': 'On mobile: swipe on the board or use the arrows.',
        'help.change': 'Change controls',
        'action.up': 'Up',
        'action.left': 'Left',
        'action.down': 'Down',
        'action.right': 'Right',
        'action.pause': 'Pause',
        'options.controls': 'Controles',
        'controls.title': 'Controles',
        'controls.press': 'Pulsa una tecla…',
        'controls.reset': 'Restaurar teclas',
        'help.open': 'Ayuda: controles',
        'help.title': 'Controles',
        'help.touch': 'En el móvil: desliza el dedo por el tablero o usa las flechas.',
        'help.change': 'Cambiar controles',
        'action.up': 'Arriba',
        'action.left': 'Izquierda',
        'action.down': 'Abajo',
        'action.right': 'Derecha',
        'action.pause': 'Pausa',
        'options.sound': 'Sonido',
        'options.mute': 'Silenciar',
        'options.language': 'Idioma',
        'options.theme': 'Tema',
        'options.effects': 'Efectos',
        'options.fullscreen': 'Pantalla completa',
        'options.install': 'Instalar como app',
        'options.arrows': 'Flechas táctiles',
        'options.swipe': 'Sensibilidad al deslizar',
        'options.vibration': 'Vibración',
        'toggle.on': 'Sí',
        'toggle.off': 'No',
        'swipe.low': 'Baja',
        'swipe.normal': 'Media',
        'swipe.high': 'Alta',
        'reset.button': 'Borrar progreso',
        'reset.confirm': '¿Seguro? Pulsa otra vez',
        'theme.system': 'Sistema',
        'theme.light': 'Claro',
        'theme.dark': 'Oscuro',
        'effects.full': 'Completos',
        'effects.reduced': 'Reducidos',
        'install.button': 'Instalar',
        'install.ios': 'Compartir → Añadir a inicio',
        'fullscreen.enter': 'Activar',
        'fullscreen.exit': 'Salir',

        'skins.title': 'Skins',
        'skins.pacman': 'Pac-Man',
        'skins.ghosts': 'Fantasmas',
        'skin.pacman.classic': 'Clásico',
        'skin.pacman.cheese': 'Queso',
        'skin.pacman.cookie': 'Galleta',
        'skin.pacman.watermelon': 'Sandía',
        'skin.pacman.moon': 'Luna',
        'skin.ghost.classic': 'Clásico',
        'skin.ghost.cat': 'Gatito',
        'skin.ghost.bubble': 'Burbuja',
        'skin.ghost.robot': 'Robot',
        'skin.ghost.pumpkin': 'Calabaza',
        'skin.pacman.pizza': 'Pizza',
        'skin.pacman.galaxy': 'Galaxia',
        'skin.pacman.gold': 'Oro',
        'skin.ghost.skull': 'Calavera',
        'skin.ghost.flame': 'Llama',
        'challenge.combo': '4 fantasmas de una bolita',
        'challenge.score': '5000 puntos en una partida',
        'challenge.flawless': 'Nivel 3+ sin perder vida',
        'challenge.fruits': '3 frutas en una partida',

        'pause.title': 'Pausa',
        'pause.text': 'Tómate un respiro.',
        'pause.resume': 'Seguir',
        'over.title': 'Fin del juego',
        'over.text': 'Has llegado al nivel {level} con {score} puntos.',
        'over.retry': 'Reintentar',
        'over.timeUp': 'Se acabó el tiempo. Nivel {level} con {score} puntos.',
        'message.menu': 'Menú',

        'banner.ready': '¡Listo!',
        'banner.level': '¡Nivel {n}!',
    },

    en: {
        'hud.score': 'Score',
        'hud.best': 'Best',
        'hud.level': 'Level',
        'hud.lives': 'Lives',
        'hud.time': 'Time',
        'hud.board': 'Pac-Man board',
        'hud.touch': 'Touch controls',
        'dir.up': 'Up',
        'dir.left': 'Left',
        'dir.right': 'Right',
        'dir.down': 'Down',

        'menu.tagline': 'Eat every dot and dodge the ghosts. Big pellets let you eat them.',
        'menu.play': 'Play',
        'menu.options': 'Options',
        'menu.last': '{style} · {mode} — Best {best}',
        'style.switch': 'Change style',
        'style.switch.confirm': 'Press again: a new game will start',
        'back': 'Back',
        'soon': 'Coming soon',
        'locked': 'Locked · Level {n}',
        'unlocked.style': 'Unlocked the {name} style!',
        'unlocked.skin': 'New skin: {name}!',
        'lock.level': 'Level {n}',
        'lock.levelMode': 'Level {n} in {mode}',
        'skins.modernHint': 'Modern needs level 12 in Classic and every other skin unlocked.',
        'skin.pacman.modern': 'Modern',
        'record': 'Best {n}',

        'play.styleTitle': 'Choose a style',
        'play.modeTitle': 'Choose a mode',

        'style.hd.name': 'HD',
        'style.hd.desc': 'The modern look: neon, glow and vivid colours.',
        'style.hd.howto': 'To unlock HD, reach level 3 in any mode (Relaxed does not count). Your best level: {n}.',
        'style.bits.name': 'Bits',
        'style.bits.desc': 'Old arcade bits: black background, blue walls and pixels.',

        'mode.classic.name': 'Classic',
        'mode.classic.desc': '3 lives and no time limit.',
        'mode.timed.name': 'Time attack',
        'mode.timed.desc': '90 seconds, with extra time for every ghost and level.',
        'mode.single.name': 'One life',
        'mode.single.desc': 'A single life, faster ghosts and double points.',
        'mode.relaxed.name': 'Relaxed',
        'mode.relaxed.desc': '5 lives and slower ghosts.',

        'options.title': 'Options',
        'options.skins': 'Skins',
        'options.sound': 'Sound',
        'options.mute': 'Mute',
        'options.language': 'Language',
        'options.theme': 'Theme',
        'options.effects': 'Effects',
        'options.fullscreen': 'Fullscreen',
        'options.install': 'Install as an app',
        'options.arrows': 'On-screen arrows',
        'options.swipe': 'Swipe sensitivity',
        'options.vibration': 'Vibration',
        'toggle.on': 'On',
        'toggle.off': 'Off',
        'swipe.low': 'Low',
        'swipe.normal': 'Medium',
        'swipe.high': 'High',
        'reset.button': 'Erase progress',
        'reset.confirm': 'Sure? Press again',
        'theme.system': 'System',
        'theme.light': 'Light',
        'theme.dark': 'Dark',
        'effects.full': 'Full',
        'effects.reduced': 'Reduced',
        'install.button': 'Install',
        'install.ios': 'Share → Add to Home Screen',
        'fullscreen.enter': 'Turn on',
        'fullscreen.exit': 'Exit',

        'skins.title': 'Skins',
        'skins.pacman': 'Pac-Man',
        'skins.ghosts': 'Ghosts',
        'skin.pacman.classic': 'Classic',
        'skin.pacman.cheese': 'Cheese',
        'skin.pacman.cookie': 'Cookie',
        'skin.pacman.watermelon': 'Watermelon',
        'skin.pacman.moon': 'Moon',
        'skin.ghost.classic': 'Classic',
        'skin.ghost.cat': 'Kitten',
        'skin.ghost.bubble': 'Bubble',
        'skin.ghost.robot': 'Robot',
        'skin.ghost.pumpkin': 'Pumpkin',
        'skin.pacman.pizza': 'Pizza',
        'skin.pacman.galaxy': 'Galaxy',
        'skin.pacman.gold': 'Gold',
        'skin.ghost.skull': 'Skull',
        'skin.ghost.flame': 'Flame',
        'challenge.combo': '4 ghosts, one pellet',
        'challenge.score': '5000 points in one game',
        'challenge.flawless': 'Level 3+ without dying',
        'challenge.fruits': '3 fruits in one game',

        'pause.title': 'Paused',
        'pause.text': 'Take a breather.',
        'pause.resume': 'Resume',
        'over.title': 'Game over',
        'over.text': 'You reached level {level} with {score} points.',
        'over.retry': 'Try again',
        'over.timeUp': 'Time is up. Level {level} with {score} points.',
        'message.menu': 'Menu',

        'banner.ready': 'Ready!',
        'banner.level': 'Level {n}!',
    },
};

function loadLang() {
    const saved = localStorage.getItem(LANG_KEY);
    return saved in TEXTS ? saved : DEFAULT_LANG;
}

let lang = loadLang();

export const LANGUAGES = Object.keys(TEXTS);
export const getLang = () => lang;

// Translates a key and fills in {placeholders}. A missing key shows itself, so gaps are easy to spot.
export function t(key, values = {}) {
    const text = TEXTS[lang][key] ?? key;
    return text.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
}

export function setLang(next) {
    lang = next in TEXTS ? next : DEFAULT_LANG;
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
}

// Fills every element marked in the HTML: data-i18n (its text) and data-i18n-aria (its aria-label).
export function applyTranslations() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((node) => {
        node.textContent = t(node.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
        node.setAttribute('aria-label', t(node.dataset.i18nAria));
    });
}
