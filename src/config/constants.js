/* =========================================================================
 * Jumper — Game configuration & constants
 * Central place for tunable values shared across modules.
 * ========================================================================= */

// Logical resolution (game world). The canvas is scaled to fit the window
// while keeping this fixed internal coordinate system.
export const W = 960;
export const H = 540;

// Ground line (top of the floor strip)
export const GROUND_Y = H - 90; // 450

// Core physics
export const GRAVITY = 0.9;
export const JUMP_V = -15.5;

// Mode-specific physics
export const SHIP_GRAV = 0.45;    // downward pull when not thrusting
export const SHIP_THRUST = 0.85;  // upward accel while holding
export const SHIP_MAXV = 9;       // vertical speed cap
export const WAVE_SPD = 4.6;      // constant diagonal speed
export const CEIL_Y = 38;         // cube bottom when resting on the ceiling

// Custom level editor grid
export const TILE = 30;
export const COLS = 64;
export const ROWS = Math.floor(GROUND_Y / TILE); // 15

// localStorage keys (single source of truth)
export const STORAGE_KEYS = {
  cube: 'jumper_cube',
  level: 'jumper_level',
  mode: 'jumper_mode',
  best: 'jumper_best',
  custom: 'jumper_custom',
  sound: 'jumper_sound',
  motion: 'jumper_motion'
};
