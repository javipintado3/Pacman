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
│   ├── menu-scene-hd.js Animación del menú para el estilo HD (con la skin elegida)
│   ├── mazes.js      El dibujo de cada mapa
│   ├── controls.js   Teclas de cada acción y cómo cambiarlas
│   ├── sound.js      Sonidos estilo arcade creados con Web Audio (sin ficheros de audio)
│   ├── stats.js      Estadísticas de siempre y logros
│   ├── pixel-sprites.js Sprites de píxeles (Pac-Man y fantasmas) para el menú y el estilo Bits
│   ├── unlocks.js    Qué está desbloqueado (el nivel más alto alcanzado)
│   ├── i18n.js       Textos en español e inglés (t('clave'))
│   └── records.js    Récords por estilo y modo, y última partida
├── assets/           Iconos: favicon (SVG transparente) e iconos de la app (PNG 192 y 512, y para iOS)
├── manifest.webmanifest  Datos para instalar el juego como app (PWA)
├── sw.js             Service worker: guarda el juego para abrirlo sin conexión
├── docs/screenshots/ Capturas del README
├── docs/box/         Carátula y contraportada (SVG) y el script que las dibuja
└── docs/manual/      Manual de instrucciones: generador, PDFs (es/en), capturas y fuentes
```

Regla de oro: `config.js` guarda **datos**, `game.js` las **reglas**, `render.js` **dibuja** y `ui.js` maneja el **HTML**. Quien dibuja no decide nada, y quien decide no toca el HTML directamente.

## Cómo se conectan

```
index.html ──carga──> game.js ──usa──> config.js (datos)
                         │──usa──> render.js (dibujar en el canvas)
                         │──usa──> sound.js (efectos y sirena de fondo)
                         └──usa──> ui.js (marcador, menú, avisos)
                                      └─usa─> render.js (vistas previas de skins)
```

## La pantalla (index.html)

1. **Cabecera:** título y el interruptor de estilo (Bits / HD). El tema y el sonido están en Opciones.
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
- **Opciones:** sonido (volumen y silencio), idioma, tema (sistema, claro, oscuro), efectos (completos o reducidos), pantalla completa e **instalar como app** (la fila solo sale si el navegador lo permite y aún no está instalada; en iPhone explica cómo hacerlo a mano; está en `bindInstall` de `ui.js`). Se guardan al momento.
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
- **game.js:** `Game` (estados, actualización, dibujado), `moveEntity` (movimiento por cuadrícula), IA de fantasmas (`chooseGhostDirection`, `ghostTarget`), puntos y récord, vidas, fin de nivel, llamadas al sonido y teclado.
- **render.js:** `readTheme` (lee los colores del CSS), `drawMaze`, `drawDots`, `PACMAN_SKINS` y `GHOST_SKINS` con `paintPacman` y `paintGhost`, `drawFruit`, partículas, textos flotantes y banners.
- **stats.js:** contadores de estadísticas (`recordStat`, `getStat`) y lista de logros (`ACHIEVEMENTS`).
- **sound.js:** sonidos estilo arcade creados con Web Audio: waka-waka al comer, power pellet, fantasma, fruta, melodías de inicio y victoria, muerte y una sirena de fondo que cambia con los fantasmas asustados.
- **ui.js:** el objeto `ui` (marcador, overlay, tema, sonido, controles táctiles) y el selector de skins con sus vistas previas.

## Dos jugadores (por turnos)

En la pantalla de modo, el selector **Jugadores** (1 o 2) se guarda en `ui.options.players` y la partida arranca con `run.players` (también lo recuerda el botón de "última partida", `records.js`). Funciona con los cuatro modos.

- **Cómo se juega:** como en las recreativas, se turnan en la misma pantalla. Cada jugador tiene **sus vidas, su nivel, su tablero (puntos que quedan) y su puntuación**; cada vez que uno pierde una vida pasa el turno al otro. Si uno se queda sin vidas (o sin tiempo en Contrarreloj), el otro sigue solo hasta que acabe. Al final sale quién gana.
- **En el código (`game.js`):** `this.score`, `this.lives`, `this.level`... siempre son los del jugador en turno (`this.current`, 0 o 1). El que espera está guardado en `this.profiles`. `switchPlayer()` guarda al actual con `snapshot()`, carga al otro y arranca con "Jugador N". `afterDeath()` y `timeUp()` deciden si toca cambiar o si se acabó (`otherPlayerHasLives()`).
- **Marcador:** en 2 jugadores las casillas Puntos y Récord pasan a ser **J1** y **J2** y la del jugador en turno se resalta (`ui.setVersus`, `game.showScores`). Con `ui.setVersus(null)` vuelve a lo normal.
- Si se añade algo nuevo que sea **por jugador** (un contador de la partida, un bonus...), hay que meterlo en `snapshot()` y en `freshProfile()`.
- Por turnos funciona igual con teclado y con móvil, sin repartir teclas.

### Dos a la vez

El selector tiene una tercera opción, **2 a la vez** (`run.players === 'together'`; las otras son `1` y `'turns'`). Es **solo para teclado**: en móviles y tablets (`pointer: coarse`) el botón se oculta.

- **Reglas:** dos Pac-Man en el mismo tablero. Los puntos y los fantasmas son de quien se los come y cada uno tiene su puntuación (`togetherScores`); las **vidas son compartidas** (si atrapan a cualquiera, se pierde una y la ronda se reinicia para los dos). Para compensar tener dos jugadores es más difícil y da más: **fantasmas un 10 % más rápidos** y **puntos x1,5** (`TOGETHER_GHOST_SPEED` y `TOGETHER_SCORE_SCALE` en `game.js`). Gana quien termine con más puntos; no cuenta para los récords de un jugador.
- **Teclas:** el jugador 1 usa la primera tecla de cada acción (flechas) y el jugador 2 la segunda (W A S D), también si se cambian en Controles (`slotFor` en `controls.js`). Al empezar sale un aviso con las teclas.
- **En el código:** `game.pacmen` es la lista de Pac-Man (uno en las otras modalidades) y `game.pacman` el primero. `steer(dirección, jugador)` mueve al que toca, `addScore(puntos, jugador)` apunta los puntos, los fantasmas persiguen al Pac-Man más cercano (`nearestPacman`) y `drawPlayerTag` (`render.js`) pone J1 y J2 encima. El jugador 2 usa otra skin (queso o clásica) para distinguirlo y empieza mirando al lado contrario.

## Estadísticas y logros (js/stats.js)

- Pantalla **Estadísticas** (botón en el menú principal): partidas, tiempo jugado, puntos y fantasmas comidos, frutas, vidas perdidas, mejor nivel, mejor puntuación y mejor combo, y la lista de **logros** con barra de progreso.
- `recordStat(nombre, cantidad)` suma al contador (o guarda el mejor valor si es de tipo `max`) y devuelve los logros que acaba de conseguir. En `game.js`, `game.count(nombre, cantidad)` lo llama y enseña el aviso "¡Logro: ...!".
- Los contadores viven en memoria y se guardan 2 segundos después del último cambio y al salir de la página, así que comer un punto no escribe en localStorage cada vez.
- **Añadir un contador:** ponerlo en `STAT_KINDS` (`sum` o `max`), llamarlo con `this.count(...)` donde ocurra y añadir su texto `stat.<nombre>` y su fila en `STAT_ORDER` de `ui.js`.
- **Añadir un logro:** una línea en `ACHIEVEMENTS` (`id`, contador y objetivo) y sus textos `ach.<id>.name` y `ach.<id>.text` (con `{n}` para el objetivo) en `i18n.js`.
- Borrar progreso también borra las estadísticas (`pacman-stats`).

## Sonido (js/sound.js)

No hay ficheros de audio: los sonidos se **fabrican en el momento** con la Web Audio API (osciladores con forma de onda cuadrada o triangular, como las recreativas antiguas).

- `playSound(nombre)` toca un efecto suelto. Los nombres son `waka` (comer punto, alterna dos tonos), `pellet`, `ghost`, `fruit`, `start` (melodía antes de jugar), `death`, `victory` y `blip` (pitido al mover el volumen).
- `setAmbience(tipo, tensión)` controla la **sirena de fondo**, un único oscilador que ondula: `siren` (sube de tono al vaciarse el mapa), `scared` (fantasmas asustados), `eyes` (algún fantasma vuelve a casa) o `null` (silencio). `game.updateAmbience()` lo llama en cada fotograma, y calla en pausa y fuera de partida.
- Volumen y silencio salen de `ui.options`. El navegador solo deja sonar tras un gesto del usuario, por eso el contexto de audio se crea al primer sonido.
- Para **cambiar cómo suena algo**: sus notas y volúmenes están en el objeto `EFFECTS` y en `AMBIENCES`. Para una melodía nueva, `melody([[frecuencia, segundos], ...])`.

## App instalable y sin conexión (PWA)

- `manifest.webmanifest`: nombre, colores e iconos para instalar el juego como app (Android: menú ⋮ → Instalar app; iPhone: Compartir → Añadir a pantalla de inicio).
- `sw.js` (service worker): guarda en el dispositivo todos los ficheros del juego y las fuentes de Google, y los sirve desde ahí aunque no haya conexión. Al mismo tiempo los refresca en segundo plano, así que una versión nueva llega **en la siguiente visita**.
- **Al añadir o renombrar un fichero** (un .js nuevo, una imagen...), hay que ponerlo en la lista `SHELL` de `sw.js` y subir `CACHE_VERSION`; si no, no funcionará sin conexión.
- Los iconos de la app son PNG con fondo negro (para que se vean bien en cualquier pantalla de inicio). El favicon de la pestaña es un SVG **transparente**; su dirección lleva `?v=2` porque los navegadores guardan los iconos de pestaña con mucha insistencia: si se cambia el dibujo, subir ese número.

## Carátula y manual (README)

- La **carátula** y la **contraportada** son `docs/box/cover.svg` y `docs/box/back-cover.svg`, dibujadas por `docs/box/make-box-art.mjs` (`node docs/box/make-box-art.mjs` desde la raíz). Usa una fuente de píxeles hecha con cuadrados y los mismos sprites del juego (`pixel-sprites.js`), así que no depende de ninguna fuente instalada. Si cambia el juego (versión, modos, texto), se edita el script y se vuelve a ejecutar. La contraportada lleva incrustadas tres capturas de `docs/screenshots/`.
- El **manual de instrucciones** es un PDF tipo manual antiguo (papel crema, letra de máquina de escribir, títulos de píxeles, carátula y contraportada como primera y última página), en español e inglés: `docs/manual/manual-es.pdf` y `manual-en.pdf`. Los textos están en el objeto `TEXTS` de `docs/manual/build-manual.mjs` (uno por idioma; el diseño es común). Para regenerarlo, desde la raíz:
  1. `node docs/manual/build-manual.mjs` escribe `manual-es.html` y `manual-en.html`.
  2. `node docs/manual/build-pdf.mjs` los convierte en PDF con Chrome o Edge sin ventana (si no los encuentra, indicar la ruta en la variable `CHROME_PATH`).
  3. Las miniaturas del README (`preview-es.png`, `preview-en.png`) se hacen a partir de algunas páginas del PDF (con PyMuPDF).
- Las páginas del manual son de 150 x 200 mm (así la carátula, que es 3:4, entra entera). Las fuentes (Press Start 2P y Special Elite, ambas con licencia libre) están en `docs/manual/fonts/` y van incrustadas en el HTML, por eso el PDF sale igual en cualquier ordenador.
- Las capturas del manual están en `docs/manual/img/` (`es-*.png` y `en-*.png`), hechas con el juego en 300 x 520 px ampliado x1,5. Si cambia el aspecto de alguna pantalla, hay que rehacerlas, regenerar el manual y subir los PDF.
- El README enseña el manual con capturas, enlaza los PDF y deja los textos en dos bloques desplegables (español e inglés). Si cambian las reglas (puntos, fantasmas, modos, desbloqueos), hay que actualizar **los dos bloques del README y el objeto `TEXTS`**.
- La comparación con la **v1** (una curiosidad) va al final del README.

## Publicar y trabajar con el repo

- La web está en **https://javipintado3.github.io/Pacman/** (GitHub Pages, rama `main`). Cada merge a `main` la actualiza sola en uno o dos minutos; no hay que desplegar nada.
- **Sacar una versión:** actualizar la tabla de versiones del README y la versión de la contraportada (en `make-box-art.mjs`), regenerar la carátula y el manual (los dos pasos de arriba), mergear, y crear la etiqueta y la *release* en GitHub (`gh release create vX.Y.Z --target main`), con notas en español.
- Flujo: una rama por cambio (`feat/...`, `fix/...`, `docs/...`) → Pull Request → merge con **merge commit** (no squash). Títulos y commits en inglés, descripción de la PR en español.
- El repo es de la cuenta personal `javipintado3`. Si `gh` está con la cuenta de Viafirma, usar la otra solo para el comando: `GH_TOKEN=$(gh auth token --user javipintado3) gh pr create ...`.
- Para probar en local basta un servidor estático en la carpeta (por ejemplo `py -3 -m http.server 8765`); abrir `index.html` directamente no sirve porque los módulos JS necesitan servidor.
- **Móviles pequeños:** el diseño tiene que caber en 320×568 y 360×640 (menú, partida con flechas y todas las pantallas del menú, sin barra horizontal). Para comprobarlo sin móvil, una página de prueba con dos `<iframe>` de esos tamaños que carguen `index.html` (no se sube al repo). El menú principal se desplaza si no cabe, y en pantallas bajas oculta la animación; las filas de opciones pasan a dos líneas si no caben. La altura usa `100dvh` para que no la tape la barra del navegador del móvil.
- **Menú en pantallas bajas:** el menú principal se alinea arriba y se desplaza (la tarjeta se centra sola con `margin: auto` si cabe). Centrarlo con `align-items: center` cortaba el logo y no se podía llegar a él. La fuente de píxeles va con el juego (`assets/fonts/press-start-2p.woff2`, en la lista de `sw.js`), no se pide a Google.
- **Instalar:** hay un botón **Instalar app** en el menú principal y otra fila en Opciones; aparecen cuando el navegador ofrece instalar (Chrome/Edge) o en iPhone si no está instalado. En iPhone no hay aviso del navegador, así que el botón enseña los pasos a mano.
- **Ojo al probar cambios en local:** el service worker sirve los ficheros guardados, así que puede enseñar la versión vieja. Antes de recargar, en la consola: `for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k);`. Si aun así sale lo viejo, es la caché normal del navegador (Ctrl+F5).

## Lo que se guarda en el navegador (localStorage)

| Clave | Qué guarda |
|---|---|
| `pacman-best-scores` | Récord por estilo y modo (`pacman-best-score`, el antiguo, se migra a HD · Clásico) |
| `pacman-last-run` | Último estilo y modo jugados |
| `pacman-skins` | Skin elegida de Pac-Man y de fantasmas |
| `pacman-options` | Volumen, silencio, efectos, flechas táctiles, sensibilidad al deslizar y vibración |
| `pacman-controls` | Teclas personalizadas |
| `pacman-style` | Estilo elegido (Bits o HD) |
| `pacman-lang` | Idioma |
| `pacman-unlocks` | Nivel más alto alcanzado (desbloquea estilos) |
| `pacman-stats` | Estadísticas de siempre y logros conseguidos |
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
