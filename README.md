# Jumper

> A neon, Geometry-Dash-style endless jumper — built with **vanilla JavaScript ES modules**, zero dependencies, and no build step.

**Created by Anish Ghalan** using [GitHub Copilot](https://github.com/features/copilot) and [Visual Studio Code](https://code.visualstudio.com/).

---

## Overview

Jumper is a fast, lightweight browser game where you guide a cube (and other avatars) through ten neon worlds, dodging spikes, collecting orbs, and flipping gravity. It runs entirely in the browser using the HTML5 Canvas 2D API and the Web Audio API — no frameworks, no asset files, no install step beyond a static file server.

### Highlights

- **Zero dependencies** — pure ES modules, no npm packages required to run.
- **Five game modes** — Cube, Ship, Wave, Ball, and Spider, each with distinct physics.
- **Ten built-in levels** — themed worlds with progressive difficulty, plus a custom level editor.
- **Instant audio** — all sound effects are synthesized at runtime via the Web Audio API.
- **Local progress** — best score, selections, and settings persist in `localStorage`.
- **Optimized renderer** — static art is cached to offscreen canvases; the scene redraws only when visible.

---

## Getting started

ES modules must be served over HTTP (opening `index.html` via `file://` blocks imports). A tiny zero-dependency Node server is included.

```bash
npm start
# then open http://localhost:8080
```

Any static server works as well, for example:

```bash
python -m http.server 8080
```

> Requires Node.js 18+ (for the included `server.mjs`). No other tooling is needed.

---

## How to play

| Mode | Control |
| --- | --- |
| **Cube** | `SPACE` / `CLICK` / `TAP` to jump |
| **Ship** | **HOLD** to fly upward |
| **Wave** | **HOLD** to steer upward |
| **Ball / Spider** | `TAP` to flip gravity (Spider teleports between surfaces) |

- Collect **orbs** (◆) to charge a boost, then `CLICK` / `TAP` to spend it.
- Reach the end of a level to advance; clear all ten to win.
- `ESC` / `P` pauses the game.

---

## Project structure

```
index.html              # markup + module entry point
styles/main.css         # all styling (responsive, compact UI)
server.mjs              # zero-dependency static dev server
package.json            # scripts + metadata
src/
  main.js               # entry point: wires DOM, canvas, input, and the loop
  config/               # static data & tunable constants
    constants.js        # resolution, physics, storage keys
    cubes.js            # player avatar definitions
    levels.js           # level themes + difficulty curves
    modes.js            # game modes + control hints
    eggs.js             # easter-egg messages & cameo names
  core/                 # orchestration
    game.js             # Game controller (state machine, rules, loop)
    input.js            # keyboard / mouse / touch input manager
    storage.js          # safe localStorage wrapper
    audio.js            # Web Audio synth sound effects
  entities/             # game objects & simulation
    player.js           # per-mode player physics
    spawner.js          # obstacle / orb / block / slope generation
    collision.js        # geometry: surface lookup & hit tests
  render/               # drawing (no game logic)
    renderer.js         # full-scene painter (cached backgrounds/avatars)
    shapes.js           # avatar shape primitives
    cameos.js           # easter-egg cameo characters
  ui/                   # DOM-driven interfaces
    menu.js             # level / mode / cube pickers
    editor.js           # custom level editor
    overlays.js         # pause / result / toast overlays
```

---

## Architecture

- **Separation of concerns** — logic (`core`, `entities`), data (`config`), rendering (`render`), and DOM (`ui`) are isolated. The `Game` class owns state and rules; the `Renderer` only paints; the `InputManager` only forwards events.
- **No shared globals** — every module imports exactly what it needs; there is no mutable global scope.
- **Performance-first rendering** — static backgrounds, the vignette, and player avatars are pre-rendered to offscreen canvases and blitted each frame. The full scene is skipped entirely while the menu or editor is visible.
- **Testable units** — `Player`, `Spawner`, `collision`, and `storage` are pure-ish and can be unit-tested without a browser.

---

## Custom levels

Open the in-game **Editor** from the menu to paint spikes, orbs, blocks, and slopes on a grid, then play your creation immediately. Custom levels bypass the procedural spawner and use your layout directly.

---

## License

MIT © Anish Ghalan
