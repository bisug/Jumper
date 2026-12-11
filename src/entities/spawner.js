/* =========================================================================
 * Jumper — Obstacle / pickup spawner
 * Generates spikes, orbs, blocks and slopes for the built-in levels using
 * per-level difficulty parameters. Custom levels bypass this (their content
 * is supplied directly by the editor).
 * ========================================================================= */

import { W, GROUND_Y } from '../config/constants.js';

export class Spawner {
  constructor() {
    this.reset();
  }

  reset() {
    this.spawnTimer = 0;
    this.nextSpawn = 40;
    this.orbTimer = 0;
    this.nextOrb = 120;
    this.blockTimer = 0;
    this.nextBlock = 100;
    this.slopeTimer = 0;
    this.nextSlope = 20;
  }

  /**
   * Advance spawn timers and push new entities into the provided arrays.
   * @param {object} L        level definition
   * @param {number} speed    current scroll speed
   * @param {number} levelIdx current level index (for slope frequency)
   * @param {object} world    { obstacles, orbs, blocks, slopes }
   */
  update(L, speed, levelIdx, world, modeId = 'cube') {
    // Spikes (skip while a low block is entering: spikes under a block
    // the player must land on would be an unavoidable hit)
    this.spawnTimer++;
    if (this.spawnTimer >= this.nextSpawn) {
      const lowBlockNear = world.blocks.some(b => b.x > W - 180 && b.y + b.h > GROUND_Y - 90);
      this.spawnTimer = 0;
      if (lowBlockNear) {
        this.nextSpawn = 30 + Math.random() * 20;
      } else {
        this._spawnObstacle(L, world.obstacles);
        const base = Math.max(40, L.gap - speed * 1.5);
        this.nextSpawn = base + Math.random() * 40;
      }
    }

    // Orbs
    this.orbTimer++;
    if (this.orbTimer >= this.nextOrb) {
      this._spawnOrb(world.orbs, modeId);
      this.orbTimer = 0;
      this.nextOrb = 90 + Math.random() * 120;
    }

    // Blocks (skip while a spike cluster is entering for the same reason)
    this.blockTimer++;
    if (this.blockTimer >= this.nextBlock) {
      const spikeNear = world.obstacles.some(o => o.x > W - 180);
      this.blockTimer = 0;
      if (spikeNear) {
        this.nextBlock = 50;
      } else {
        this._spawnBlock(world.blocks);
        this.nextBlock = 220 + Math.random() * 200;
      }
    }

    // Slopes (more frequent at higher levels)
    this.slopeTimer++;
    if (this.slopeTimer >= this.nextSlope) {
      this._spawnSlope(world.slopes);
      this.slopeTimer = 0;
      this.nextSlope = Math.max(180, 420 - levelIdx * 22) + Math.random() * 200;
    }
  }

  _spawnObstacle(L, obstacles) {
    const count = 1 + Math.floor(Math.random() * L.maxSpikes);
    const spikeW = 34;
    for (let i = 0; i < count; i++) {
      const x = W + i * spikeW;
      obstacles.push({ x, w: spikeW, h: 46, baseY: GROUND_Y });
    }
  }

  _spawnOrb(orbs, modeId) {
    const r = 16;
    // Ground modes: keep orbs within jump reach (~133px above ground).
    // Ship/wave roam the full height, so spread orbs across the playfield.
    const y = (modeId === 'ship' || modeId === 'wave')
      ? 90 + Math.random() * (GROUND_Y - 170)
      : GROUND_Y - 70 - Math.random() * 50;
    orbs.push({ x: W + r, y, r, pulse: Math.random() * Math.PI * 2 });
  }

  _spawnBlock(blocks) {
    const w = 90 + Math.floor(Math.random() * 90);
    const h = 28 + Math.floor(Math.random() * 26);
    const top = GROUND_Y - 60 - Math.floor(Math.random() * 60);
    blocks.push({ x: W, y: top, w, h });
  }

  _spawnSlope(slopes) {
    const up = Math.random() < 0.5;
    const w = 160 + Math.random() * 160;
    const rise = 40 + Math.random() * 70;
    let y1, y2;
    if (up) { y1 = GROUND_Y; y2 = Math.max(140, GROUND_Y - rise); }
    else { y1 = Math.max(140, GROUND_Y - rise); y2 = GROUND_Y; }
    slopes.push({ x1: W, y1, x2: W + w, y2 });
  }
}
