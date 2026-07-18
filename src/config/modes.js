/* =========================================================================
 * Jumper — Game modes
 * id is used throughout the engine to branch physics & input behaviour.
 * ========================================================================= */

export const MODES = [
  { id: 'cube',   name: 'Cube' },
  { id: 'ship',   name: 'Ship' },
  { id: 'wave',   name: 'Wave' },
  { id: 'ball',   name: 'Ball' },
  { id: 'spider', name: 'Spider' }
];

// Per-mode control hints shown in the menu.
export const MODE_HINTS = {
  cube:   'SPACE / CLICK / TAP to jump',
  ship:   'HOLD SPACE / CLICK to fly up',
  wave:   'HOLD SPACE / CLICK to steer up',
  ball:   'TAP to flip gravity',
  spider: 'TAP to flip gravity (teleports)'
};

export function modeHint(id) {
  return MODE_HINTS[id] || 'SPACE / CLICK / TAP';
}
