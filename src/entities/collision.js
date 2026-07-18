/* =========================================================================
 * Jumper — Collision & terrain geometry
 * Pure geometry helpers: slope surface lookup, point-in-triangle test, and
 * the player-vs-spike hit test. No game state is stored here.
 * ========================================================================= */

import { GROUND_Y } from '../config/constants.js';

/**
 * Surface height (and slope angle) at a given world x.
 * Returns the ground height the player should rest on; defaults to flat
 * GROUND_Y when no slope covers the position.
 *
 * @param {number} px
 * @param {Array} slopes  list of { x1, y1, x2, y2 }
 * @returns {{ y:number, angle:number, slope:object|null }}
 */
export function surfaceAt(px, slopes) {
  for (const s of slopes) {
    if (px >= s.x1 && px <= s.x2) {
      const t = (px - s.x1) / (s.x2 - s.x1);
      return {
        y: s.y1 + (s.y2 - s.y1) * t,
        angle: Math.atan2(s.y2 - s.y1, s.x2 - s.x1),
        slope: s
      };
    }
  }
  return { y: GROUND_Y, angle: 0, slope: null };
}

function sign(p1, p2, p3) {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}

function pointInTriangle(p, a, b, c) {
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

/**
 * Does the player's square overlap spike triangle `s`?
 * The player is treated as a square of side `player.size` whose bottom-left
 * corner is (player.x, player.y - player.size).
 *
 * @param {object} player
 * @param {object} s  spike { x, w, h, baseY }
 */
export function hitsSpike(player, s) {
  const baseY = s.baseY !== undefined ? s.baseY : GROUND_Y;
  const px = player.x;
  const py = player.y - player.size; // top-left of square
  const pSize = player.size;

  const tipX = s.x + s.w / 2;
  const tipY = baseY - s.h;
  const baseL = { x: s.x, y: baseY };
  const baseR = { x: s.x + s.w, y: baseY };

  // Square corners vs triangle (small inset for fairness)
  const inset = 6;
  const corners = [
    { x: px + inset, y: py + inset },
    { x: px + pSize - inset, y: py + inset },
    { x: px + inset, y: py + pSize - inset },
    { x: px + pSize - inset, y: py + pSize - inset }
  ];
  for (const c of corners) {
    if (pointInTriangle(c, baseL, baseR, { x: tipX, y: tipY })) return true;
  }

  // Triangle vertices vs square (so a floating spike poking the cube's middle hits)
  const verts = [baseL, baseR, { x: tipX, y: tipY }];
  for (const v of verts) {
    if (v.x >= px + inset && v.x <= px + pSize - inset &&
        v.y >= py + inset && v.y <= py + pSize - inset) return true;
  }
  return false;
}

/**
 * Circle (orb) vs square (player) overlap test.
 * @returns {boolean}
 */
export function circleHitsSquare(cx, cy, r, sqx, sqy, sqSize) {
  const half = sqSize / 2;
  // Clamp the CIRCLE center into the SQUARE's bounds, then measure the
  // distance from the circle center to that closest point on the square.
  const nx = Math.max(sqx - half, Math.min(cx, sqx + half));
  const ny = Math.max(sqy - half, Math.min(cy, sqy + half));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy <= r * r;
}
