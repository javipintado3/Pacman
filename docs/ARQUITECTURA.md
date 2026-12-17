# Arquitectura del juego (v2)

Este documento explica cómo está construido el juego, para saber dónde tocar al añadir cosas nuevas (menús, modos de juego, skins, niveles...).

## Archivos

```
Pacman/
├── index.html        Esqueleto de la página (cabecera, marcador, tablero, menú, flechas táctiles)
├── style.css         Aspecto: colores (claro/oscuro), tarjetas, botones, menú
├── js/
│   ├── config.js     Datos y reglas: mapa, velocidades, puntos, fantasmas, niveles
│   ├── game.js       Cerebro: movimiento, IA de fantasmas, puntos, vidas, niveles
│   ├── render.js     Pintor: dibuja todo en el canvas, incluidas las skins
│   ├── ui.js         La página alrededor: marcador, pantallas del menú, opciones, skins, controles táctiles
│   ├── menu-scene.js Animación del menú en píxeles: Pac-Man come puntos, la bola de poder y persigue a los fantasmas
│   ├── pixel-sprites.js Sprites de píxeles (Pac-Man y fantasmas) para el menú y el estilo Bits
│   ├── unlocks.js    Qué está desbloqueado (el nivel más alto alcanzado)
│   ├── i18n.js       Textos en español e inglés (t('clave'))
│   └── records.js    Récords por estilo y modo, y última partida
├── assets/           iconos (el sonido se genera en js/sound.js, sin ficheros de audio)
├── manifest.webmanifest  Datos para instalar el juego como app (PWA)
├── sw.js             Service worker: guarda el juego para abrirlo sin conexión
└── docs/screenshots/ Capturas del README
```

Regla de oro: `config.js` guarda **datos**, `game.js` las **reglas**, `render.js` **dibuja** y `ui.js` maneja el **HTML**. Quien dibuja no decide nada, y quien decide no toca el HTML directamente.

## Cómo se conectan

```
index.html ──carga──> game.js ──usa──> config.js (datos)
                         │──usa──> render.js (dibujar en el canvas)
                         └──usa──> ui.js (marcador, menú, avisos)
                                      └─usa─> render.js (vistas previas de skins)
```

## La pantalla (index.html)

1. **Cabecera:** título, botón Tema, botón Sonido.
2. **Marcador:** Puntos, Récord, Nivel, Vidas.
3. **Tablero:** el `<canvas>` y encima el **menú (overlay)**.
4. **Flechas táctiles**, que solo aparecen en móvil.

## El menú

El overlay es una tarjeta con varias **pantallas** (`<section data-screen="...">`); solo una se ve a la vez. `ui.showScreen(nombre)` cambia de una a otra y Escape o "Atrás" vuelven a la anterior.

```
menu ─ Jugar ──> style ──> mode ──> ¡partida!
  │                          (Estilo)   (Modo)
  └─ Opciones ──> options ──> skins
pause / over  (pantalla "message": Seguir o Reintentar, y Menú)
```

- **Aspecto y animación:** el menú principal ocupa todo el tablero con aspecto arcade de bits antiguos (negro, fuente Press Start 2P, colores clásicos). Su escena se dibuja en un `<canvas>` diminuto escalado sin suavizado, con sprites construidos píxel a píxel (`menu-scene.js`). Todo es función del tiempo, así que se puede pintar cualquier fotograma con `pacmanUi.scene.render(segundos)`. Solo corre mientras se ve el menú y se congela con efectos reducidos.
- **Estilos y modos** se definen en `config.js` (`STYLES`, `MODES`). Los que tienen `available: false` salen como "Próximamente". Para activar uno basta con ponerlo a `true` y programar su regla.
- **Opciones:** sonido (volumen y silencio), idioma, tema (sistema, claro, oscuro), efectos (completos o reducidos) y pantalla completa. Se guardan al momento.
- **Textos:** todo lo que se lee está en `i18n.js`. El HTML usa `data-i18n="clave"` y el JS usa `t('clave', { valores })`.
- **"Menú" a mitad de partida** abandona la partida (`game.toMenu()`).

## Estilos: Bits y HD

La página entera toma el aspecto del estilo elegido con `document.documentElement.dataset.style` (`bits` o `hd`); `ui.setStyle(estilo)` lo cambia y avisa al juego.

- **Bits** (por defecto): paleta arcade en variables CSS (`:root[data-style="bits"]`), fuente Press Start 2P, esquinas cuadradas. En `render.js`, `setRenderStyle("bits")` dibuja el laberinto hueco, puntos cuadrados y sprites de píxeles (`pixel-sprites.js`).
- **HD:** el aspecto pastel con tema claro/oscuro y skins. Está **bloqueado** hasta llegar al nivel 3 (`unlockLevel` en `STYLES`, `config.js`). `game.startLevel` llama a `recordLevel(nivel)` y, si algo se desbloquea, `ui.toast(...)` lo avisa.
- Las **skins existen en los dos estilos**: `paintPacmanSkin` y `paintGhostSkin` (`render.js`) dibujan la skin en el estilo activo, en la partida y en las vistas previas. En HD son formas vectoriales (`PACMAN_SKINS`, `GHOST_SKINS`); en Bits son píxeles (`pixel-sprites.js`). El tema claro/oscuro solo existe en HD.
- El menú principal es **siempre** arcade, sea cual sea el estilo elegido.

## Mapas

`mazes.js` guarda el dibujo de cada mapa (mitad izquierda; la derecha se espeja). `config.js` lo convierte con `buildMaze` en un objeto con filas, tamaño, inicio, casa de fantasmas, salida, fruta, túneles y esquinas, y `mazeFor(estilo, modo, nivel)` elige el mapa. El juego guarda `game.maze` y ajusta el lienzo al tamaño de cada mapa.

## Desbloqueos

`unlocks.js` guarda el nivel más alto alcanzado (en total y por modo) y decide qué está abierto. Las reglas están en `config.js`: `unlockLevel` en cada estilo y `SKIN_UNLOCKS` para las skins (`level`, `mode` opcional y `needsAll`). `recordLevel(nivel, modo)` devuelve lo que se acaba de desbloquear para avisar con `ui.toast`. Las skins también pueden abrirse con un **desafío** (`challenge` en `SKIN_UNLOCKS`, datos en `CHALLENGES`): el juego llama a `completeChallenge(id)` y `unlocks.js` lo guarda en `done`. Los modos con `countsForUnlocks: false` (Relajado) no desbloquean nada.

## Modos y fantasmas

- **Modos** (`MODES` en `config.js`): vidas, escala de velocidad de los fantasmas, escala de puntos y, solo en Contrarreloj, un `timer`. `game.mode` devuelve el modo de la partida y `game.timeLeftMs` el reloj (`null` si no hay). Al acabarse el tiempo, `timeUp()` termina la partida.
- **Fantasmas por nivel:** `GHOST_TYPES` lista los tipos con el nivel en que entran y `ghostSetup(nivel)` devuelve los de ese nivel con su salida y su turno para salir de la casa. La IA de cada uno está en `ghostTarget` (`game.js`); el Rabioso acelera en `ghostSpeed` y el Inmune se salta el susto en `frightenGhosts`.
- Sus colores son las variables CSS `--ghost-<tipo>`.

## El juego (js/game.js)

Una clase `Game` con un **estado** (`status`):

```
idle ─(Jugar)→ ready ─(1,9 s)→ playing ─(te atrapan)→ dying ─┬→ ready (te quedan vidas)
                                  │                           └→ over  (0 vidas)
                                  └─(todos los puntos)→ clear ─(2,3 s)→ ready (nivel siguiente)
```

Además hay un indicador aparte, `paused`.

Bucle principal: `requestAnimationFrame` → `game.update(segundos)` → `game.draw()`.
Dentro de `playing`, cada fotograma hace esto, en orden:

1. Actualiza los **modos de los fantasmas** (esquina, persecución, asustados).
2. Suelta fantasmas de la casa.
3. Mueve a Pac-Man.
4. Mueve a los fantasmas.
5. Comprueba **colisiones**.
6. Gestiona la **fruta**.

Movimiento: todo va **por cuadrícula** y solo se decide la dirección cuando la entidad está justo sobre una casilla. Así no se atraviesan paredes.

## Qué hay en cada archivo de js/

- **config.js:** `TILE` (tamaño de casilla), `MAZE` (mapa, se escribe la mitad izquierda y se espeja), posiciones de salida, `DIRS`, vidas, puntos, fruta, `MODE_SCHEDULE` (turnos esquina/persecución), `GHOST_SETUP` (fantasmas: salida, esquina, cuándo salen) y `levelSettings(nivel)` (velocidades y duración del susto por nivel).
- **game.js:** `Game` (estados, actualización, dibujado), `moveEntity` (movimiento por cuadrícula), IA de fantasmas (`chooseGhostDirection`, `ghostTarget`), puntos y récord, vidas, fin de nivel, sonidos y teclado.
- **render.js:** `readTheme` (lee los colores del CSS), `drawMaze`, `drawDots`, `PACMAN_SKINS` y `GHOST_SKINS` con `paintPacman` y `paintGhost`, `drawFruit`, partículas, textos flotantes y banners.
- **sound.js:** sonidos estilo arcade creados con Web Audio: waka-waka al comer, power pellet, fantasma, fruta, melodías de inicio y victoria, muerte y una sirena de fondo que cambia con los fantasmas asustados.
- **ui.js:** el objeto `ui` (marcador, overlay, tema, sonido, controles táctiles) y el selector de skins con sus vistas previas.

## Lo que se guarda en el navegador (localStorage)

| Clave | Qué guarda |
|---|---|
| `pacman-best-scores` | Récord por estilo y modo (`pacman-best-score`, el antiguo, se migra a HD · Clásico) |
| `pacman-last-run` | Último estilo y modo jugados |
| `pacman-skins` | Skin elegida de Pac-Man y de fantasmas |
| `pacman-options` | Volumen, silencio y efectos |
| `pacman-lang` | Idioma |
| `pacman-unlocks` | Nivel más alto alcanzado (desbloquea estilos) |
| `pacman-theme` | Tema claro u oscuro (si no existe, el del sistema) |

## Dónde tocar según lo que se quiera añadir

- **Nuevo menú o pantalla** (menú principal, modos de juego, ajustes): estructura en `index.html`, estilo en `style.css` y la lógica de mostrar y ocultar en `ui.js`. Hoy solo existe `showOverlay`/`hideOverlay`, así que habría que añadir algo tipo `ui.showScreen('nombre')`.
- **Modos de juego** (clásico, HD, bits, contrarreloj...): su definición iría en `config.js` y se aplicaría en `game.js` al empezar la partida.
- **Aspecto de un modo** (HD o retro): `render.js` y las variables CSS de `style.css`.
- **Skins nuevas:** diccionarios `PACMAN_SKINS` y `GHOST_SKINS` en `render.js`. Aparecen solas en el menú.
- **Niveles, fantasmas y dificultad:** `levelSettings` y `GHOST_SETUP` en `config.js`, y la IA en `ghostTarget` de `game.js`.
- **Mapa:** `config.js`.

## Qué debería definir un documento de cambios

1. Las **pantallas** y cómo se pasa de una a otra, con el texto de cada botón.
2. Qué **cambia exactamente en cada modo**: reglas, vidas, velocidad, aspecto.
3. Qué se **bloquea y cómo se desbloquea**, y dónde se guarda.
4. Los textos en español de cada pantalla.
5. Qué pasa con las skins, el récord y el tema al cambiar de modo.
