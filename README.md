# PAC-MAN

A browser version of the classic **Pac-Man**, built with **JavaScript** and **Phaser 3**.
It started as a project for my vocational degree (HLC) when I was taking my first steps in programming, and I have since reworked it.

## Features

- Responsive board: it fits any screen size.
- Score, best score (saved in the browser) and three lives.
- Four ghosts with their own colour and route.
- Keyboard (arrows or WASD), swipes and on-screen arrows on touch devices.
- Turns are remembered for a moment, so pressing a direction just before a corner still works.
- Start, game over and victory screens, sound effects and a mute button.

## Play

The game needs a local web server (browsers block loading assets from `file://`):

```bash
npx serve .
# or
python -m http.server 8000
```

Then open the address it prints and press **JUGAR**.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys or WASD | Swipe, or the on-screen arrows |

Eat all 332 dots without losing your three lives.

## Project structure

- `index.html`: page layout, HUD and overlays.
- `style.css`: look and feel.
- `game.js`: game logic (scene, player, ghosts, lives, score).
- `phaser.js`: the Phaser 3 framework.
- `assets/`: map (Tiled `.tmx` and `.json`), tilesets, sprites and sounds.

## Tech

`JavaScript` · `Phaser 3` · `HTML5` · `CSS3`
