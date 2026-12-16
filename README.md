# PAC-MAN

A browser version of the classic **Pac-Man**, built with plain **JavaScript** and the Canvas API. No frameworks, no build step.
It started as a project for my vocational degree (HLC) when I was taking my first steps in programming, and I have reworked it twice since.

## Versions

| Version | What it is |
|---|---|
| [v1.0.0](https://github.com/javipintado3/Pacman/tree/v1.0.0) | The original school project, kept as it was. |
| [v2.0.0](https://github.com/javipintado3/Pacman/tree/v2.0.0) | Rebuilt as one responsive page with HUD, lives and overlays (Phaser 3). |
| **v3.0.0** (this one) | A new minimalist design, a new maze, chasing ghosts, power pellets, levels and skins. |

## Screenshots

<p align="center">
  <img src="docs/screenshots/menu.jpg" alt="Menu with the skin picker" width="32%" />
  <img src="docs/screenshots/game-light.jpg" alt="Light theme" width="32%" />
  <img src="docs/screenshots/game-dark.jpg" alt="Dark theme" width="32%" />
</p>

## Features

- **Minimalist design** with rounded shapes and pastel colours, in light and dark theme (it follows your system, or switch it with the **Tema** button).
- **Skins** chosen from the menu: Pac-Man (classic, cheese, cookie, watermelon, moon) and ghosts (classic, cat, bubble, robot, pumpkin). Everything is drawn with code, so there are no image files.
- **Chasing ghosts**: each one has its own personality (chase, ambush, flank, wander) and they alternate between chasing and scattering to their corners.
- **Power pellets**: eat one and the ghosts get scared, so you can eat them for more points.
- **Levels and fruit**: each level is faster, and a fruit shows up twice per level.
- Score, best score (saved in the browser), lives, pause (`P`) and a mute button.
- Responsive: keyboard (arrows or WASD), swipes and on-screen arrows on touch devices.
- Turns are remembered for a moment, so pressing a direction just before a corner still works.

## Play

The game uses ES modules, so it needs a local web server (browsers block them from `file://`):

```bash
npx serve .
# or
python -m http.server 8000
```

Then open the address it prints, pick your skins and press **Jugar**.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys or WASD | Swipe, or the on-screen arrows |
| Pause | `P` or `Esc` | Switching tabs pauses automatically |

## Project structure

- `index.html`: page layout, HUD, overlays and skin picker.
- `style.css`: look and feel, with the light and dark palettes as CSS variables.
- `js/config.js`: the maze, speeds and the rules of each level.
- `js/game.js`: game logic (movement, ghost AI, scoring, lives, levels).
- `js/render.js`: everything drawn on the canvas, including the skins.
- `js/ui.js`: HUD, overlays, theme, skin picker and touch controls.
- `assets/`: sound effects.

## Tech

`JavaScript` · `Canvas` · `HTML5` · `CSS3`
