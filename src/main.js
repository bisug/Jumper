/* =========================================================================
 * Jumper — Entry point
 * Wires the DOM, canvas, input and game loop together. Kept intentionally
 * thin: all game logic lives in the modules under src/.
 * ========================================================================= */

import { W, H } from './config/constants.js';
import { Game } from './core/game.js';
import { InputManager } from './core/input.js';

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;

  // Scale canvas to fit window while keeping aspect ratio
  function resize() {
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = (W * scale) + 'px';
    canvas.style.height = (H * scale) + 'px';
  }
  window.addEventListener('resize', resize);
  resize();

  const els = {
    menu: document.getElementById('menu'),
    msg: document.getElementById('msg'),
    levelList: document.getElementById('levelList'),
    modeList: document.getElementById('modeList'),
    cubeList: document.getElementById('cubeList'),
    startBtn: document.getElementById('startBtn'),
    editor: document.getElementById('editor'),
    editorCanvas: document.getElementById('editorCanvas'),
    editorTools: document.getElementById('editorTools'),
    playCustom: document.getElementById('playCustom'),
    saveCustom: document.getElementById('saveCustom'),
    clearCustom: document.getElementById('clearCustom'),
    backEditor: document.getElementById('backEditor')
  };

  const game = new Game(ctx, els);

  // Input
  const input = new InputManager({
    onPress: () => game.onPress(),
    onRelease: () => game.onRelease()
  });
  input.attach(canvas);

  // Start button (stop propagation so the canvas press handler doesn't also fire)
  els.startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.reset();
  });

  // Kick off the render/update loop
  game.loop();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
