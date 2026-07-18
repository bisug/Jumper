/* =========================================================================
 * Jumper — Game modes
 * id is used throughout the engine to branch physics & input behaviour.
 * ========================================================================= */

export const MODES = [
  { id: 'cube',   name: 'Cube',   desc: 'Classic jump. Tap to leap over spikes.' },
  { id: 'ship',   name: 'Ship',   desc: 'Hold to fly upward, release to fall.' },
  { id: 'wave',   name: 'Wave',   desc: 'Hold to steer up a constant diagonal.' },
  { id: 'ball',   name: 'Ball',   desc: 'Tap to flip gravity. Rolls and bounces.' },
  { id: 'spider', name: 'Spider', desc: 'Tap to flip gravity — teleports between surfaces.' }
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

export function modeDesc(id) {
  const m = MODES.find(x => x.id === id);
  return m ? m.desc : '';
}
