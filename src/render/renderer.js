/* =========================================================================
 * Jumper — Renderer
 * Stateless-ish drawing of the whole scene each frame. The renderer reads
 * from the Game instance (passed in) and paints to the 2D context. It owns
 * no game logic.
 * ========================================================================= */

import { W, H, GROUND_Y } from '../config/constants.js';
import { LEVELS } from '../config/levels.js';
import { CUBES } from '../config/cubes.js';
import { MODES as MODE_DEFS } from '../config/modes.js';
import {
  drawCubeShape, drawShip, drawWave, drawBall, drawSpider
} from './shapes.js';
import { CAMEO_DRAW } from './cameos.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    // Offscreen caches so we never re-trace/re-fill static art every frame.
    this._bgCache = {};        // static sky+ground+ground-line per level
    this._vignetteCanvas = this._buildVignetteCanvas(); // constant, built once
    this._playerCache = {};    // avatar per (cube,mode) key
    this._frame = 0;
    this._hudLabel = '';
    this._hudKey = '';
  }

  _offscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Pre-render the constant vignette once to an offscreen canvas (filling a
  // radial gradient every frame is surprisingly costly).
  _buildVignetteCanvas() {
    const c = this._offscreen(W, H);
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    return c;
  }

  // Pre-render the static part of the background (sky + ground + ground line)
  // once per level; only the scrolling grid + slopes are drawn live.
  _buildStaticBg(L) {
    const c = this._offscreen(W, H);
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, L.sky[0]);
    sky.addColorStop(1, L.sky[1]);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = L.ground;
    g.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    g.strokeStyle = L.line;
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, GROUND_Y); g.lineTo(W, GROUND_Y); g.stroke();
    return c;
  }

  // Pre-render the player avatar once per (cube,mode); each frame we just
  // blit it with a rotation instead of re-tracing the shape paths.
  _getPlayerCanvas(cube, mode, size) {
    const key = cube + '_' + mode;
    let c = this._playerCache[key];
    if (c) return c;
    const pad = 12;
    const S = size + pad * 2;
    c = this._offscreen(S, S);
    const g = c.getContext('2d');
    const half = size / 2;
    const C = CUBES[cube];
    if (mode === 'cube') drawCubeShape(g, S / 2, S / 2, half, C.color, C.shape);
    else if (mode === 'ship') drawShip(g, S / 2, S / 2, half, C.color);
    else if (mode === 'wave') drawWave(g, S / 2, S / 2, half, C.color);
    else if (mode === 'ball') drawBall(g, S / 2, S / 2, half, C.color);
    else if (mode === 'spider') drawSpider(g, S / 2, S / 2, half, C.color);
    this._playerCache[key] = c;
    return c;
  }

  draw(game) {
    // The canvas is hidden behind the menu/editor DOM — skip the whole
    // scene redraw (the biggest single cost) when it isn't visible.
    if (game.state === 'menu' || game.state === 'editor') return;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    // Screen shake (decays in Game.loop)
    ctx.save();
    if (game.shake > 0.4) {
      const s = game.shake;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }

    this._background(game);
    this._cameos(game);
    this._blocks(game);
    this._orbs(game);
    this._obstacles(game);
    this._player(game);
    this._particles(game);
    ctx.drawImage(this._vignetteCanvas, 0, 0);
    ctx.restore();

    // Full-screen flash (damage / level-up)
    if (game.flash > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.7, game.flash);
      ctx.fillStyle = game.flashColor;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Pause dim
    if (game.state === 'paused') {
      ctx.save();
      ctx.fillStyle = 'rgba(6,10,22,0.35)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    this._hud(game);
    this._banner(game);
    this._egg(game);
  }

  _background(game) {
    const ctx = this.ctx;
    const L = LEVELS[game.currentLevel];

    // Static sky+ground (cached per level) — blit instead of re-fill.
    let bg = this._bgCache[game.currentLevel];
    if (!bg) { bg = this._buildStaticBg(L); this._bgCache[game.currentLevel] = bg; }
    ctx.drawImage(bg, 0, 0);

    // Grid lines — batched into a single path (one stroke instead of ~17)
    ctx.strokeStyle = L.grid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -game.bgOffset; x < W; x += 80) {
      ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y);
    }
    for (let y = 0; y < GROUND_Y; y += 80) {
      ctx.moveTo(0, y); ctx.lineTo(W, y);
    }
    ctx.stroke();

    for (const s of game.slopes) {
      ctx.fillStyle = L.ground;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.lineTo(s.x2, H);
      ctx.lineTo(s.x1, H);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = L.line;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
    }
  }

  _player(game) {
    const ctx = this.ctx;
    const M = MODE_DEFS[game.currentMode].id;
    const half = game.player.size / 2;
    const size = game.player.size;
    const img = this._getPlayerCanvas(game.currentCube, M, size);
    const pad = 12;
    ctx.save();
    ctx.translate(game.player.x + half, game.player.y - half);
    ctx.rotate(game.player.rot);
    // Blit the pre-rendered avatar (centered on the padded canvas).
    ctx.drawImage(img, -half - pad, -half - pad);
    ctx.restore();
  }

  _obstacles(game) {
    const ctx = this.ctx;
    const L = LEVELS[game.currentLevel];
    ctx.fillStyle = L.spike;
    for (const o of game.obstacles) {
      const baseY = o.baseY !== undefined ? o.baseY : GROUND_Y;
      ctx.beginPath();
      ctx.moveTo(o.x, baseY);
      ctx.lineTo(o.x + o.w, baseY);
      ctx.lineTo(o.x + o.w / 2, baseY - o.h);
      ctx.closePath();
      ctx.fill();
    }
  }

  _orbs(game) {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(255,224,130,0.9)';
    ctx.fillStyle = '#ffe082';
    ctx.lineWidth = 3;
    // Batch all ring strokes into one path and all inner fills into another,
    // so N orbs cost 2 draw calls instead of 2N.
    ctx.beginPath();
    for (const o of game.orbs) {
      const r = o.r * (1 + Math.sin(o.pulse) * 0.12);
      ctx.moveTo(o.x + r, o.y);
      ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.beginPath();
    for (const o of game.orbs) {
      const r = o.r * (1 + Math.sin(o.pulse) * 0.12) * 0.55;
      ctx.moveTo(o.x + r, o.y);
      ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  _blocks(game) {
    const ctx = this.ctx;
    const L = LEVELS[game.currentLevel];
    for (const b of game.blocks) {
      ctx.fillStyle = L.ground;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = L.line;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + b.w, b.y); ctx.stroke();
    }
  }

  _particles(game) {
    const ctx = this.ctx;
    for (const p of game.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  _cameos(game) {
    const ctx = this.ctx;
    for (const c of game.cameos) {
      const draw = CAMEO_DRAW[c.name];
      if (draw) draw(ctx, c.x, c.y, c.t);
    }
  }

  _hud(game) {
    const ctx = this.ctx;
    // Score (top-left)
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.fillText('SCORE', 22, 28);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px Segoe UI, sans-serif';
    ctx.fillText(String(game.score), 22, 58);

    // Best (top-right)
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.fillText('BEST', W - 22, 28);
    ctx.fillStyle = '#ffe082';
    ctx.font = 'bold 30px Segoe UI, sans-serif';
    ctx.fillText(String(game.best), W - 22, 58);

    // Orb charge (center)
    ctx.textAlign = 'center';
    if (game.orbsHeld > 0) {
      const pulse = 1 + Math.sin(game.frame * 0.12) * 0.08;
      ctx.save();
      ctx.translate(W / 2, 44);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffe082';
      ctx.font = 'bold 26px Segoe UI, sans-serif';
      ctx.fillText('◆ ' + game.orbsHeld, 0, 0);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,224,130,0.85)';
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.fillText('click / tap to use orb', W / 2, 66);
    }

    // Level label + progress bar
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = 'bold 16px Segoe UI, sans-serif';
    ctx.fillText('Level ' + (game.currentLevel + 1) + ' / ' + LEVELS.length + ' — ' +
      LEVELS[game.currentLevel].name + '  [' + MODE_DEFS[game.currentMode].name + ']', W / 2, 92);

    const pw = 320, px = W / 2 - pw / 2, py = 102;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    this._roundRect(ctx, px, py, pw, 7, 4); ctx.fill();
    ctx.fillStyle = LEVELS[game.currentLevel].line;
    const prog = Math.max(0, Math.min(1, game.distance / game.levelLen));
    if (prog > 0) { this._roundRect(ctx, px, py, pw * prog, 7, 4); ctx.fill(); }

    // Pause hint (bottom-right)
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.fillText('ESC / P to pause', W - 22, H - 18);
    ctx.textAlign = 'left';
  }

  _roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  _banner(game) {
    if (game.bannerTimer <= 0) return;
    const ctx = this.ctx;
    ctx.globalAlpha = Math.min(1, game.bannerTimer / 30);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px Segoe UI, sans-serif';
    ctx.fillText(game.bannerText, W / 2, H / 2 - 40);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  _egg(game) {
    if (game.eggTimer <= 0) return;
    const ctx = this.ctx;
    ctx.globalAlpha = Math.min(1, game.eggTimer / 30);
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px Segoe UI, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(game.eggText, W / 2, 120);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
