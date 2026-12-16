# PAC-MAN

**[▶ Play it online](https://javipintado3.github.io/Pacman/)**

A browser version of the classic **Pac-Man**, built with plain **JavaScript** and the Canvas API. No frameworks, no build step.
It started as a project for my vocational degree (HLC) when I was taking my first steps in programming, and I have rebuilt it since.

## Versions

| Version | What it is |
|---|---|
| [**v2.1.0**](https://github.com/javipintado3/Pacman/releases/tag/v2.1.0) (latest, this one) | Neon HD style, a style switch in the top bar and a main menu that follows the style. |
| [v2.0.0](https://github.com/javipintado3/Pacman/releases/tag/v2.0.0) | A full rebuild: old arcade look, a main menu with options, four modes, chasing ghosts, several mazes, unlockable skins and an unlockable HD style. |
| [v1.0.0](https://github.com/javipintado3/Pacman/releases/tag/v1.0.0) | The original school project (built with Phaser), kept as it was. |

### The old v1

<p align="center">
  <img src="docs/screenshots/v1-menu.png" alt="The main menu of the original v1" width="60%" />
</p>

To play it, download the source of [v1.0.0](https://github.com/javipintado3/Pacman/releases/tag/v1.0.0) (or run `git checkout v1.0.0`), serve the folder with any local web server (for example `npx serve .`) and open `menu.html`.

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
- **Animated main menu** in pixels: Pac-Man crosses the screen eating dots with four ghosts behind him, grabs a power pellet and chases them away.
- **Switch style any time** with the Bits / HD buttons in the top bar (HD shows a padlock until it is unlocked). In the menus it only changes the look, and the main menu itself changes with the style. During a game it asks first, because it starts a new game.
- **Options:** volume and mute, rebindable keyboard controls, language (Spanish or English), reduced effects, on-screen arrows, swipe sensitivity, vibration, fullscreen and a two-step **erase progress**.
- **Four modes:** Classic, **Time attack** (90 seconds, more time for every ghost you eat and every level), **One life** (faster ghosts and double points) and **Relaxed** (5 lives and slower ghosts).
- **Chasing ghosts** with their own personalities (chase, ambush, flank, wander). You start with two and more join as you level up, including three nastier ones: a **rager** that speeds up as the dots run out, a **mirror** that comes at you from the opposite side, and an **immune** one that power pellets do not scare.
- **Power pellets**: eat one and the ghosts get scared, so you can eat them for more points.
- **Levels and fruit**: each level is faster, and a fruit shows up twice per level.
- **Three mazes** (a classic one, a big arcade one and a garden made for HD). The maze depends on the style and the mode and changes every two levels. Adding one is just drawing it in `js/mazes.js`.
- **Skins in both styles** (smooth in HD, pixel-art in Bits): Pac-Man (classic, cheese, cookie, watermelon, moon, pizza, galaxy, gold and the glossy **Modern**) and ghosts (classic, cat, bubble, robot, pumpkin, skull, flame), all drawn with code. The skin cards are animated. Most are locked at first and open as you reach higher levels or complete challenges (4 ghosts with one pellet, 5000 points, a flawless level, 3 fruits…); Modern needs level 12 in Classic and every other skin.
- Score, one best score per style and mode (saved in the browser), lives and pause (`P`).
- Responsive: keyboard (arrows or WASD), swipes and on-screen arrows on touch devices.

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
| Move | Arrow keys or WASD (you can change them) | Swipe, or the on-screen arrows |
| Pause | `P` or `Esc` | Switching tabs pauses automatically |

The **?** button in the bottom corner shows the controls at any time (and opens **Options → Controls**, where every key can be changed).

## Project structure

See [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) for the full guide. In short:

- `index.html`: page layout, HUD and the menu screens.
- `style.css`: the two looks, as CSS variables, plus the menu styles.
- `js/config.js`: maze rules, speeds, styles, modes, unlock rules and the rules of each level.
- `js/mazes.js`: the maze drawings.
- `js/game.js`: game logic (movement, ghost AI, scoring, lives, levels).
- `js/render.js`: everything drawn on the canvas, in both styles.
- `js/ui.js`: HUD, menu screens, options and touch controls.
- `js/menu-scene.js`, `js/pixel-sprites.js`: the pixel-art menu animation and sprites.
- `js/i18n.js`, `js/records.js`, `js/unlocks.js`: texts, best scores and unlocks.
- `assets/`: sound effects.

## Tech

`JavaScript` · `Canvas` · `HTML5` · `CSS3`
