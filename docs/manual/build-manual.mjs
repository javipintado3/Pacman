// Builds the instruction manual: one HTML file per language (manual-es.html, manual-en.html), designed
// like the booklet of an old game. Turn them into PDFs with docs/manual/build-pdf.mjs (headless Chrome).
// Run from the repo root:  node docs/manual/build-manual.mjs
// The texts live in the TEXTS object below; the layout and the style are shared by both languages.

import { readFileSync, writeFileSync } from 'node:fs';
import { ghostBodyPixels } from '../../js/pixel-sprites.js';

const here = (file) => new URL(file, import.meta.url);
const dataUri = (file, type) => `data:${type};base64,${readFileSync(here(file)).toString('base64')}`;

const FONTS = {
    pixel: dataUri('fonts/press-start-2p.woff2', 'font/woff2'),
    typewriter: dataUri('fonts/special-elite.woff2', 'font/woff2'),
};

// The pixel ghosts used in the "ghosts" chapter, painted with the same sprite the game uses (Bits colours).
const GHOST_COLORS = {
    chaser: '#ff0000',
    ambusher: '#ffb8ff',
    flanker: '#00ffff',
    wanderer: '#ffb852',
    rager: '#ff6a00',
    mirror: '#9d5cff',
    immune: '#39ff14',
};

function ghostSvg(color) {
    const size = 4;
    const body = ghostBodyPixels(0)
        .map(([x, y]) => `M${x * size} ${y * size}h${size}v${size}h-${size}z`)
        .join('');
    const eye = (x) =>
        `<rect x="${x * size}" y="${4 * size}" width="${2 * size}" height="${3 * size}" fill="#fff"/><rect x="${(x + 1) * size}" y="${5 * size}" width="${size}" height="${2 * size}" fill="#1a1aff"/>`;
    return `<svg class="ghost-sprite" viewBox="0 0 ${14 * size} ${14 * size}" shape-rendering="crispEdges"><path d="${body}" fill="${color}"/>${eye(3)}${eye(8)}</svg>`;
}

const TEXTS = {
    es: {
        lang: 'es',
        title: 'PAC-MAN · Manual de instrucciones',
        cover: 'docs/box/cover.svg',
        back: 'docs/box/back-cover.svg',
        shots: {
            menu: 'img/es-menu.png',
            options: 'img/es-options.png',
            game: 'img/es-game.png',
            mode: 'img/es-mode.png',
            together: 'img/es-together.png',
            skins: 'img/es-skins.png',
            stats: 'img/es-stats.png',
            hd: '../screenshots/game-hd.png',
        },
        booklet: 'MANUAL DE INSTRUCCIONES',
        subtitle: 'Edición navegador · 1-2 jugadores',
        contents: 'Contenido',
        note: 'NOTA',
        tip: 'TRUCO',
        fig: 'Fig.',
        page: 'pág.',
        cardTitle: 'Tarjeta de referencia rápida',
        chapters: [
            {
                id: 'loading',
                title: 'Cargando el juego',
                html: `
<p>No hay cinta, ni disquete, ni cartucho: abre <b>javipintado3.github.io/Pacman</b> en cualquier navegador moderno y pulsa <b>JUGAR</b>.</p>
<p>Si quieres tenerlo como una app, entra en <b>Opciones → Instalar como app</b> (en iPhone: <i>Compartir → Añadir a inicio</i>). Instalado, se abre a pantalla completa y funciona <b>sin conexión</b>.</p>
<div class="note"><b>NOTA</b> Si no oyes nada, toca la pantalla o pulsa una tecla: los navegadores no dejan sonar hasta que haces algo.</div>`,
                figure: { shot: 'menu', caption: 'El menú principal. Pulsa JUGAR para empezar.' },
            },
            {
                id: 'mission',
                title: 'Tu misión',
                html: `
<p>Eres Pac-Man, atrapado en un laberinto lleno de puntos y de cuatro (o más) fantasmas con muy mala idea.</p>
<p><b>Come todos los puntos</b> para pasar de nivel y <b>no dejes que te atrapen</b>. Cada fantasma te persigue a su manera.</p>
<p>Cuando te acorralen… <b>cómete una bola grande</b>: los fantasmas se asustan, se ponen azules y ¡te toca cazarlos a ti!</p>`,
            },
            {
                id: 'controls',
                title: 'Los mandos',
                html: `
<table>
<tr><th>Acción</th><th>Teclado</th><th>Táctil</th></tr>
<tr><td>Moverte (J1)</td><td>Flechas o <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td><td>Deslizar el dedo o flechas de pantalla</td></tr>
<tr><td>Moverte (J2, a la vez)</td><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td><td>—</td></tr>
<tr><td>Pausa</td><td><kbd>P</kbd> o <kbd>Esc</kbd></td><td>Cambiar de pestaña pausa solo</td></tr>
<tr><td>Ver los controles</td><td>Botón <kbd>?</kbd></td><td>Botón <kbd>?</kbd></td></tr>
</table>
<p>Puedes cambiar todas las teclas en <b>Opciones → Controles</b>.</p>
<div class="note"><b>TRUCO</b> Pulsa una dirección un poco antes de llegar a una esquina: Pac-Man la recuerda y gira solo en cuanto puede.</div>`,
                figure: { shot: 'options', caption: 'Opciones: skins, controles, sonido, idioma, efectos e instalación.' },
            },
            {
                id: 'screen',
                title: 'La pantalla',
                html: `
<p>Arriba ves cuatro cajas:</p>
<ul>
<li><b>Puntos</b>: lo que llevas.</li>
<li><b>Récord</b>: el mejor de ese estilo y modo.</li>
<li><b>Nivel</b>: cada nivel es más rápido.</li>
<li><b>Vidas</b>: un Pac-Man por cada vida (y <b>Tiempo</b> en Contrarreloj).</li>
</ul>
<p>Con dos jugadores, <i>Puntos</i> y <i>Récord</i> se convierten en <b>J1</b> y <b>J2</b>, con el jugador en turno resaltado.</p>`,
                figure: { shot: 'game', caption: 'Una partida en estilo Bits. Los fantasmas azules están asustados: ¡a por ellos!' },
            },
            {
                id: 'scoring',
                title: 'Puntos',
                html: `
<table>
<tr><th>Qué</th><th>Puntos</th></tr>
<tr><td>Punto pequeño</td><td>10</td></tr>
<tr><td>Bola grande</td><td>50</td></tr>
<tr><td>Fantasma (1.º, 2.º, 3.º y 4.º con la misma bola)</td><td>200 · 400 · 800 · 1600</td></tr>
<tr><td>Fruta (sale <b>dos veces por nivel</b> y dura unos segundos)</td><td>Cereza 100 · Fresa 300 · Naranja 500 · Manzana 700 · Melón 1000</td></tr>
</table>
<p>Hay modos que multiplican los puntos: <b>Una vida</b> los dobla y <b>2 a la vez</b> los multiplica por 1,5.</p>`,
            },
            {
                id: 'ghosts',
                title: 'Los fantasmas',
                html: `
<p>Empiezas con dos y se van sumando más. Cada uno tiene su personalidad:</p>
<table class="ghost-table">
<tr><th></th><th>Fantasma</th><th>Nivel</th><th>Cómo juega</th></tr>
<tr><td>{chaser}</td><td><b>Perseguidor</b></td><td>1</td><td>Va derecho a por ti.</td></tr>
<tr><td>{ambusher}</td><td><b>Emboscador</b></td><td>1</td><td>Apunta cuatro casillas por delante de ti.</td></tr>
<tr><td>{flanker}</td><td><b>Flanqueador</b></td><td>3</td><td>Te rodea usando al Perseguidor como pivote.</td></tr>
<tr><td>{wanderer}</td><td><b>Merodeador</b></td><td>4</td><td>Te persigue de lejos y se retira si te tiene cerca.</td></tr>
<tr><td>{rager}</td><td><b>Rabioso</b></td><td>6</td><td>Cada vez va más rápido según se acaban los puntos.</td></tr>
<tr><td>{mirror}</td><td><b>Espejo</b></td><td>8</td><td>Va a tu posición «reflejada»: te sale por el lado contrario.</td></tr>
<tr><td>{immune}</td><td><b>Inmune</b></td><td>10</td><td>Las bolas grandes no le asustan.</td></tr>
</table>
<p>Alternan entre <b>ir a su esquina</b> y <b>perseguirte</b>, así que tienes un respiro entre oleada y oleada. Asustados van más lentos y giran al azar.</p>`,
            },
            {
                id: 'modes',
                title: 'Los modos',
                html: `
<table>
<tr><th>Modo</th><th>Vidas</th><th>Qué cambia</th></tr>
<tr><td><b>Clásico</b></td><td>3</td><td>El de toda la vida.</td></tr>
<tr><td><b>Contrarreloj</b></td><td>3</td><td>90 segundos; ganas tiempo con cada fantasma y cada nivel.</td></tr>
<tr><td><b>Una vida</b></td><td>1</td><td>Fantasmas más rápidos y el doble de puntos.</td></tr>
<tr><td><b>Relajado</b></td><td>5</td><td>Fantasmas más lentos. No desbloquea nada.</td></tr>
</table>`,
                figure: { shot: 'mode', caption: 'La pantalla de modos. Arriba, el selector de jugadores.' },
            },
            {
                id: 'styles',
                title: 'Estilos: Bits y HD',
                html: `
<p><b>Bits</b> es el aspecto de recreativa antigua: negro, muros azules huecos y sprites de píxeles.</p>
<p><b>HD</b> es un aspecto moderno, con luces de neón, y está <b>bloqueado</b>: llega al <b>nivel 3</b> en cualquier modo (menos Relajado) y se abre.</p>
<p>Cambia de estilo cuando quieras con los botones de arriba. En plena partida te avisa antes, porque empieza una nueva.</p>`,
                figure: { shot: 'hd', caption: 'El mismo juego en estilo HD, con neón.' },
            },
            {
                id: 'players',
                title: 'Dos jugadores',
                html: `
<p>En la pantalla de modo, elige <b>Jugadores</b>:</p>
<ul>
<li><b>2 por turnos.</b> Como en las recreativas: cada uno tiene <b>sus vidas, su nivel, su tablero y su puntuación</b>. Cuando uno pierde una vida, juega el otro. Gana quien más puntos tenga al final.</li>
<li><b>2 a la vez</b> (solo teclado). Dos Pac-Man en el mismo laberinto: <b>J1 con las flechas, J2 con WASD</b>. Cada uno tiene su puntuación, pero <b>las vidas son compartidas</b>: si atrapan a cualquiera, se pierde una vida para los dos.</li>
</ul>
<p>Es más difícil (fantasmas un 10 % más rápidos) y da más (puntos x1,5). Gana quien más puntos consiga.</p>`,
                figure: { shot: 'together', caption: 'J1 (amarillo) y J2 (naranja) en el mismo laberinto.' },
            },
            {
                id: 'skins',
                title: 'Skins y desafíos',
                html: `
<p>Pac-Man (Clásico, Queso, Galleta, Sandía, Luna, Pizza, Galaxia, Oro y Moderno) y los fantasmas (Clásico, Gatito, Burbuja, Robot, Calabaza, Calavera, Llama) se eligen en <b>Opciones → Skins</b>. Casi todas empiezan bloqueadas:</p>
<ul>
<li><b>Por nivel:</b> llega al nivel indicado (la Llama pide nivel 4 en <i>Una vida</i>; el Moderno, nivel 12 en Clásico y tener todas las demás).</li>
<li><b>Por desafío:</b> <b>Pizza</b> (cómete 4 fantasmas con una sola bola), <b>Galaxia</b> (5000 puntos en una partida), <b>Oro</b> (pasa un nivel desde el 3 sin perder ninguna vida) y <b>Calavera</b> (3 frutas en una partida).</li>
</ul>`,
                figure: { shot: 'skins', caption: 'Las skins: los candados dicen lo que te falta.' },
            },
            {
                id: 'stats',
                title: 'Estadísticas y logros',
                html: `
<p>El botón <b>Estadísticas</b> del menú guarda tus números de siempre y <b>13 logros</b>:</p>
<p class="small">Primer bocado, Picoteando, Buen apetito, Sin fondo, Cazafantasmas, Exterminador, Cuatro de golpe, Frutero, Tomando velocidad, Veterano, Cinco mil, Máquina recreativa y Una hora de vicio.</p>
<p>Al conseguir uno sale un aviso en pantalla.</p>`,
                figure: { shot: 'stats', caption: 'Estadísticas y logros, guardados en tu navegador.' },
            },
            {
                id: 'tips',
                title: 'Consejos de un veterano',
                html: `
<ol>
<li><b>Guarda las bolas grandes</b> para cuando te tengan rodeado: son tu salvavidas.</li>
<li>Los <b>túneles</b> de los lados te llevan al otro extremo: úsalos para despistar a los fantasmas.</li>
<li>Antes de comerte una bola, <b>junta a los fantasmas</b>: cuantos más caces con la misma, más puntos (hasta 1600).</li>
<li>Fíjate en quién tienes detrás: el <b>Emboscador</b> te corta el paso, así que a veces conviene dar la vuelta.</li>
<li>La fruta vale mucho en los niveles altos. Si no hay peligro, ve a por ella.</li>
<li>En <b>2 a la vez</b>, no os piséis: dos Pac-Man juntos son un solo blanco para un fantasma… ¡y las vidas son de los dos!</li>
</ol>`,
            },
            {
                id: 'trouble',
                title: 'Si algo falla',
                html: `
<ul>
<li><b>No suena:</b> pulsa una tecla o toca la pantalla, y mira el volumen en Opciones (que no esté en <i>Silenciar</i>).</li>
<li><b>Veo una versión vieja:</b> recarga con <kbd>Ctrl</kbd>+<kbd>F5</kbd>. La app instalada se actualiza sola en la siguiente visita.</li>
<li><b>Quiero empezar de cero:</b> <b>Opciones → Borrar progreso</b> (hay que pulsar dos veces).</li>
<li><b>Se ve cortado en el móvil:</b> cuéntanos el modelo en github.com/javipintado3/Pacman/issues.</li>
</ul>`,
            },
        ],
        card: [
            ['Moverte', 'Flechas / WASD · deslizar'],
            ['J2 (a la vez)', 'W A S D'],
            ['Pausa', 'P o Esc'],
            ['Punto · bola grande', '10 · 50'],
            ['Fantasmas asustados', '200 · 400 · 800 · 1600'],
            ['HD se abre en', 'Nivel 3'],
        ],
        legal: 'Versión de aficionado, sin relación con los dueños de la marca. Hecho con JavaScript, Canvas y Web Audio.',
    },
    en: {
        lang: 'en',
        title: 'PAC-MAN · Instruction manual',
        cover: 'docs/box/cover.svg',
        back: 'docs/box/back-cover.svg',
        shots: {
            menu: 'img/en-menu.png',
            options: 'img/en-options.png',
            game: 'img/en-game.png',
            mode: 'img/en-mode.png',
            together: 'img/en-together.png',
            skins: 'img/en-skins.png',
            stats: 'img/en-stats.png',
            hd: '../screenshots/game-hd.png',
        },
        booklet: 'INSTRUCTION MANUAL',
        subtitle: 'Browser edition · 1-2 players',
        contents: 'Contents',
        note: 'NOTE',
        tip: 'TIP',
        fig: 'Fig.',
        page: 'p.',
        cardTitle: 'Quick reference card',
        chapters: [
            {
                id: 'loading',
                title: 'Loading the game',
                html: `
<p>No tape, no floppy disk, no cartridge: open <b>javipintado3.github.io/Pacman</b> in any modern browser and press <b>JUGAR</b> (Play).</p>
<p>To keep it as an app, go to <b>Options → Install as an app</b> (on iPhone: <i>Share → Add to Home Screen</i>). Once installed it opens full screen and <b>works offline</b>.</p>
<div class="note"><b>NOTE</b> If you hear nothing, tap the screen or press a key: browsers do not allow sound until you do something.</div>`,
                figure: { shot: 'menu', caption: 'The main menu. Press PLAY to start.' },
            },
            {
                id: 'mission',
                title: 'Your mission',
                html: `
<p>You are Pac-Man, trapped in a maze full of dots and four (or more) ghosts with bad intentions.</p>
<p><b>Eat every dot</b> to clear the level and <b>do not get caught</b>. Each ghost hunts you in its own way.</p>
<p>When they corner you… <b>eat a power pellet</b>: the ghosts get scared, turn blue and now <i>you</i> hunt <i>them</i>!</p>`,
            },
            {
                id: 'controls',
                title: 'Controls',
                html: `
<table>
<tr><th>Action</th><th>Keyboard</th><th>Touch</th></tr>
<tr><td>Move (P1)</td><td>Arrows or <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td><td>Swipe, or the on-screen arrows</td></tr>
<tr><td>Move (P2, at once)</td><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td><td>—</td></tr>
<tr><td>Pause</td><td><kbd>P</kbd> or <kbd>Esc</kbd></td><td>Switching tabs pauses by itself</td></tr>
<tr><td>Show the controls</td><td><kbd>?</kbd> button</td><td><kbd>?</kbd> button</td></tr>
</table>
<p>Every key can be changed in <b>Options → Controls</b>.</p>
<div class="note"><b>TIP</b> Press a direction a moment before a corner: Pac-Man remembers it and turns as soon as he can.</div>`,
                figure: { shot: 'options', caption: 'Options: skins, controls, sound, language, effects and install.' },
            },
            {
                id: 'screen',
                title: 'The screen',
                html: `
<p>At the top there are four boxes:</p>
<ul>
<li><b>Score</b>: what you have so far.</li>
<li><b>Best</b>: the best for that style and mode.</li>
<li><b>Level</b>: every level is faster.</li>
<li><b>Lives</b>: one Pac-Man per life (and <b>Time</b> in Time attack).</li>
</ul>
<p>With two players, <i>Score</i> and <i>Best</i> become <b>P1</b> and <b>P2</b>, with the player in turn highlighted.</p>`,
                figure: { shot: 'game', caption: 'A game in the Bits style. The blue ghosts are scared: go get them!' },
            },
            {
                id: 'scoring',
                title: 'Scoring',
                html: `
<table>
<tr><th>What</th><th>Points</th></tr>
<tr><td>Small dot</td><td>10</td></tr>
<tr><td>Power pellet</td><td>50</td></tr>
<tr><td>Ghost (1st, 2nd, 3rd and 4th with the same pellet)</td><td>200 · 400 · 800 · 1600</td></tr>
<tr><td>Fruit (shows up <b>twice per level</b> for a few seconds)</td><td>Cherry 100 · Strawberry 300 · Orange 500 · Apple 700 · Melon 1000</td></tr>
</table>
<p>Some modes multiply the points: <b>One life</b> doubles them and <b>2 at once</b> makes them x1.5.</p>`,
            },
            {
                id: 'ghosts',
                title: 'The ghosts',
                html: `
<p>You start with two and more join in. Each has its own personality:</p>
<table class="ghost-table">
<tr><th></th><th>Ghost</th><th>Level</th><th>How it plays</th></tr>
<tr><td>{chaser}</td><td><b>Chaser</b></td><td>1</td><td>Goes straight for you.</td></tr>
<tr><td>{ambusher}</td><td><b>Ambusher</b></td><td>1</td><td>Aims four tiles ahead of you.</td></tr>
<tr><td>{flanker}</td><td><b>Flanker</b></td><td>3</td><td>Surrounds you, using the Chaser as a pivot.</td></tr>
<tr><td>{wanderer}</td><td><b>Wanderer</b></td><td>4</td><td>Chases you from far away and backs off when you are close.</td></tr>
<tr><td>{rager}</td><td><b>Rager</b></td><td>6</td><td>Gets faster and faster as the dots run out.</td></tr>
<tr><td>{mirror}</td><td><b>Mirror</b></td><td>8</td><td>Goes to your “mirrored” position: it comes at you from the opposite side.</td></tr>
<tr><td>{immune}</td><td><b>Immune</b></td><td>10</td><td>Power pellets do not scare it.</td></tr>
</table>
<p>They switch between <b>going to their corner</b> and <b>chasing you</b>, so you get some breathing room between waves. When scared they are slower and turn at random.</p>`,
            },
            {
                id: 'modes',
                title: 'Modes',
                html: `
<table>
<tr><th>Mode</th><th>Lives</th><th>What changes</th></tr>
<tr><td><b>Classic</b></td><td>3</td><td>The good old one.</td></tr>
<tr><td><b>Time attack</b></td><td>3</td><td>90 seconds; you gain time for every ghost and every level.</td></tr>
<tr><td><b>One life</b></td><td>1</td><td>Faster ghosts and double points.</td></tr>
<tr><td><b>Relaxed</b></td><td>5</td><td>Slower ghosts. Unlocks nothing.</td></tr>
</table>`,
                figure: { shot: 'mode', caption: 'The mode screen. The players selector is at the top.' },
            },
            {
                id: 'styles',
                title: 'Styles: Bits and HD',
                html: `
<p><b>Bits</b> is the old arcade look: black, hollow blue walls and pixel sprites.</p>
<p><b>HD</b> is a modern look with neon lights and it is <b>locked</b>: reach <b>level 3</b> in any mode (except Relaxed) to open it.</p>
<p>Switch style any time with the buttons at the top. During a game it asks first, because it starts a new one.</p>`,
                figure: { shot: 'hd', caption: 'The same game in the HD style, with neon.' },
            },
            {
                id: 'players',
                title: 'Two players',
                html: `
<p>On the mode screen, choose <b>Players</b>:</p>
<ul>
<li><b>2 in turns.</b> Like the arcades: each has <b>their own lives, level, board and score</b>. When one loses a life, the other plays. Whoever has more points at the end wins.</li>
<li><b>2 at once</b> (keyboard only). Two Pac-Men in the same maze: <b>P1 with the arrows, P2 with WASD</b>. Each has their own score but <b>lives are shared</b>: if either one is caught, both lose a life.</li>
</ul>
<p>It is harder (ghosts 10 % faster) and pays more (points x1.5). Most points wins.</p>`,
                figure: { shot: 'together', caption: 'P1 (yellow) and P2 (orange) in the same maze.' },
            },
            {
                id: 'skins',
                title: 'Skins and challenges',
                html: `
<p>Pac-Man (Classic, Cheese, Cookie, Watermelon, Moon, Pizza, Galaxy, Gold and Modern) and the ghosts (Classic, Kitten, Bubble, Robot, Pumpkin, Skull, Flame) are picked in <b>Options → Skins</b>. Most start locked:</p>
<ul>
<li><b>By level:</b> reach the level shown (Flame needs level 4 in <i>One life</i>; Modern needs level 12 in Classic and every other skin).</li>
<li><b>By challenge:</b> <b>Pizza</b> (eat 4 ghosts with one pellet), <b>Galaxy</b> (5000 points in a game), <b>Gold</b> (clear a level, from level 3, without losing a life) and <b>Skull</b> (3 fruits in a game).</li>
</ul>`,
                figure: { shot: 'skins', caption: 'The skins: the padlocks tell you what is missing.' },
            },
            {
                id: 'stats',
                title: 'Stats and achievements',
                html: `
<p>The <b>Stats</b> button in the menu keeps your lifetime numbers and <b>13 achievements</b>:</p>
<p class="small">First bite, Nibbling, Good appetite, Bottomless, Ghostbuster, Exterminator, Four at once, Fruit lover, Picking up speed, Veteran, Five thousand, Arcade machine and An hour of fun.</p>
<p>A message pops up when you earn one.</p>`,
                figure: { shot: 'stats', caption: 'Stats and achievements, saved in your browser.' },
            },
            {
                id: 'tips',
                title: 'Tips from a veteran',
                html: `
<ol>
<li><b>Save your power pellets</b> for when you are surrounded: they are your lifesaver.</li>
<li>The <b>tunnels</b> on the sides take you to the other end: use them to shake off the ghosts.</li>
<li>Before eating a pellet, <b>gather the ghosts</b>: the more you catch with the same one, the more points (up to 1600).</li>
<li>Know who is behind you: the <b>Ambusher</b> cuts you off, so sometimes it is better to turn around.</li>
<li>Fruit is worth a lot on high levels. If it is safe, go for it.</li>
<li>In <b>2 at once</b>, do not stick together: two Pac-Men side by side are one target for a ghost… and the lives are shared!</li>
</ol>`,
            },
            {
                id: 'trouble',
                title: 'If something goes wrong',
                html: `
<ul>
<li><b>No sound:</b> press a key or tap the screen, and check the volume in Options (that it is not on <i>Mute</i>).</li>
<li><b>I see an old version:</b> reload with <kbd>Ctrl</kbd>+<kbd>F5</kbd>. The installed app updates itself on the next visit.</li>
<li><b>I want to start from scratch:</b> <b>Options → Erase progress</b> (press twice).</li>
<li><b>It looks cut off on my phone:</b> tell us the model at github.com/javipintado3/Pacman/issues.</li>
</ul>`,
            },
        ],
        card: [
            ['Move', 'Arrows / WASD · swipe'],
            ['P2 (at once)', 'W A S D'],
            ['Pause', 'P or Esc'],
            ['Dot · power pellet', '10 · 50'],
            ['Scared ghosts', '200 · 400 · 800 · 1600'],
            ['HD unlocks at', 'Level 3'],
        ],
        legal: 'Unofficial fan-made version, not related to the owners of the brand. Made with JavaScript, Canvas and Web Audio.',
    },
};

const CSS = `
@font-face { font-family: 'Press Start 2P'; src: url(${FONTS.pixel}) format('woff2'); }
@font-face { font-family: 'Special Elite'; src: url(${FONTS.typewriter}) format('woff2'); }

@page { size: 150mm 200mm; margin: 16mm 14mm 18mm 14mm; background: #f3e8cb;
    @bottom-center { content: '- ' counter(page) ' -'; font-family: 'Special Elite', monospace; font-size: 9pt; color: #6b5a3c; } }
@page cover { margin: 0; background: #05051a; @bottom-center { content: none; } }
@page title { @bottom-center { content: none; } }

* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; background: #f3e8cb; color: #2b2217; font-family: 'Special Elite', 'Courier New', monospace; font-size: 9.6pt; line-height: 1.5; }

.cover-page { page: cover; width: 150mm; height: 200mm; break-after: page; background: #05051a; display: flex; align-items: center; justify-content: center; }
.cover-page img { width: 150mm; height: 200mm; display: block; }

.title-page { page: title; position: relative; height: 160mm; break-after: page; text-align: center; padding-top: 14mm; }
.title-page .logo { font-family: 'Press Start 2P', monospace; font-size: 30pt; color: #e8341c; text-shadow: 3px 3px 0 #2121ff; letter-spacing: 1px; margin: 0 0 8mm; }
.title-page .booklet { font-family: 'Press Start 2P', monospace; font-size: 10pt; color: #2121ff; margin: 0 0 4mm; }
.title-page .subtitle { font-size: 11pt; margin: 0 0 8mm; }
.title-page .rule { height: 3mm; border-top: 1.2mm solid #2b2217; border-bottom: 0.4mm solid #2b2217; margin: 0 8mm 7mm; }
.title-page img { width: 42mm; border: 1.2mm solid #2b2217; box-shadow: 2mm 2mm 0 #e8341c; }
.title-page .legal { position: absolute; left: 0; right: 0; bottom: 0; font-size: 7.5pt; color: #6b5a3c; padding: 0 6mm; }

h1.contents-title, h2 { font-family: 'Press Start 2P', monospace; font-weight: normal; color: #e8341c; }
h1.contents-title { font-size: 14pt; margin: 0 0 3mm; text-shadow: 2px 2px 0 #2121ff; }
.toc { list-style: none; margin: 0; padding: 0; counter-reset: toc; }
.toc li { counter-increment: toc; display: flex; align-items: baseline; gap: 2mm; padding: 0.3mm 0; font-size: 9.6pt; }
.toc li::before { content: counter(toc, decimal-leading-zero); font-family: 'Press Start 2P', monospace; font-size: 8pt; color: #2121ff; width: 9mm; }
.toc li a { color: inherit; text-decoration: none; }
.toc li .dots { flex: 1; border-bottom: 0.5mm dotted #6b5a3c; transform: translateY(-1mm); }
.toc li a.pageno::after { content: target-counter(attr(href), page); }
.contents-page { break-after: page; }

.card { margin-top: 3mm; border: 0.8mm solid #2b2217; padding: 3mm 4mm; background: #fbf4df; }
.card h3 { font-family: 'Press Start 2P', monospace; font-weight: normal; font-size: 8pt; color: #2121ff; margin: 0 0 3mm; }
.card table { margin: 0; font-size: 8.2pt; }
.card td { padding: 0.9mm 2mm; }

section.chapter { break-before: page; }
h2 { font-size: 12pt; line-height: 1.5; margin: 0 0 6mm; padding-bottom: 3mm; border-bottom: 1.2mm double #2b2217; }
h2 .num { color: #2121ff; margin-right: 3mm; }
p { margin: 0 0 3.4mm; }
p.small { font-size: 8.6pt; }
ul, ol { margin: 0 0 3.4mm; padding-left: 5.5mm; }
li { margin-bottom: 1.6mm; }
ul li::marker { content: '▸ '; color: #e8341c; }
ol li::marker { font-family: 'Press Start 2P', monospace; font-size: 7pt; color: #2121ff; }
b { color: #1b1308; }
kbd { font-family: 'Special Elite', monospace; border: 0.4mm solid #2b2217; border-radius: 1mm; padding: 0 1.2mm; margin: 0 0.4mm; background: #fbf4df; box-shadow: 0 0.5mm 0 #2b2217; font-size: 8.6pt; }

table { width: 100%; border-collapse: collapse; margin: 0 0 4mm; font-size: 8.8pt; }
th { font-family: 'Press Start 2P', monospace; font-weight: normal; font-size: 6.4pt; text-align: left; background: #2b2217; color: #f3e8cb; padding: 1.8mm 2mm; }
td { padding: 1.6mm 2mm; border-bottom: 0.3mm dashed #6b5a3c; vertical-align: top; }
.ghost-table td:first-child { width: 11mm; padding: 1mm 1mm 1mm 2mm; }
.ghost-sprite { width: 8mm; height: 8mm; display: block; }

.note { border: 0.5mm solid #2b2217; background: #fbf4df; padding: 2.4mm 3mm; margin: 4mm 0; box-shadow: 1.2mm 1.2mm 0 #2b2217; font-size: 9pt; }
.note b:first-child { font-family: 'Press Start 2P', monospace; font-weight: normal; font-size: 6.6pt; color: #fff; background: #e8341c; padding: 0.8mm 1.6mm; margin-right: 2mm; }

figure { margin: 5mm auto 0; text-align: center; break-inside: avoid; }
.side { display: flex; gap: 6mm; align-items: flex-start; }
.side .text { flex: 1; min-width: 0; }
.side figure { margin: 0; width: 50mm; flex: none; }
.side figure img { width: 50mm; max-height: none; }
figure img { display: block; margin: 0 auto; max-height: 44mm; width: auto; border: 1mm solid #2b2217; box-shadow: 1.6mm 1.6mm 0 #2121ff; }
figcaption { margin-top: 3.2mm; font-size: 8.2pt; color: #4b3f2a; font-style: italic; }
figcaption b { font-style: normal; color: #e8341c; }
`;

// Chapters with a wide table keep the picture below the text; the rest put it beside the text.
const BELOW = new Set(['controls', 'modes']);

function build(text) {
    const ghostIcons = Object.fromEntries(Object.entries(GHOST_COLORS).map(([id, color]) => [id, ghostSvg(color)]));
    const fillGhosts = (html) => html.replace(/\{(\w+)\}/g, (match, id) => ghostIcons[id] ?? match);

    const toc = text.chapters
        .map((chapter) => `<li><a href="#${chapter.id}">${chapter.title}</a><span class="dots"></span><a class="pageno" href="#${chapter.id}"></a></li>`)
        .join('\n');

    const card = text.card.map(([what, value]) => `<tr><td>${what}</td><td><b>${value}</b></td></tr>`).join('');

    let figureNumber = 0;
    const chapters = text.chapters
        .map((chapter, index) => {
            let figure = '';
            if (chapter.figure) {
                figureNumber += 1;
                figure = `<figure><img src="${text.shots[chapter.figure.shot]}" alt="${chapter.figure.caption}"><figcaption><b>${text.fig} ${figureNumber}</b> · ${chapter.figure.caption}</figcaption></figure>`;
            }
            const head = `<h2><span class="num">${String(index + 1).padStart(2, '0')}</span>${chapter.title}</h2>`;
            const body = fillGhosts(chapter.html);
            const inner = chapter.figure && !BELOW.has(chapter.id) ? `<div class="side"><div class="text">${body}</div>${figure}</div>` : `${body}${figure}`;
            return `<section class="chapter" id="${chapter.id}">${head}${inner}</section>`;
        })
        .join('\n');

    return `<!doctype html>
<html lang="${text.lang}"><head><meta charset="utf-8"><title>${text.title}</title><style>${CSS}</style></head>
<body>
<div class="cover-page"><img src="../../${text.cover}" alt=""></div>
<div class="title-page">
  <p class="booklet">${text.booklet}</p>
  <h1 class="logo">PAC-MAN</h1>
  <p class="subtitle">${text.subtitle}</p>
  <div class="rule"></div>
  <img src="${text.shots.menu}" alt="">
  <p class="legal">${text.legal}</p>
</div>
<div class="contents-page">
  <h1 class="contents-title">${text.contents}</h1>
  <ul class="toc">${toc}</ul>
  <div class="card"><h3>${text.cardTitle}</h3><table>${card}</table></div>
</div>
${chapters}
<div class="cover-page" style="break-before: page"><img src="../../${text.back}" alt=""></div>
</body></html>`;
}

for (const [code, text] of Object.entries(TEXTS)) {
    writeFileSync(here(`manual-${code}.html`), build(text));
}
console.log('Wrote manual-es.html and manual-en.html');
