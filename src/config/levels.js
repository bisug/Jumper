/* =========================================================================
 * Jumper — Level definitions
 *
 * Levels 1..10 ramp short/easy -> long/hard:
 *   startSpeed : base scroll speed (slow -> fast)
 *   ramp       : per-frame speed gain (gentle -> steep)
 *   len        : base level length in distance units (short -> long)
 *   gap        : base spawn gap between spike clusters (roomy -> tight)
 *   maxSpikes  : max spikes per cluster (1 -> 4)
 *
 * The final entry is the "Custom" level: its content is supplied at runtime
 * by the level editor (see editor.js / game.js `customPlay`).
 * ========================================================================= */

export const LEVELS = [
  { name: 'Dawn',    sky: ['#1b2350', '#0b0e1a'], grid: 'rgba(77,208,225,0.08)',  ground: '#11162e', line: '#4dd0e1', spike: '#ff5252', startSpeed: 5.5,  ramp: 0.0010,  len: 2600,  gap: 140, maxSpikes: 1, difficulty: 1, desc: 'A calm sunrise warm-up.' },
  { name: 'Sunset',  sky: ['#3a1c4f', '#1a0b2e'], grid: 'rgba(255,138,101,0.10)', ground: '#241033', line: '#ff8a65', spike: '#ff4081', startSpeed: 5.92, ramp: 0.00134, len: 4100,  gap: 131, maxSpikes: 1, difficulty: 2, desc: 'Gentle slopes appear.' },
  { name: 'Forest',  sky: ['#0d3b2e', '#06140f'], grid: 'rgba(105,240,174,0.10)', ground: '#0a241b', line: '#69f0ae', spike: '#ff5252', startSpeed: 6.34, ramp: 0.00168, len: 5600,  gap: 122, maxSpikes: 2, difficulty: 3, desc: 'Twin spikes join the run.' },
  { name: 'Inferno', sky: ['#4a0d0d', '#1a0505'], grid: 'rgba(255,82,82,0.12)',   ground: '#2a0a0a', line: '#ff5252', spike: '#ffd54f', startSpeed: 6.76, ramp: 0.00202, len: 7100,  gap: 113, maxSpikes: 2, difficulty: 4, desc: 'The heat turns up.' },
  { name: 'Ocean',   sky: ['#06283d', '#021019'], grid: 'rgba(64,196,255,0.10)',  ground: '#062033', line: '#40c4ff', spike: '#ff8a65', startSpeed: 7.18, ramp: 0.00236, len: 8600,  gap: 104, maxSpikes: 3, difficulty: 5, desc: 'Triple spikes, deeper dives.' },
  { name: 'Candy',   sky: ['#4a1033', '#26081f'], grid: 'rgba(255,128,200,0.10)', ground: '#2a1030', line: '#ff80c8', spike: '#7c4dff', startSpeed: 7.60, ramp: 0.00270, len: 10100, gap: 95,  maxSpikes: 3, difficulty: 6, desc: 'Sweet but unforgiving.' },
  { name: 'Toxic',   sky: ['#1a2e0d', '#0a1405'], grid: 'rgba(174,255,77,0.10)',  ground: '#16280a', line: '#aaff4d', spike: '#ff5252', startSpeed: 8.02, ramp: 0.00304, len: 11600, gap: 86,  maxSpikes: 3, difficulty: 7, desc: 'Hazard haze thickens.' },
  { name: 'Frost',   sky: ['#0d2438', '#06121f'], grid: 'rgba(180,230,255,0.10)', ground: '#0e2030', line: '#b4e6ff', spike: '#ff7eb6', startSpeed: 8.44, ramp: 0.00338, len: 13100, gap: 77,  maxSpikes: 4, difficulty: 8, desc: 'Quad spikes on ice.' },
  { name: 'Volt',    sky: ['#2a2a0d', '#141400'], grid: 'rgba(255,235,77,0.10)',  ground: '#222200', line: '#ffeb4d', spike: '#ff5252', startSpeed: 8.86, ramp: 0.00372, len: 14600, gap: 68,  maxSpikes: 4, difficulty: 9, desc: 'Electric and relentless.' },
  { name: 'Void',    sky: ['#1a0d2e', '#0a0518'], grid: 'rgba(179,136,255,0.10)', ground: '#160a26', line: '#b388ff', spike: '#69f0ae', startSpeed: 9.28, ramp: 0.00406, len: 16100, gap: 59,  maxSpikes: 4, difficulty: 10, desc: 'The final abyss.' },
  { name: 'Custom',  sky: ['#10243a', '#06121f'], grid: 'rgba(120,200,255,0.10)', ground: '#0e1c2e', line: '#7cc4ff', spike: '#ff7eb6', startSpeed: 6.5, ramp: 0.002, len: 6000, gap: 120, maxSpikes: 2, custom: true, difficulty: 0, desc: 'Your own creation.' }
];

// Index of the last built-in level (Custom is always last).
export const LAST_BUILTIN = LEVELS.length - 2;

export function isCustomLevel(index) {
  return !!LEVELS[index]?.custom;
}
