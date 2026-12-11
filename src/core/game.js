/* =========================================================================
 * Jumper — Game (core controller)
 *
 * Owns all mutable game state and the per-frame update loop. It coordinates
 * the Player, Spawner, Renderer, Menu and Editor modules. Rendering and
 * input are delegated to their respective modules; this class focuses on
 * game rules (state machine, scoring, collisions, level progression).
 * ========================================================================= */

import {
  W, GROUND_Y, CEIL_Y
} from '../config/constants.js';
import { LEVELS, LAST_BUILTIN, isCustomLevel } from '../config/levels.js';
import { MODES } from '../config/modes.js';
import { CUBES } from '../config/cubes.js';
import { settings } from '../core/storage.js';
import { AudioManager } from '../core/audio.js';
import { Player } from '../entities/player.js';
import { Spawner } from '../entities/spawner.js';
import { hitsSpike, surfaceAt, circleHitsSquare } from '../entities/collision.js';
import { Renderer } from '../render/renderer.js';
import { Menu } from '../ui/menu.js';
import { Editor } from '../ui/editor.js';
import { Overlays } from '../ui/overlays.js';
import { randomEggMessage, randomEggChar } from '../config/eggs.js';

export class Game {
  constructor(ctx, els) {
    this.ctx = ctx;
    this.els = els;

    // Selections (loaded from storage, clamped to valid ranges)
    this.currentCube = this._clamp(settings.cube, CUBES.length);
    this.currentLevel = this._clamp(settings.level, LEVELS.length);
    this.currentMode = this._clamp(settings.mode, MODES.length);

    this.player = new Player();
    this.spawner = new Spawner();
    this.renderer = new Renderer(ctx);
    this.audio = new AudioManager(settings.sound);
    this.overlays = new Overlays(els);

    // State machine: 'menu' | 'playing' | 'paused' | 'dead' | 'editor'
    this.state = 'menu';
    this._canvasInteractive = false;
    this._jumpBuffer = 0;
    this._coyote = 0;
    this._lastT = undefined;
    this._acc = 0;
    this.gravityDir = 1;
    this.holding = false;

    // World entities
    this.obstacles = [];
    this.orbs = [];
    this.blocks = [];
    this.slopes = [];
    this.particles = [];
    this.cameos = [];

    // Run state
    this.speed = 6;
    this.distance = 0;
    this.score = 0;
    this.best = settings.best;
    this.levelLen = 4000;
    this.baseLen = 4000;
    this.bgOffset = 0;
    this.frame = 0;
    this.bannerTimer = 0;
    this.bannerText = '';
    this.customPlay = null;
    this.orbsHeld = 0;
    this.orbBoostTimer = 0;
    this.eggText = '';
    this.eggTimer = 0;

    // Juice
    this.shake = 0;
    this.flash = 0;
    this.flashColor = '#fff';

    // UI modules
    this.menu = new Menu(this, els, () => this.editor.open());
    this.editor = new Editor(this, els);
  }

  // The canvas is inert whenever a menu, editor or dialog owns the screen,
  // and interactive (with focus) only while playing.
  _setCanvasInteractive(on) {
    if (!this.els.gameCanvas || on === this._canvasInteractive) return;
    this._canvasInteractive = on;
    this.els.gameCanvas.inert = !on;
  }

  _focusGameCanvas() {
    this._setCanvasInteractive(true);
    this.els.gameCanvas?.focus({ preventScroll: true });
  }

  // Persist best score whenever a run ends for any reason (death, win,
  // level complete, quitting to menu) so progress is never lost.
  _bankBest() {
    if (this.score > this.best) this.best = this.score;
    settings.best = this.best;
  }

  _clamp(v, len) {
    v = v | 0;
    return v >= 0 && v < len ? v : 0;
  }

  // ---- lifecycle --------------------------------------------------------
  reset() {
    const L = LEVELS[this.currentLevel];
    const isCustom = isCustomLevel(this.currentLevel) && this.customPlay;

    this.player.reset();
    this.speed = L.startSpeed;
    this.distance = 0;
    this.score = 0;
    this.obstacles = isCustom ? this.customPlay.obs.slice() : [];
    this.orbs = isCustom ? this.customPlay.orbsL.slice() : [];
    this.blocks = isCustom ? this.customPlay.blocksL.slice() : [];
    this.slopes = [];
    this.particles = [];
    this.cameos = [];
    this.spawner.reset();
    this.player.onSlope = false;
    this.player.slopeAngle = 0;
    this.orbsHeld = 0;
    this.orbBoostTimer = 0;
    this.eggText = '';
    this.eggTimer = 0;
    this.shake = 0;
    this.flash = 0;
    this.baseLen = isCustom ? this.customPlay.endX : L.len;
    this.levelLen = this.baseLen;
    this.gravityDir = 1;
    this.holding = false;
    this._jumpBuffer = 0;
    this._coyote = 0;
    this.bannerText = 'LEVEL ' + (this.currentLevel + 1) + ' — ' + L.name +
      '  [' + MODES[this.currentMode].name + ']';
    this.bannerTimer = 110;
    this.state = 'playing';
    this.els.menu.classList.add('hidden');
    this.els.editor.classList.add('hidden');
    this.overlays.hide();
    this._focusGameCanvas();
  }

  // ---- input handlers ---------------------------------------------------
  onPress() {
    this.audio.resume();
    if (this.state === 'menu' || this.state === 'dead') { this.reset(); return; }
    if (this.state === 'paused') { this.resume(); return; }
    if (this.state !== 'playing') return;
    const M = MODES[this.currentMode].id;
    if (M === 'cube') {
      if (this.player.onGround || this._coyote > 0) {
        this.player.jump(); this.audio.jump();
        this._coyote = 0; this._jumpBuffer = 0;
      } else {
        this._tryUseOrb();
        this._jumpBuffer = 7; // late tap hops on landing instead of being eaten
      }
    } else if (M === 'ball' || M === 'spider') {
      this._flipGravity();
      this.audio.flip();
      this._tryUseOrb();
    } else if (M === 'ship' || M === 'wave') {
      this.holding = true;
      this._tryUseOrb();
    }
  }

  onRelease() {
    this.holding = false;
  }

  togglePause() {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.holding = false;
    this.overlays.showPause(
      () => this.resume(),
      () => this.quitToMenu()
    );
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.overlays.hide();
    this._focusGameCanvas();
  }

  quitToMenu() {
    this._bankBest();
    this.state = 'menu';
    this._setCanvasInteractive(false);
    this.overlays.hide();
    this.els.menu.classList.remove('hidden');
    this.els.editor.classList.add('hidden');
    this.menu.updateSummaries();
    this.els.startBtn?.focus({ preventScroll: true });
  }

  _flipGravity() {
    this.gravityDir *= -1;
    const M = MODES[this.currentMode].id;
    if (M === 'spider') {
      this.player.y = (this.gravityDir === 1) ? GROUND_Y : CEIL_Y;
      this.player.vy = 0;
    } else if (M === 'ball') {
      // Reset momentum so velocity doesn't compound across flips (tunneling risk).
      this.player.vy = 0;
    }
  }

  _tryUseOrb() {
    if (this.state !== 'playing' || this.orbsHeld <= 0) return;
    this.orbsHeld--;
    const M = MODES[this.currentMode].id;
    const boost = this.player.applyOrbBoost(M, this.gravityDir);
    if (M === 'wave') this.orbBoostTimer = boost;
    this._spawnParticles(
      this.player.x + this.player.size / 2,
      this.player.y - this.player.size / 2,
      '#ffe082'
    );
    this.audio.boost();
    if (Math.random() < 0.3) this._showEgg(randomEggMessage());
  }

  // ---- main update ------------------------------------------------------
  update() {
    if (this.state !== 'playing') return;
    const L = LEVELS[this.currentLevel];
    const isCustom = isCustomLevel(this.currentLevel) && this.customPlay;

    // Difficulty ramp. Speed is capped so long runs stay playable and the
    // level can actually be completed (see _completeLevel).
    this.speed += L.ramp;
    if (this.speed > 16) this.speed = 16;
    this.distance += this.speed;
    this.score = Math.floor(this.distance / 10);
    if (!isCustom) this.levelLen = this.baseLen + this.score * 6;

    // Player physics
    this.orbBoostTimer = this.player.update(
      MODES[this.currentMode].id, this.gravityDir, this.holding,
      this.slopes, this.blocks, this.orbBoostTimer
    );

    // Jump buffer + coyote time (cube mode only)
    if (MODES[this.currentMode].id === 'cube') {
      if (this.player.onGround) {
        this._coyote = 6;
        if (this._jumpBuffer > 0) {
          this._jumpBuffer = 0;
          this._coyote = 0;
          this.player.jump();
          this.audio.jump();
        }
      } else if (this._coyote > 0) {
        this._coyote--;
      }
      if (this._jumpBuffer > 0) this._jumpBuffer--;
    }

    // Spawning (custom levels use pre-built content)
    if (!isCustom) {
      this.spawner.update(L, this.speed, this.currentLevel, {
        obstacles: this.obstacles,
        orbs: this.orbs,
        blocks: this.blocks,
        slopes: this.slopes
      }, MODES[this.currentMode].id);
    }

    // Move obstacles (non-custom spikes ride the slope surface)
    const hasSlopes = this.slopes.length > 0;
    for (const o of this.obstacles) {
      o.x -= this.speed;
      if (!isCustom && hasSlopes) o.baseY = surfaceAt(o.x + o.w / 2, this.slopes).y;
    }
    this.obstacles = this.obstacles.filter(o => o.x + o.w > -10);

    // Move orbs
    for (const o of this.orbs) { o.x -= this.speed; o.pulse += 0.12; }
    this.orbs = this.orbs.filter(o => o.x + o.r > -10);

    // Move blocks
    for (const b of this.blocks) b.x -= this.speed;
    this.blocks = this.blocks.filter(b => b.x + b.w > -10);

    // Move slopes
    for (const s of this.slopes) { s.x1 -= this.speed; s.x2 -= this.speed; }
    this.slopes = this.slopes.filter(s => s.x2 > -20);

    // Easter eggs
    if (Math.random() < 0.0012) {
      this._showEgg(randomEggMessage());
      if (Math.random() < 0.5) this._spawnCameo();
    }
    for (const c of this.cameos) { c.x -= (this.speed * 0.7 + 2); c.t++; }
    this.cameos = this.cameos.filter(c => c.x > -50);

    // Collision with spikes
    for (const o of this.obstacles) {
      if (hitsSpike(this.player, o)) { this._die(); break; }
    }
    if (this.state !== 'playing') return;

    // Collision with orbs -> charge
    const cx = this.player.x + this.player.size / 2;
    const cy = this.player.y - this.player.size / 2;
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      if (circleHitsSquare(o.x, o.y, o.r, cx, cy, this.player.size)) {
        this.orbs.splice(i, 1);
        this.orbsHeld++;
        this._spawnParticles(o.x, o.y, '#ffe082');
        this.audio.orb();
      }
    }

    // Particles
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.3; p.life -= 0.03;
    }
    this.particles = this.particles.filter(p => p.life > 0);

    this.bgOffset = (this.bgOffset + this.speed) % 80;
    if (this.bannerTimer > 0) this.bannerTimer--;

    // Level completion
    if (this.distance >= this.levelLen) this._completeLevel();
  }

  _completeLevel() {
    const isCustom = isCustomLevel(this.currentLevel) && this.customPlay;
    if (isCustom) {
      this._endRun('LEVEL COMPLETE!');
      return;
    }
    if (this.currentLevel >= LAST_BUILTIN) {
      this._endRun('YOU BEAT ALL LEVELS!');
      return;
    }
    // Advance to next level
    this._bankBest();
    this.currentLevel = this.currentLevel + 1;
    settings.level = this.currentLevel;
    this.distance = 0;
    this.obstacles = [];
    this.orbs = [];
    this.blocks = [];
    this.slopes = [];
    this.spawner.reset();
    // Full reset of player + run state so the next level starts clean
    // (otherwise a flipped-gravity ball/spider would start mid-air and die instantly).
    this.player.reset();
    this.gravityDir = 1;
    this.holding = false;
    this._jumpBuffer = 0;
    this._coyote = 0;
    this.orbsHeld = 0;
    this.orbBoostTimer = 0;
    const NL = LEVELS[this.currentLevel];
    this.speed = NL.startSpeed;
    this.baseLen = NL.len;
    this.levelLen = this.baseLen;
    this.bannerText = 'LEVEL COMPLETE! LEVEL ' + (this.currentLevel + 1) + ' — ' + NL.name;
    this.bannerTimer = 110;
    this.audio.level();
    this._flashScreen(NL.line, 0.5);
  }

  _die() {
    this.state = 'dead';
    const isBest = this.score > this.best;
    this._bankBest();
    this.cameos = [];
    this._spawnParticles(
      this.player.x + this.player.size / 2,
      this.player.y - this.player.size / 2,
      CUBES[this.currentCube].color
    );
    this.audio.die();
    this.shake = 16;
    this._flashScreen('#ff3b3b', 0.6);
    this.overlays.showResult({
      title: 'GAME OVER',
      score: this.score,
      best: this.best,
      isBest,
      onRetry: () => this.reset(),
      onMenu: () => this.quitToMenu()
    });
  }

  _endRun(title) {
    this.state = 'dead';
    const isBest = this.score > this.best;
    this._bankBest();
    this.audio.win();
    this._flashScreen('#69f0ae', 0.5);
    this.overlays.showResult({
      title,
      score: this.score,
      best: this.best,
      isBest,
      onRetry: () => this.reset(),
      onMenu: () => this.quitToMenu()
    });
  }

  // ---- effects ----------------------------------------------------------
  _spawnParticles(x, y, color) {
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 9 - 2,
        life: 1,
        size: 2 + Math.random() * 3,
        color: color || '#ffd54f'
      });
    }
  }

  _showEgg(text) {
    this.eggText = text;
    this.eggTimer = 150;
    if (this.overlays) this.overlays.toast(text);
  }

  _flashScreen(color, amount) {
    if (!settings.motion) return;
    this.flashColor = color;
    this.flash = Math.max(this.flash, amount);
  }

  _spawnCameo() {
    const name = randomEggChar();
    this.cameos.push({ name, x: W + 40, y: 60 + Math.random() * (GROUND_Y - 140), t: 0 });
  }

  // ---- frame ------------------------------------------------------------
  // Fixed timestep: simulation always advances at 60 steps/sec regardless
  // of display refresh rate (120Hz/144Hz screens must not run the game
  // fast). Rendering happens once per rAF; catch-up steps are capped and
  // any backlog is dropped instead of spiraling after a tab switch.
  loop(timestamp) {
    if (timestamp === undefined) timestamp = performance.now();
    if (this._lastT === undefined) this._lastT = timestamp;
    let elapsed = timestamp - this._lastT;
    this._lastT = timestamp;
    if (elapsed > 250) elapsed = 250;
    if (elapsed < 0) elapsed = 0;
    this._acc += elapsed;
    const STEP = 1000 / 60;
    let steps = 0;
    while (this._acc >= STEP && steps < 5) {
      this.update();
      this.frame++;
      if (this.eggTimer > 0) this.eggTimer--;
      if (this.shake > 0) this.shake *= 0.86;
      if (!settings.motion) this.shake = 0;
      if (this.flash > 0) this.flash = Math.max(0, this.flash - 0.04);
      this._acc -= STEP;
      steps++;
    }
    if (steps === 5) this._acc = 0;
    this.renderer.draw(this);
    this._syncPauseBtn();
    requestAnimationFrame((t) => this.loop(t));
  }

  // Toggle the pause button only when its visibility actually changes
  // (avoids per-frame DOM writes / layout thrash).
  _syncPauseBtn() {
    // Hidden while paused: the dialog behind it owns focus then.
    const show = this.state === 'playing';
    if (show === this._pauseBtnShown) return;
    this._pauseBtnShown = show;
    this._setCanvasInteractive(show);
    if (this.els.pauseBtn) this.els.pauseBtn.classList.toggle('hidden', !show);
  }
}
