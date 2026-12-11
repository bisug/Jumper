/* =========================================================================
 * Jumper — Level editor
 * A small paint tool that builds a custom level grid (spikes / blocks / orbs)
 * and converts it into playable obstacle/orb/block lists.
 * ========================================================================= */

import { TILE, COLS, ROWS, GROUND_Y, W } from '../config/constants.js';
import { LEVELS } from '../config/levels.js';
import { CUBES } from '../config/cubes.js';
import { MODES } from '../config/modes.js';
import { settings } from '../core/storage.js';

export class Editor {
  constructor(game, els) {
    this.game = game;
    this.canvas = els.editorCanvas;
    this.ctx = this.canvas.getContext('2d');
    this.els = els;

    this.editTool = 'spike';
    this.painting = false;
    this.cursor = { r: ROWS - 1, c: 2 };
    this._hintDefault = document.getElementById('editorHint')?.textContent || '';
    this.customGrid = this._load();

    this._bindTools();
    this._bindCanvas();
    this._bindButtons();
  }

  // ---- grid persistence -------------------------------------------------
  _emptyGrid() {
    const g = [];
    for (let r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(''));
    return g;
  }

  _load() {
    const d = settings.custom;
    if (Array.isArray(d) && d.length === ROWS && d[0].length === COLS) return d;
    return this._emptyGrid();
  }

  save() {
    settings.custom = this.customGrid;
    this._flash('Saved!');
  }

  clear() {
    this.customGrid = this._emptyGrid();
    this.draw();
  }

  // ---- open / draw ------------------------------------------------------
  open() {
    this.game.state = 'editor';
    this.game._setCanvasInteractive(false);
    this.els.menu.classList.add('hidden');
    this.els.editor.classList.remove('hidden');
    this.draw();
    document.getElementById('editorTitle')?.focus();
  }

  draw() {
    const ctx = this.ctx;
    const L = LEVELS[LEVELS.length - 1]; // Custom theme
    const EW = this.canvas.width, EH = this.canvas.height; // 1920 x 450 (= GROUND_Y)

    const g = ctx.createLinearGradient(0, 0, 0, EH);
    g.addColorStop(0, L.sky[0]);
    g.addColorStop(1, L.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, EW, EH);

    ctx.strokeStyle = L.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x < EW; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, EH); ctx.stroke(); }
    for (let y = 0; y < EH; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(EW, y); ctx.stroke(); }

    ctx.fillStyle = L.ground;
    ctx.fillRect(0, EH, EW, this.canvas.height - EH);
    ctx.strokeStyle = L.line;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, EH); ctx.lineTo(EW, EH); ctx.stroke();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = this.customGrid[r][c];
        if (!v) continue;
        const x = c * TILE, y = r * TILE;
        if (v === 'spike') {
          ctx.fillStyle = L.spike;
          ctx.shadowColor = L.spike; ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(x, y + TILE); ctx.lineTo(x + TILE, y + TILE); ctx.lineTo(x + TILE / 2, y); ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (v === 'block') {
          ctx.fillStyle = L.ground;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = L.line; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + TILE, y); ctx.stroke();
        } else if (v === 'orb') {
          ctx.shadowColor = '#ffe082'; ctx.shadowBlur = 12;
          ctx.fillStyle = '#ffe082';
          ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, TILE / 3, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
    }

    // keyboard cursor cell
    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 3;
    ctx.strokeRect(this.cursor.c * TILE + 1, this.cursor.r * TILE + 1, TILE - 2, TILE - 2);

    // preview at the start (shows your chosen cube + mode)
    const C = CUBES[this.game.currentCube];
    const M = MODES[this.game.currentMode].id;
    const half = 19;
    const px = 160 + half, py = EH - half;
    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = C.color;
    ctx.shadowColor = C.color; ctx.shadowBlur = 14;
    if (M === 'cube') {
      if (C.shape === 'circle') {
        ctx.beginPath(); ctx.arc(0, 0, half, 0, Math.PI * 2); ctx.fill();
      } else if (C.shape === 'diamond') {
        ctx.beginPath(); ctx.moveTo(0, -half); ctx.lineTo(half, 0); ctx.lineTo(0, half); ctx.lineTo(-half, 0); ctx.closePath(); ctx.fill();
      } else if (C.shape === 'star') {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rr = (i % 2 === 0) ? half : half * 0.45;
          const a = (Math.PI / 5) * i - Math.PI / 2;
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillRect(-half, -half, half * 2, half * 2);
      }
    } else if (M === 'ship' || M === 'wave') {
      ctx.beginPath();
      ctx.moveTo(half, 0);
      ctx.lineTo(-half, -half * 0.7);
      ctx.lineTo(-half * 0.4, 0);
      ctx.lineTo(-half, half * 0.7);
      ctx.closePath();
      ctx.fill();
    } else if (M === 'ball') {
      ctx.beginPath(); ctx.arc(0, 0, half, 0, Math.PI * 2); ctx.fill();
    } else if (M === 'spider') {
      ctx.strokeStyle = C.color; ctx.lineWidth = 2.5;
      for (let i = -1; i <= 1; i += 2) for (let j = -1; j <= 1; j++) {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(i * half * 1.3, j * half * 0.9); ctx.stroke();
      }
      ctx.fillStyle = C.color;
      ctx.beginPath(); ctx.arc(0, 0, half * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // ---- build playable level --------------------------------------------
  buildCustomLevel() {
    // Convert grid into obstacle/orb/block lists for play.
    // Editor bottom row (ROWS*TILE) maps to GROUND_Y in play space.
    // OFF pushes all content off the right edge so it scrolls in like the
    // built-in levels. The player is fixed at x=160, so anything placed left
    // of that at start would be instantly passed / collided.
    const OFF = W;
    const obs = [], orbsL = [], blocksL = [];
    let maxCol = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = this.customGrid[r][c];
        if (!v) continue;
        maxCol = Math.max(maxCol, c);
        const x = c * TILE + OFF;
        const cellBottom = GROUND_Y - (ROWS - r - 1) * TILE;
        const cellTop = cellBottom - TILE;
        if (v === 'spike') {
          obs.push({ x, w: TILE, h: TILE, baseY: cellBottom });
        } else if (v === 'orb') {
          orbsL.push({ x: x + TILE / 2, y: cellTop + TILE / 2, r: 16, pulse: 0 });
        } else if (v === 'block') {
          blocksL.push({ x, y: cellTop, w: TILE, h: TILE });
        }
      }
    }
    return { obs, orbsL, blocksL, endX: (maxCol + 4) * TILE + OFF };
  }

  play() {
    if (!this.customGrid.flat().some(Boolean)) {
      this._flash('Place at least one spike, block, or orb first.');
      return;
    }
    settings.custom = this.customGrid;
    this.game.customPlay = this.buildCustomLevel();
    this.game.currentLevel = LEVELS.length - 1; // Custom
    settings.level = this.game.currentLevel;
    this.game.reset();
  }

  back() {
    this.els.editor.classList.add('hidden');
    this.game.menu.show();
    // Return focus to the Custom level button that opened the editor.
    const picks = document.querySelectorAll('#levelList .pick');
    picks[picks.length - 1]?.focus();
  }

  // ---- input binding ----------------------------------------------------
  _bindTools() {
    this.els.editorTools.querySelectorAll('.tool').forEach(btn => {
      btn.addEventListener('click', () => {
        this.game.audio.click();
        this.editTool = btn.dataset.tool;
        this.els.editorTools.querySelectorAll('.tool').forEach(b => {
          b.classList.remove('sel');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('sel');
        btn.setAttribute('aria-pressed', 'true');
        this._announceCursor();
      });
    });
  }

  _cellFromEvent(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = this.canvas.width / rect.width;
    const sy = this.canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * sx;
    const my = (e.clientY - rect.top) * sy;
    const c = Math.floor(mx / TILE);
    const r = Math.floor(my / TILE);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return { c, r };
  }

  _paint(cell) {
    if (!cell) return;
    this.cursor = { r: cell.r, c: cell.c };
    if (this.editTool === 'erase') this.customGrid[cell.r][cell.c] = '';
    else this.customGrid[cell.r][cell.c] = this.editTool;
    this.draw();
    this._announceCursor();
  }

  // Screen-reader feedback for keyboard painting (cursor lives only on canvas).
  _announceCursor() {
    const el = document.getElementById('editorStatus');
    if (!el) return;
    const { r, c } = this.cursor;
    const cell = this.customGrid[r][c];
    el.textContent = 'Row ' + (r + 1) + ', column ' + (c + 1) + ': ' +
      (cell ? cell : 'empty') + '. Tool: ' + this.editTool + '.';
  }

  _bindCanvas() {
    this.canvas.addEventListener('mousedown', (e) => { this.painting = true; this._paint(this._cellFromEvent(e)); });
    this.canvas.addEventListener('mousemove', (e) => { if (this.painting) this._paint(this._cellFromEvent(e)); });
    window.addEventListener('mouseup', () => { this.painting = false; });
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault(); this.painting = true; this._paint(this._cellFromEvent(e.touches[0]));
    }, { passive: false });
    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault(); if (this.painting) this._paint(this._cellFromEvent(e.touches[0]));
    }, { passive: false });
    window.addEventListener('touchend', () => { this.painting = false; });
    // Keyboard alternative to painting: arrows move the cursor, Space/Enter paints.
    this.canvas.addEventListener('keydown', (e) => {
      const moves = {
        ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0],
      };
      const move = moves[e.code];
      if (move) {
        e.preventDefault();
        this.cursor.r = Math.min(ROWS - 1, Math.max(0, this.cursor.r + move[0]));
        this.cursor.c = Math.min(COLS - 1, Math.max(0, this.cursor.c + move[1]));
        this.draw();
        this._announceCursor();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this._paint({ ...this.cursor });
      }
    });
  }

  _bindButtons() {
    this.els.playCustom.addEventListener('click', () => this.play());
    this.els.saveCustom.addEventListener('click', () => this.save());
    // Two-step clear: first click arms, second click within 3s clears.
    this.els.clearCustom.addEventListener('click', () => {
      const btn = this.els.clearCustom;
      if (!btn.classList.contains('armed')) {
        btn.classList.add('armed');
        btn.textContent = 'SURE?';
        clearTimeout(this._armTimer);
        this._armTimer = setTimeout(() => {
          btn.classList.remove('armed');
          btn.textContent = 'CLEAR';
        }, 3000);
        return;
      }
      clearTimeout(this._armTimer);
      btn.classList.remove('armed');
      btn.textContent = 'CLEAR';
      this.clear();
      this._flash('Cleared. Press SAVE to keep it cleared.');
    });
    this.els.backEditor.addEventListener('click', () => this.back());
  }

  _flash(t) {
    const h = document.getElementById('editorHint');
    if (!h) return;
    h.textContent = t;
    clearTimeout(this._flashTimer);
    this._flashTimer = setTimeout(() => { h.textContent = this._hintDefault; }, 4000);
  }
}
