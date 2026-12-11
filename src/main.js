/* =========================================================================
 * Jumper — Entry point
 * Wires the DOM, canvas, input and game loop together. Kept intentionally
 * thin: all game logic lives in the modules under src/.
 * ========================================================================= */

import { Game } from './core/game.js';
import { InputManager } from './core/input.js';

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  // Canvas box size is CSS-only (styles/main.css #game): one sizing system,
  // reserved before first paint, so no inline-style jumps on resize.

  const els = {
    gameCanvas: canvas,
    menu: document.getElementById('menu'),
    msg: document.getElementById('msg'),
    levelList: document.getElementById('levelList'),
    modeList: document.getElementById('modeList'),
    cubeList: document.getElementById('cubeList'),
    toggleList: document.getElementById('toggleList'),
    startBtn: document.getElementById('startBtn'),
    editor: document.getElementById('editor'),
    editorCanvas: document.getElementById('editorCanvas'),
    editorTools: document.getElementById('editorTools'),
    playCustom: document.getElementById('playCustom'),
    saveCustom: document.getElementById('saveCustom'),
    clearCustom: document.getElementById('clearCustom'),
    backEditor: document.getElementById('backEditor'),
    overlay: document.getElementById('overlay'),
    toast: document.getElementById('toast'),
    pauseBtn: document.getElementById('pauseBtn')
  };

  const game = new Game(ctx, els);

  // Input
  const input = new InputManager({
    onPress: () => game.onPress(),
    onRelease: () => game.onRelease()
  });
  input.attach(canvas);

  // Pause key (Esc / P); Esc in the editor goes back to the menu.
  // Single owner: while a dialog is open, Esc/P only resumes a paused game;
  // the result dialog keeps its own native cancel handling (overlays.js).
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' && e.code !== 'KeyP') return;
    if (e.code === 'Escape' && game.state === 'editor') {
      e.preventDefault();
      game.editor.back();
    } else if (els.overlay.open) {
      if (game.state === 'paused') {
        e.preventDefault();
        game.togglePause();
      }
    } else {
      e.preventDefault();
      game.togglePause();
    }
  });

  // Losing focus mid-hold would strand `holding` true (missed keyup):
  // release thrust and auto-pause so the run can't die unattended.
  const releaseAndPause = () => {
    game.onRelease();
    if (game.state === 'playing') game.pause();
  };
  window.addEventListener('blur', releaseAndPause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) releaseAndPause();
  });

  // Pause button (visible only while playing)
  els.pauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.togglePause();
  });

  // Start button (stop propagation so the canvas press handler doesn't also fire)
  els.startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    game.reset();
  });

  // Kick off the render/update loop (it also syncs the pause button)
  game.loop();

  // Expose for debugging/playtest harnesses (harmless in production).
  window.__game = game;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
