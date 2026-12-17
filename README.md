# PAC-MAN

**[▶ Play it online](https://javipintado3.github.io/Pacman/)**

<p align="center">
  <img src="docs/box/cover.svg" alt="Box cover of the game: a big Pac-Man and four ghosts" width="46%" />
  <img src="docs/box/back-cover.svg" alt="Back of the box: description, features and screenshots" width="46%" />
</p>

<p align="center"><sub>The box, as if it were a game from the 80s. Both images are drawn by <a href="docs/box/make-box-art.mjs"><code>docs/box/make-box-art.mjs</code></a> with the same pixel sprites the game uses. The <a href="#instruction-manual">instruction manual</a> (a PDF, like the booklet of an old game) is below.</sub></p>

A browser version of the classic **Pac-Man**, built with plain **JavaScript** and the Canvas API. No frameworks, no build step.
It started as a project for my vocational degree (HLC) when I was taking my first steps in programming, and I have rebuilt it since.

## Versions

| Version | What it is |
|---|---|
| [**v2.2.0**](https://github.com/javipintado3/Pacman/releases/tag/v2.2.0) (latest, this one) | Two players (in turns or both at once), arcade sound made on the fly, installable app that works offline, stats and achievements, a better menu on small phones, box art and an instruction manual. |
| [v2.1.0](https://github.com/javipintado3/Pacman/releases/tag/v2.1.0) | Neon HD style, a style switch in the top bar and a main menu that follows the style. |
| [v2.0.0](https://github.com/javipintado3/Pacman/releases/tag/v2.0.0) | A full rebuild: old arcade look, a main menu with options, four modes, chasing ghosts, several mazes, unlockable skins and an unlockable HD style. |
| [v1.0.0](https://github.com/javipintado3/Pacman/releases/tag/v1.0.0) | The original school project (built with Phaser), kept as it was. See [how it compares](#curiosity-the-old-v1-next-to-v2) at the bottom. |

## Screenshots

<p align="center">
  <img src="docs/screenshots/menu.png" alt="Main menu in the Bits style" width="24%" />
  <img src="docs/screenshots/game-bits.png" alt="Game in the Bits style" width="24%" />
  <img src="docs/screenshots/menu-hd.png" alt="Main menu in the HD neon style" width="24%" />
  <img src="docs/screenshots/game-hd.png" alt="Game in the HD neon style" width="24%" />
</p>

<p align="center"><sub>Bits (the old arcade look) on the left, HD (the modern neon look) on the right.</sub></p>

## Features

- **Two styles.** **Bits** is the old arcade look: black, hollow blue walls, square dots and pixel sprites. **HD** is a modern neon look, inspired by the newest Pac-Man games: glowing blue maze lights on dark, glossy shiny sprites and glowing dots. HD is locked at first: **reach level 3 in any mode** (Relaxed does not count) to unlock it. The game tells you how and shows your best level. All mazes are drawn with the same tile size, so a smaller maze looks smaller.
- **One or two players.** Play alone, **2 in turns** (each has their own lives, level and score, like the arcades) or **2 at once** on one keyboard: two Pac-Men in the same maze with their own scores and shared lives, faster ghosts and points x1.5. Whoever scores more wins.
- **Arcade sound with no audio files.** The waka-waka, the start jingle, a quiet siren that changes when the ghosts get scared, the death and the victory tunes are all made on the fly with the Web Audio API.
- **Install it as an app.** It is a PWA: there is an **Install as an app** button in Options, and once installed it opens full screen and **works offline**.
- **Stats and achievements.** A stats screen (games, time played, dots, ghosts, fruit, best level, best score, best combo) and 13 achievements with a progress bar.
- **Animated main menu** in pixels: Pac-Man crosses the screen eating dots with four ghosts behind him, grabs a power pellet and chases them away.
- **Switch style any time** with the Bits / HD buttons in the top bar (HD shows a padlock until it is unlocked). In the menus it only changes the look, and the main menu itself changes with the style. During a game it asks first, because it starts a new game.
- **Options:** volume and mute, rebindable keyboard controls, language (Spanish or English), reduced effects, on-screen arrows, swipe sensitivity, vibration, fullscreen, install as an app and a two-step **erase progress**.
- **Four modes:** Classic, **Time attack** (90 seconds, more time for every ghost you eat and every level), **One life** (faster ghosts and double points) and **Relaxed** (5 lives and slower ghosts).
- **Chasing ghosts** with their own personalities (chase, ambush, flank, wander). You start with two and more join as you level up, including three nastier ones: a **rager** that speeds up as the dots run out, a **mirror** that comes at you from the opposite side, and an **immune** one that power pellets do not scare.
- **Power pellets**: eat one and the ghosts get scared, so you can eat them for more points.
- **Levels and fruit**: each level is faster, and a fruit shows up twice per level.
- **Three mazes** (a classic one, a big arcade one and a garden made for HD). The maze depends on the style and the mode and changes every two levels. Adding one is just drawing it in `js/mazes.js`.
- **Skins in both styles** (smooth in HD, pixel-art in Bits): Pac-Man (classic, cheese, cookie, watermelon, moon, pizza, galaxy, gold and the glossy **Modern**) and ghosts (classic, cat, bubble, robot, pumpkin, skull, flame), all drawn with code. The skin cards are animated. Most are locked at first and open as you reach higher levels or complete challenges (4 ghosts with one pellet, 5000 points, a flawless level, 3 fruits…); Modern needs level 12 in Classic and every other skin.
- Score, one best score per style and mode (saved in the browser), lives and pause (`P`).
- Responsive: keyboard (arrows or WASD), swipes and on-screen arrows on touch devices, and every screen fits small phones (320 px wide).

See [the plan](docs/PLAN-MENU-Y-MODOS.md) for how it was designed and [the manual test list](docs/PRUEBAS-A-MANO.md) for what is checked.

## Play

**Play online: <https://javipintado3.github.io/Pacman/>** (the latest v2, published from `main`).

To run it on your computer instead, the game uses ES modules, so it needs a local web server (browsers block them from `file://`):

```bash
npx serve .
# or
python -m http.server 8000
```

Then open the address it prints and press **Jugar**.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move (player 1) | Arrow keys or WASD (you can change them) | Swipe, or the on-screen arrows |
| Move (player 2, when both play at once) | `W` `A` `S` `D` | — (keyboard only) |
| Pause | `P` or `Esc` | Switching tabs pauses automatically |

The **?** button in the bottom corner shows the controls at any time (and opens **Options → Controls**, where every key can be changed).

<a id="instruction-manual"></a>

## Instruction manual

Like the little booklet inside the box of an old game, with its cover, a table of contents, a quick reference card and screenshots on every page. **Download it as a PDF:**

- 📕 **[Manual de instrucciones (español, PDF)](docs/manual/manual-es.pdf)**
- 📘 **[Instruction manual (English, PDF)](docs/manual/manual-en.pdf)**

<p align="center">
  <a href="docs/manual/manual-en.pdf"><img src="docs/manual/preview-en.png" alt="Some pages of the manual: title page, the ghosts, two players and stats" width="100%" /></a>
</p>

<p align="center"><sub>Four pages of the manual (title page, the ghosts, two players and stats). The PDFs and the pages that make them are generated by <a href="docs/manual/build-manual.mjs"><code>docs/manual/build-manual.mjs</code></a> and <a href="docs/manual/build-pdf.mjs"><code>docs/manual/build-pdf.mjs</code></a>.</sub></p>

### The game, screen by screen

<table align="center">
<tr>
<td align="center" width="25%"><img src="docs/manual/img/en-menu.png" alt="Main menu" /><br /><sub><b>1. Menu.</b> Play, Options and Stats.</sub></td>
<td align="center" width="25%"><img src="docs/manual/img/en-mode.png" alt="Mode screen with the players selector" /><br /><sub><b>2. Modes.</b> Pick 1 player, 2 in turns or 2 together, then a mode.</sub></td>
<td align="center" width="25%"><img src="docs/manual/img/en-game.png" alt="A game with scared ghosts" /><br /><sub><b>3. The game.</b> Eat the dots; after a power pellet the blue ghosts are yours.</sub></td>
<td align="center" width="25%"><img src="docs/manual/img/en-together.png" alt="Two Pac-Men in the same maze, P1 and P2" /><br /><sub><b>4. Two at once.</b> P1 with the arrows, P2 with WASD.</sub></td>
</tr>
<tr>
<td align="center" width="25%"><img src="docs/manual/img/en-skins.png" alt="Skins screen" /><br /><sub><b>5. Skins.</b> The padlocks tell you what is missing.</sub></td>
<td align="center" width="25%"><img src="docs/manual/img/en-stats.png" alt="Stats and achievements" /><br /><sub><b>6. Stats.</b> Lifetime numbers and 13 achievements.</sub></td>
<td align="center" width="25%"><img src="docs/manual/img/en-options.png" alt="Options screen" /><br /><sub><b>7. Options.</b> Sound, language, effects, install.</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/game-hd.png" alt="A game in the HD style" /><br /><sub><b>8. HD style.</b> Unlocked at level 3.</sub></td>
</tr>
</table>

The same text as the PDF, in case you prefer to read it here:

<details>
<summary><b>📖 Manual de instrucciones (español)</b></summary>

### 1. Cargando el juego

No hay cinta, ni disquete, ni cartucho: abre **<https://javipintado3.github.io/Pacman/>** en cualquier navegador moderno y pulsa **JUGAR**. Si quieres tenerlo como una app, entra en **Opciones → Instalar como app** (en iPhone: *Compartir → Añadir a inicio*). Instalado, se abre a pantalla completa y funciona **sin conexión**.

> Si no oyes nada, toca la pantalla o pulsa una tecla: los navegadores no dejan sonar hasta que haces algo.

### 2. Tu misión

Eres Pac-Man, atrapado en un laberinto lleno de puntos y de cuatro (o más) fantasmas con muy mala idea. **Come todos los puntos** para pasar de nivel y **no dejes que te atrapen**. Cada fantasma te persigue a su manera. Cuando te acorralen… **cómete una bola grande**: los fantasmas se asustan, se ponen azules y ¡te toca cazarlos a ti!

### 3. Los mandos

| Acción | Teclado | Táctil |
|---|---|---|
| Moverte (jugador 1) | Flechas o `W` `A` `S` `D` | Deslizar el dedo o las flechas de pantalla |
| Moverte (jugador 2, a la vez) | `W` `A` `S` `D` | — |
| Pausa | `P` o `Esc` | Cambiar de pestaña pausa solo |
| Ver los controles | Botón **?** | Botón **?** |

Puedes cambiar todas las teclas en **Opciones → Controles**. Si pulsas una dirección un poco antes de llegar a una esquina, Pac-Man la recuerda y gira solo en cuanto puede.

### 4. La pantalla

Arriba ves: **Puntos**, **Récord** (el mejor de ese estilo y modo), **Nivel** y **Vidas** (y **Tiempo** en Contrarreloj). Con 2 jugadores, Puntos y Récord se convierten en **J1** y **J2**, con el jugador en turno resaltado.

### 5. Puntos

| Qué | Puntos |
|---|---|
| Punto pequeño | 10 |
| Bola grande | 50 |
| Fantasma (1.º, 2.º, 3.º y 4.º con la misma bola) | 200 · 400 · 800 · 1600 |
| Fruta (cada una sale **dos veces por nivel** y dura unos segundos) | Cereza 100 · Fresa 300 · Naranja 500 · Manzana 700 · Melón 1000 |

Hay modos que multiplican los puntos (**Una vida** los dobla; **2 a la vez** los multiplica por 1,5).

### 6. Los fantasmas

Empiezas con dos y se van sumando más. Cada uno tiene su personalidad (los colores son los del estilo Bits):

| Fantasma | Entra en el nivel | Cómo juega |
|---|---|---|
| **Perseguidor** (rojo) | 1 | Va derecho a por ti. |
| **Emboscador** (rosa) | 1 | Apunta cuatro casillas por delante de ti. |
| **Flanqueador** (cian) | 3 | Te rodea usando al Perseguidor como pivote. |
| **Merodeador** (naranja) | 4 | Te persigue de lejos y se retira si te tiene cerca. |
| **Rabioso** (naranja fuerte) | 6 | Cada vez va más rápido según se acaban los puntos. |
| **Espejo** (morado) | 8 | Va a tu posición “reflejada”: te sale por el lado contrario. |
| **Inmune** (verde) | 10 | Las bolas grandes no le asustan. |

Los fantasmas alternan entre **ir a su esquina** y **perseguirte**, así que oirás respirar un poco entre oleada y oleada. Cuando están asustados van más lentos y giran al azar.

### 7. Los modos

| Modo | Vidas | Qué cambia |
|---|---|---|
| **Clásico** | 3 | El de toda la vida. |
| **Contrarreloj** | 3 | 90 segundos; ganas tiempo con cada fantasma y cada nivel. |
| **Una vida** | 1 | Fantasmas más rápidos y el doble de puntos. |
| **Relajado** | 5 | Fantasmas más lentos. No desbloquea nada. |

### 8. Estilos: Bits y HD

**Bits** es el aspecto de recreativa antigua. **HD** es un aspecto moderno con luces de neón y está **bloqueado**: llega al **nivel 3** en cualquier modo (menos Relajado) y se abre. Puedes cambiar de estilo cuando quieras con los botones de arriba (en plena partida te avisa antes, porque empieza una nueva).

### 9. Dos jugadores

En la pantalla de modo, elige **Jugadores**:

- **2 por turnos.** Como en las recreativas: cada uno tiene **sus vidas, su nivel, su tablero y su puntuación**. Cuando uno pierde una vida, juega el otro. Gana quien más puntos tenga al final.
- **2 a la vez** (solo teclado). Dos Pac-Man en el mismo laberinto: **J1 con las flechas, J2 con WASD**. Cada uno tiene su puntuación pero **las vidas son compartidas**: si atrapan a cualquiera, se pierde una vida para los dos. Es más difícil (fantasmas un 10 % más rápidos) y da más (puntos x1,5). Gana quien más puntos consiga.

### 10. Skins y desafíos

Pac-Man (Clásico, Queso, Galleta, Sandía, Luna, Pizza, Galaxia, Oro y Moderno) y los fantasmas (Clásico, Gatito, Burbuja, Robot, Calabaza, Calavera, Llama) se eligen en **Opciones → Skins**. Casi todas empiezan bloqueadas:

- **Por nivel:** llega al nivel indicado (la Llama pide nivel 4 en *Una vida*; el Moderno, nivel 12 en Clásico y tener todas las demás).
- **Por desafío:** **Pizza** (cómete 4 fantasmas con una sola bola), **Galaxia** (5000 puntos en una partida), **Oro** (pasa un nivel desde el 3 sin perder ninguna vida) y **Calavera** (3 frutas en una partida).

### 11. Estadísticas y logros

El botón **Estadísticas** del menú guarda tus números de siempre y **13 logros**: Primer bocado, Picoteando, Buen apetito, Sin fondo, Cazafantasmas, Exterminador, Cuatro de golpe, Frutero, Tomando velocidad, Veterano, Cinco mil, Máquina recreativa y Una hora de vicio. Salen con un aviso al conseguirlos.

### 12. Consejos de un veterano

1. **Guarda las bolas grandes** para cuando te tengan rodeado; son tu salvavidas.
2. Los **túneles** de los lados te llevan al otro extremo del laberinto: úsalos para despistar a los fantasmas.
3. Antes de comerte una bola, **junta a los fantasmas**: cuantos más caces con la misma, más puntos (hasta 1600).
4. Memoriza a quién tienes detrás: el **Emboscador** te corta el paso, así que a veces conviene dar la vuelta.
5. La fruta vale mucho en los niveles altos. Si no hay peligro, ve a por ella.
6. En **2 a la vez**, no os piséis: dos Pac-Man juntos son un solo blanco para un fantasma… ¡y las vidas son de los dos!

### 13. Si algo falla

- **No suena:** pulsa una tecla o toca la pantalla, y mira el volumen en Opciones (y que no esté en *Silenciar*).
- **Veo una versión vieja:** recarga con `Ctrl + F5`; la app instalada se actualiza sola en la siguiente visita.
- **Quiero empezar de cero:** **Opciones → Borrar progreso** (hay que pulsar dos veces).
- **Se ve cortado en el móvil:** cuéntame el modelo en [una issue](https://github.com/javipintado3/Pacman/issues).

</details>

<details>
<summary><b>📖 Instruction manual (English)</b></summary>

### 1. Loading the game

No tape, no floppy disk, no cartridge: open **<https://javipintado3.github.io/Pacman/>** in any modern browser and press **JUGAR** (Play). To keep it as an app, go to **Options → Install as an app** (on iPhone: *Share → Add to Home Screen*). Once installed it opens full screen and **works offline**.

> If you hear nothing, tap the screen or press a key: browsers do not allow sound until you do something.

### 2. Your mission

You are Pac-Man, trapped in a maze full of dots and four (or more) ghosts with bad intentions. **Eat every dot** to clear the level and **do not get caught**. Each ghost hunts you in its own way. When they corner you… **eat a power pellet**: the ghosts get scared, turn blue and now *you* hunt *them*!

### 3. Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move (player 1) | Arrow keys or `W` `A` `S` `D` | Swipe, or the on-screen arrows |
| Move (player 2, at once) | `W` `A` `S` `D` | — |
| Pause | `P` or `Esc` | Switching tabs pauses by itself |
| Show the controls | **?** button | **?** button |

Every key can be changed in **Options → Controls**. If you press a direction a moment before a corner, Pac-Man remembers it and turns as soon as he can.

### 4. The screen

At the top: **Score**, **Best** (the best for that style and mode), **Level** and **Lives** (and **Time** in Time attack). With 2 players, Score and Best become **P1** and **P2**, with the player in turn highlighted.

### 5. Scoring

| What | Points |
|---|---|
| Small dot | 10 |
| Power pellet | 50 |
| Ghost (1st, 2nd, 3rd and 4th with the same pellet) | 200 · 400 · 800 · 1600 |
| Fruit (each one shows up **twice per level** for a few seconds) | Cherry 100 · Strawberry 300 · Orange 500 · Apple 700 · Melon 1000 |

Some modes multiply the points (**One life** doubles them; **2 at once** makes them x1.5).

### 6. The ghosts

You start with two and more join in. Each has its own personality (the colours are those of the Bits style):

| Ghost | Joins at level | How it plays |
|---|---|---|
| **Chaser** (red) | 1 | Goes straight for you. |
| **Ambusher** (pink) | 1 | Aims four tiles ahead of you. |
| **Flanker** (cyan) | 3 | Surrounds you, using the Chaser as a pivot. |
| **Wanderer** (orange) | 4 | Chases you from far away and backs off when you are close. |
| **Rager** (deep orange) | 6 | Gets faster and faster as the dots run out. |
| **Mirror** (purple) | 8 | Goes to your “mirrored” position: it comes at you from the opposite side. |
| **Immune** (green) | 10 | Power pellets do not scare it. |

Ghosts switch between **going to their corner** and **chasing you**, so you get a little breathing room between waves. When scared they are slower and turn at random.

### 7. Modes

| Mode | Lives | What changes |
|---|---|---|
| **Classic** | 3 | The good old one. |
| **Time attack** | 3 | 90 seconds; you gain time for every ghost and every level. |
| **One life** | 1 | Faster ghosts and double points. |
| **Relaxed** | 5 | Slower ghosts. Unlocks nothing. |

### 8. Styles: Bits and HD

**Bits** is the old arcade look. **HD** is a modern look with neon lights and it is **locked**: reach **level 3** in any mode (except Relaxed) to open it. Switch style any time with the buttons at the top (during a game it asks first, because it starts a new one).

### 9. Two players

On the mode screen, choose **Players**:

- **2 in turns.** Like the arcades: each has **their own lives, level, board and score**. When one loses a life, the other plays. Whoever has more points at the end wins.
- **2 at once** (keyboard only). Two Pac-Men in the same maze: **P1 with the arrows, P2 with WASD**. Each has their own score but **lives are shared**: if either one is caught, both lose a life. It is harder (ghosts 10 % faster) and pays more (points x1.5). Most points wins.

### 10. Skins and challenges

Pac-Man (Classic, Cheese, Cookie, Watermelon, Moon, Pizza, Galaxy, Gold and Modern) and the ghosts (Classic, Kitten, Bubble, Robot, Pumpkin, Skull, Flame) are picked in **Options → Skins**. Most start locked:

- **By level:** reach the level shown (Flame needs level 4 in *One life*; Modern needs level 12 in Classic and every other skin).
- **By challenge:** **Pizza** (eat 4 ghosts with one pellet), **Galaxy** (5000 points in a game), **Gold** (clear a level, from level 3, without losing a life) and **Skull** (3 fruits in a game).

### 11. Stats and achievements

The **Stats** button in the menu keeps your lifetime numbers and **13 achievements**: First bite, Nibbling, Good appetite, Bottomless, Ghostbuster, Exterminator, Four at once, Fruit lover, Picking up speed, Veteran, Five thousand, Arcade machine and An hour of fun. A message pops up when you earn one.

### 12. Tips from a veteran

1. **Save your power pellets** for when you are surrounded; they are your lifesaver.
2. The **tunnels** on the sides take you to the other end of the maze: use them to shake off the ghosts.
3. Before eating a pellet, **gather the ghosts**: the more you catch with the same one, the more points (up to 1600).
4. Know who is behind you: the **Ambusher** cuts you off, so sometimes it is better to turn around.
5. Fruit is worth a lot on high levels. If it is safe, go for it.
6. In **2 at once**, do not stick together: two Pac-Men side by side are one target for a ghost… and the lives are shared!

### 13. If something goes wrong

- **No sound:** press a key or tap the screen, and check the volume in Options (and that it is not on *Mute*).
- **I see an old version:** reload with `Ctrl + F5`; the installed app updates itself on the next visit.
- **I want to start from scratch:** **Options → Erase progress** (press twice).
- **It looks cut off on my phone:** tell me the model in [an issue](https://github.com/javipintado3/Pacman/issues).

</details>

## Project structure

See [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) for the full guide. In short:

- `index.html`: page layout, HUD and the menu screens.
- `style.css`: the two looks, as CSS variables, plus the menu styles.
- `js/config.js`: maze rules, speeds, styles, modes, unlock rules and the rules of each level.
- `js/mazes.js`: the maze drawings.
- `js/game.js`: game logic (movement, ghost AI, scoring, lives, levels, one or two players).
- `js/render.js`: everything drawn on the canvas, in both styles.
- `js/ui.js`: HUD, menu screens, options and touch controls.
- `js/sound.js`: the arcade sound, made with the Web Audio API.
- `js/stats.js`: lifetime stats and achievements.
- `js/menu-scene.js`, `js/pixel-sprites.js`: the pixel-art menu animation and sprites.
- `js/i18n.js`, `js/records.js`, `js/unlocks.js`: texts, best scores and unlocks.
- `manifest.webmanifest`, `sw.js`: make it an installable app that works offline.
- `assets/`: icons.
- `docs/box/`: the box art (cover and back cover) and the script that draws it.
- `docs/manual/`: the instruction manual (the generator, the PDFs, the screenshots and the fonts it uses).

## Tech

`JavaScript` · `Canvas` · `Web Audio` · `PWA` · `HTML5` · `CSS3`

## Curiosity: the old v1 next to v2

The first version, the school project, next to what it became. Same idea, rebuilt from scratch.

<table align="center">
<tr>
<td align="center" width="58%"><img src="docs/screenshots/v1-menu.png" alt="The main menu of the original v1" /><br /><sub><b>v1.</b> Built with Phaser: one menu, one maze, one mode.</sub></td>
<td align="center" width="21%"><img src="docs/manual/img/en-menu.png" alt="The main menu of v2, Bits style" /><br /><sub><b>v2, Bits.</b> Animated menu, 4 modes, 2 players.</sub></td>
<td align="center" width="21%"><img src="docs/screenshots/menu-hd.png" alt="The main menu of v2, HD style" /><br /><sub><b>v2, HD.</b> A neon look that you unlock.</sub></td>
</tr>
</table>

To play the old one, download the source of [v1.0.0](https://github.com/javipintado3/Pacman/releases/tag/v1.0.0) (or run `git checkout v1.0.0`), serve the folder with any local web server (for example `npx serve .`) and open `menu.html`.
