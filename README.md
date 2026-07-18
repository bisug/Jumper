# Jumper

A Geometry-Dash-style endless jumper built with **vanilla JavaScript ES modules** — no build step, no dependencies.

## Run

ES modules must be served over HTTP (opening `index.html` via `file://` will block imports). A tiny zero-dependency server is included:

```bash
npm start
# then open http://localhost:8080
```

Any static server works too, e.g. `python -m http.server 8080`.

## Controls

- **Cube** — SPACE / CLICK / TAP to jump
- **Ship** — HOLD to fly up
- **Wave** — HOLD to steer up
- **Ball / Spider** — TAP to flip gravity (Spider teleports between surfaces)
- Collect **orbs** (◆) and click/tap to spend the boost charge

## Project structure

```
index.html              # markup + module entry
styles/main.css         # all styling
server.mjs              # zero-dep static dev server
src/
  main.js               # entry point: wires DOM, canvas, input, loop
  config/               # static data & tunable constants
    constants.js        # resolution, physics, storage keys
    cubes.js            # player avatar definitions
    levels.js           # level themes + difficulty
    modes.js            # game modes + control hints
    eggs.js             # easter-egg messages & cameo names
  core/                 # orchestration
    game.js             # Game controller (state machine, rules, loop)
    input.js            # keyboard/mouse/touch input manager
    storage.js          # safe localStorage wrapper
  entities/             # game objects & simulation
    player.js           # player physics per mode
    spawner.js          # obstacle/orb/block/slope generation
    collision.js        # geometry: surface lookup, hit tests
  render/               # drawing (no game logic)
    renderer.js         # full-scene painter
    shapes.js           # avatar shape primitives
    cameos.js           # easter-egg cameo characters
  ui/                   # DOM-driven interfaces
    menu.js             # level/mode/cube pickers
    editor.js           # custom level editor
```

## Architecture notes

- **Separation of concerns**: logic (`core`, `entities`), data (`config`), rendering (`render`), and DOM (`ui`) are isolated. The `Game` class owns state and rules; the `Renderer` only paints; `InputManager` only forwards events.
- **No globals**: every module imports exactly what it needs; there is no shared mutable global scope.
- **Testable**: `Player`, `Spawner`, `collision`, and `storage` are pure-ish and can be unit-tested without a browser.
