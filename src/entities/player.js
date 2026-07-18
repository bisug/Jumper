/* =========================================================================
 * Jumper — Player entity
 * Holds player state + mode-specific physics integration. The player does
 * not know about rendering; it only updates its own position/velocity and
 * reports whether it is supported (grounded) so the game can resolve jumps.
 * ========================================================================= */

import {
  GRAVITY, JUMP_V, SHIP_GRAV, SHIP_THRUST, SHIP_MAXV, WAVE_SPD, CEIL_Y, GROUND_Y
} from '../config/constants.js';
import { surfaceAt } from './collision.js';

export class Player {
  constructor() {
    this.size = 38;
    this.reset();
  }

  reset() {
    this.x = 160;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.rot = 0;
    this.onSlope = false;
    this.slopeAngle = 0;
  }

  /**
   * Integrate one physics step.
   * @param {string} modeId   current game mode id
   * @param {number} gravityDir  1 = down, -1 = up
   * @param {boolean} holding    ship/wave thrust/steer held this frame
   * @param {Array} slopes       rideable terrain segments
   * @param {Array} blocks       solid platforms
   * @param {number} orbBoostTimer  remaining wave-mode upward boost frames
   * @returns {number} updated orbBoostTimer
   */
  update(modeId, gravityDir, holding, slopes, blocks, orbBoostTimer) {
    let accel;
    let maxV = Infinity;
    let vyOverride = null;

    if (modeId === 'cube') {
      accel = GRAVITY;
    } else if (modeId === 'ship') {
      accel = holding ? -SHIP_THRUST : SHIP_GRAV;
      maxV = SHIP_MAXV;
    } else if (modeId === 'wave') {
      vyOverride = (holding || orbBoostTimer > 0) ? -WAVE_SPD : WAVE_SPD;
      if (orbBoostTimer > 0) orbBoostTimer--;
    } else if (modeId === 'ball') {
      accel = GRAVITY * gravityDir;
      maxV = SHIP_MAXV; // cap so it can't tunnel through terrain
    } else if (modeId === 'spider') {
      accel = GRAVITY * gravityDir * 1.15;
      maxV = SHIP_MAXV;
    }

    if (vyOverride !== null) {
      this.vy = vyOverride;
    } else {
      this.vy += accel;
      if (maxV !== Infinity) this.vy = Math.max(-maxV, Math.min(maxV, this.vy));
    }
    this.y += this.vy;

    // Ceiling clamp for normal gravity (ship/wave holding thrust can fly up).
    // Cube jump apex (~y=316) never reaches CEIL_Y, so this is safe for all modes.
    if (gravityDir === 1 && this.y < CEIL_Y) {
      this.y = CEIL_Y;
      if (this.vy < 0) this.vy = 0;
    }

    // Support resolution (ground / slopes / ceiling / blocks)
    let supported = false;
    const surf = surfaceAt(this.x + this.size / 2, slopes);
    if (gravityDir === 1 && this.y >= surf.y) {
      this.y = surf.y;
      this.vy = 0;
      supported = true;
      this.onSlope = !!surf.slope;
      this.slopeAngle = surf.angle;
    }
    if (gravityDir === -1 && this.y <= CEIL_Y) {
      this.y = CEIL_Y;
      this.vy = 0;
      supported = true;
      this.onSlope = false;
    }
    if (this.vy * gravityDir >= 0) {
      const pBottom = this.y;
      const pTop = this.y - this.size;
      const pLeft = this.x;
      const pRight = this.x + this.size;
      for (const b of blocks) {
        if (pRight > b.x + 4 && pLeft < b.x + b.w - 4) {
          if (gravityDir === 1 && pBottom >= b.y - 6 && pBottom <= b.y + 14) {
            this.y = b.y;
            this.vy = 0;
            supported = true;
            this.onSlope = false;
            break;
          }
          if (gravityDir === -1 && pTop <= b.y + b.h + 6 && pTop >= b.y + b.h - 14) {
            this.y = b.y + b.h + this.size;
            this.vy = 0;
            supported = true;
            this.onSlope = false;
            break;
          }
        }
      }
    }
    this.onGround = supported;

    // Rotation per mode
    if (modeId === 'cube') {
      if (supported) this.rot = this.onSlope ? this.slopeAngle : 0;
      else this.rot += 0.18;
    } else if (modeId === 'ship') {
      this.rot = this.vy * 0.04;
    } else if (modeId === 'wave') {
      this.rot = holding ? -Math.PI / 4 : Math.PI / 4;
    } else if (modeId === 'ball') {
      this.rot += 0.2 * gravityDir;
    } else if (modeId === 'spider') {
      this.rot += 0.25 * gravityDir;
    }

    return orbBoostTimer;
  }

  /** Trigger a jump from the ground (cube mode). */
  jump() {
    this.vy = JUMP_V;
    this.onGround = false;
  }

  /** Apply an orb boost impulse for the given mode. */
  applyOrbBoost(modeId, gravityDir) {
    if (modeId === 'ship') this.vy = -SHIP_MAXV;
    else if (modeId === 'ball' || modeId === 'spider') this.vy = JUMP_V * 0.92 * gravityDir;
    else if (modeId === 'wave') return 16; // caller sets orbBoostTimer
    else { this.vy = JUMP_V; this.onGround = false; }
    return 0;
  }
}
