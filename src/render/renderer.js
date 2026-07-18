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
  }

  draw(game) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    this._background(game);
    this._cameos(game);
    this._blocks(game);
    this._orbs(game);
    this._obstacles(game);
    this._player(game);
    this._particles(game);
    this._hud(game);
    this._banner(game);
    this._egg(game);
  }

  _background(game) {
    const ctx = this.ctx;
    const L = LEVELS[game.currentLevel];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, L.sky[0]);
    g.addColorStop(1, L.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = L.grid;
    ctx.lineWidth = 2;
    for (let x = -game.bgOffset; x < W; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
    }
    for (let y = 0; y < GROUND_Y; y += 80) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    ctx.fillStyle = L.ground;
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.strokeStyle = L.line;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(W, GROUND_Y); ctx.stroke();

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
    const C = CUBES[game.currentCube];
    const M = MODE_DEFS[game.currentMode].id;
    const half = game.player.size / 2;
    ctx.save();
    ctx.translate(game.player.x + half, game.player.y - half);
    ctx.rotate(game.player.rot);
    if (M === 'cube') drawCubeShape(ctx, 0, 0, half, C.color, C.shape);
    else if (M === 'ship') drawShip(ctx, 0, 0, half, C.color);
    else if (M === 'wave') drawWave(ctx, 0, 0, half, C.color);
    else if (M === 'ball') drawBall(ctx, 0, 0, half, C.color);
    else if (M === 'spider') drawSpider(ctx, 0, 0, half, C.color);
    ctx.restore();
  }

  _obstacles(game) {
    const ctx = this.ctx;
    const L = LEVELS[game.currentLevel];
    ctx.fillStyle = L.spike;
    ctx.shadowColor = L.spike;
    ctx.shadowBlur = 10;
    for (const o of game.obstacles) {
      const baseY = o.baseY !== undefined ? o.baseY : GROUND_Y;
      ctx.beginPath();
      ctx.moveTo(o.x, baseY);
      ctx.lineTo(o.x + o.w, baseY);
      ctx.lineTo(o.x + o.w / 2, baseY - o.h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  _orbs(game) {
    const ctx = this.ctx;
    for (const o of game.orbs) {
      const pulse = 1 + Math.sin(o.pulse) * 0.12;
      const r = o.r * pulse;
      ctx.save();
      ctx.shadowColor = '#ffe082';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = 'rgba(255,224,130,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath(); ctx.arc(o.x, o.y, r * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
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
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + game.score, 20, 40);
    ctx.textAlign = 'right';
    ctx.fillText('Best: ' + game.best, W - 20, 40);
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px Segoe UI, sans-serif';
    ctx.fillStyle = '#ffe082';
    ctx.fillText('◆ ' + game.orbsHeld, W / 2, 70);
    if (game.orbsHeld > 0) {
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.fillStyle = 'rgba(255,224,130,0.85)';
      ctx.fillText('click / tap to use orb', W / 2, 88);
    }
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('Level ' + (game.currentLevel + 1) + ' / ' + LEVELS.length + ' — ' +
      LEVELS[game.currentLevel].name + '  [' + MODE_DEFS[game.currentMode].name + ']', W / 2, 36);

    const pw = 300, px = W / 2 - pw / 2, py = 48;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(px, py, pw, 6);
    ctx.fillStyle = LEVELS[game.currentLevel].line;
    ctx.fillRect(px, py, pw * Math.min(1, game.distance / game.levelLen), 6);
    ctx.textAlign = 'left';
  }

  _banner(game) {
    if (game.bannerTimer <= 0) return;
    const ctx = this.ctx;
    ctx.globalAlpha = Math.min(1, game.bannerTimer / 30);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px Segoe UI, sans-serif';
    ctx.shadowColor = LEVELS[game.currentLevel].line;
    ctx.shadowBlur = 20;
    ctx.fillText(game.bannerText, W / 2, H / 2 - 40);
    ctx.shadowBlur = 0;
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
    ctx.shadowColor = '#ffd54f'; ctx.shadowBlur = 16;
    ctx.fillText(game.eggText, W / 2, 120);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
