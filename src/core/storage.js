/* =========================================================================
 * Jumper — Persistent storage helper
 * Thin, safe wrapper around localStorage with JSON + number helpers.
 * All access to localStorage in the game goes through here so the key
 * names live in one place (config/constants.js -> STORAGE_KEYS).
 * ========================================================================= */

import { STORAGE_KEYS } from '../config/constants.js';

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode / quota) — ignore */
  }
}

export const storage = {
  getNumber(key, fallback = 0) {
    const raw = read(key);
    if (raw === null) return fallback;
    const n = parseInt(raw, 10);
    return Number.isNaN(n) ? fallback : n;
  },

  setNumber(key, value) {
    write(key, String(value));
  },

  getJSON(key, fallback) {
    try {
      const raw = read(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  },

  setJSON(key, value) {
    try {
      write(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }
};

// Convenience accessors bound to the canonical keys.
export const settings = {
  get cube()   { return storage.getNumber(STORAGE_KEYS.cube, 0); },
  set cube(v)  { storage.setNumber(STORAGE_KEYS.cube, v); },

  get level()  { return storage.getNumber(STORAGE_KEYS.level, 0); },
  set level(v) { storage.setNumber(STORAGE_KEYS.level, v); },

  get mode()   { return storage.getNumber(STORAGE_KEYS.mode, 0); },
  set mode(v)  { storage.setNumber(STORAGE_KEYS.mode, v); },

  get best()   { return storage.getNumber(STORAGE_KEYS.best, 0); },
  set best(v)  { storage.setNumber(STORAGE_KEYS.best, v); },

  get custom() { return storage.getJSON(STORAGE_KEYS.custom, null); },
  set custom(v){ storage.setJSON(STORAGE_KEYS.custom, v); },

  get sound() { return storage.getNumber(STORAGE_KEYS.sound, 1) === 1; },
  set sound(v) { storage.setNumber(STORAGE_KEYS.sound, v ? 1 : 0); },

  // Default to still when the OS asks for reduced motion and no saved choice exists.
  get motion() {
    const fallback = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
    return storage.getNumber(STORAGE_KEYS.motion, fallback) === 1;
  },
  set motion(v) { storage.setNumber(STORAGE_KEYS.motion, v ? 1 : 0); }
};
