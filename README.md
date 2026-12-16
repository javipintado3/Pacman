# PAC-MAN

A browser version of the classic **Pac-Man**, built with plain **JavaScript** and the Canvas API. No frameworks, no build step.
It started as a project for my vocational degree (HLC) when I was taking my first steps in programming, and I have rebuilt it since.

## Versions

| Version | What it is |
|---|---|
| [v1.0.0](https://github.com/javipintado3/Pacman/tree/v1.0.0) | The original school project, kept as it was. |
| **v2** (this one) | A full rebuild: old arcade look, a main menu with options, chasing ghosts, levels and an unlockable soft HD style. |

## Screenshots

<p align="center">
  <img src="docs/screenshots/menu.png" alt="Main menu in the old arcade style" width="32%" />
  <img src="docs/screenshots/game-bits.png" alt="Game in the Bits style" width="32%" />
  <img src="docs/screenshots/game-hd.png" alt="Game in the HD style" width="32%" />
</p>

## Features

- **Two styles.** **Bits** is the old arcade look: black, hollow blue walls, square dots and pixel sprites. **HD** is a soft pastel look with rounded shapes, skins and a light/dark theme. HD is locked at first and unlocks when you reach **level 3**.
- **Animated main menu** in pixels: Pac-Man crosses the screen eating dots with four ghosts behind him, grabs a power pellet and chases them away.
- **Options:** volume and mute, language (Spanish or English), theme, reduced effects and fullscreen.
- **Four modes:** Classic, **Time attack** (90 seconds, more time for every ghost you eat and every level), **One life** (faster ghosts and double points) and **Relaxed** (5 lives and slower ghosts).
- **Chasing ghosts** with their own personalities (chase, ambush, flank, wander). You start with two and more join as you level up, including three nastier ones: a **rager** that speeds up as the dots run out, a **mirror** that comes at you from the opposite side, and an **immune** one that power pellets do not scare.
- **Power pellets**: eat one and the ghosts get scared, so you can eat them for more points.
- **Levels and fruit**: each level is faster, and a fruit shows up twice per level.
- **Skins in both styles** (smooth in HD, pixel-art in Bits): Pac-Man (classic, cheese, cookie, watermelon, moon and the glossy **Modern**) and ghosts (classic, cat, bubble, robot, pumpkin), all drawn with code. Most are locked at first and open as you reach higher levels or complete challenges (4 ghosts with one pellet, 5000 points, a flawless level, 3 fruits…); Modern needs level 12 in Classic and every other skin.
- Score, one best score per style and mode (saved in the browser), lives and pause (`P`).
- Responsive: keyboard (arrows or WASD), swipes and on-screen arrows on touch devices.

More is planned (animated skin cards, a map for each style and mode): see [the plan](docs/PLAN-MENU-Y-MODOS.md) and the open issues.

## Play

The game uses ES modules, so it needs a local web server (browsers block them from `file://`):

```bash
npx serve .
# or
python -m http.server 8000
```

Then open the address it prints and press **Jugar**.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys or WASD | Swipe, or the on-screen arrows |
| Pause | `P` or `Esc` | Switching tabs pauses automatically |

## Project structure

See [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) for the full guide. In short:

- `index.html`: page layout, HUD and the menu screens.
- `style.css`: the two looks, as CSS variables, plus the menu styles.
- `js/config.js`: maze, speeds, styles, modes and the rules of each level.
- `js/game.js`: game logic (movement, ghost AI, scoring, lives, levels).
- `js/render.js`: everything drawn on the canvas, in both styles.
- `js/ui.js`: HUD, menu screens, options and touch controls.
- `js/menu-scene.js`, `js/pixel-sprites.js`: the pixel-art menu animation and sprites.
- `js/i18n.js`, `js/records.js`, `js/unlocks.js`: texts, best scores and unlocks.
- `assets/`: sound effects.

## Tech

`JavaScript` · `Canvas` · `HTML5` · `CSS3`
