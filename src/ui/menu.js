/* =========================================================================
 * Jumper — Menu UI
 * Builds the level / mode / cube pickers (rich chips with descriptions) and
 * the sound / motion toggles. Selection updates the Game's current
 * selections and persists them.
 * ========================================================================= */

import { LEVELS } from '../config/levels.js';
import { CUBES } from '../config/cubes.js';
import { MODES, modeHint, modeDesc } from '../config/modes.js';
import { settings } from '../core/storage.js';

export class Menu {
  /**
   * @param {object} game        Game instance (holds current selections)
   * @param {object} els         DOM elements
   * @param {() => void} onOpenEditor  called when the Custom level is picked
   */
  constructor(game, els, onOpenEditor) {
    this.game = game;
    this.els = els;
    this.onOpenEditor = onOpenEditor;
    // Sections are native <details>/<summary> (index.html): no wiring here.
    this.build();
  }

  build() {
    this._buildLevels();
    this._buildModes();
    this._buildCubes();
    this._buildToggles();
    this.updateModeHint();
    this.updateSummaries();
  }

  // Rebuilding replaces the clicked button; put focus on its replacement.
  _refocus(listEl, i) {
    const next = listEl.children[i];
    if (next) next.focus();
  }

  updateSummaries() {
    const bestEl = document.getElementById('bestScore');
    if (bestEl) bestEl.textContent = settings.best;
    const L = LEVELS[this.game.currentLevel];
    const M = MODES[this.game.currentMode];
    const C = CUBES[this.game.currentCube];
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set('levelSummary', L ? L.name : '');
    set('modeSummary', M ? M.name : '');
    set('cubeSummary', C ? C.name : '');
    set('settingsSummary', (settings.sound ? 'Sound on' : 'Sound off') + ' · ' + (settings.motion ? 'Motion on' : 'Motion off'));
  }

  _buildLevels() {
    const c = this.els.levelList;
    c.innerHTML = '';
    LEVELS.forEach((L, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      // Custom opens the editor instead of selecting, so it never carries
      // the selected look/state; the LEVEL summary names it when active.
      b.className = 'pick' + (i === this.game.currentLevel && !L.custom ? ' sel' : '') + (L.custom ? ' custom' : '');
      b.setAttribute('aria-pressed', String(i === this.game.currentLevel && !L.custom));
      b.style.setProperty('--pick-line', L.line);
      const stars = L.custom ? '' :
        '<span class="stars" aria-hidden="true">' + '★'.repeat(L.difficulty) + '☆'.repeat(10 - L.difficulty) + '</span>' +
        '<span class="visually-hidden">Difficulty ' + L.difficulty + ' of 10.</span>';
      b.innerHTML =
        '<span class="pick-name">' + L.name + '</span>' +
        (L.desc ? '<span class="pick-desc">' + L.desc + '</span>' : '') +
        stars;
      b.onclick = () => {
        this.game.audio.click();
        if (L.custom) { this.onOpenEditor(); return; }
        this.game.currentLevel = i;
        settings.level = i;
        this.build();
        this.updateSummaries();
        this._refocus(c, i);
      };
      c.appendChild(b);
    });
  }

  _buildModes() {
    const c = this.els.modeList;
    c.innerHTML = '';
    MODES.forEach((M, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick' + (i === this.game.currentMode ? ' sel' : '');
      b.setAttribute('aria-pressed', String(i === this.game.currentMode));
      b.innerHTML =
        '<span class="pick-name">' + M.name + '</span>' +
        '<span class="pick-desc">' + M.desc + '</span>';
      b.onclick = () => {
        this.game.audio.click();
        this.game.currentMode = i;
        settings.mode = i;
        this.build();
        this.updateModeHint();
        this.updateSummaries();
        this._refocus(c, i);
        if (this.game.state === 'editor') this.game.editor.draw();
      };
      c.appendChild(b);
    });
  }

  _buildCubes() {
    const c = this.els.cubeList;
    c.innerHTML = '';
    CUBES.forEach((C, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick cube' + (i === this.game.currentCube ? ' sel' : '');
      b.setAttribute('aria-pressed', String(i === this.game.currentCube));
      b.innerHTML =
        '<span class="swatch" aria-hidden="true"></span>' +
        '<span class="pick-name">' + C.name + '</span>';
      b.querySelector('.swatch').style.setProperty('--swatch', C.color);
      b.onclick = () => {
        this.game.audio.click();
        this.game.currentCube = i;
        settings.cube = i;
        this.build();
        this.updateSummaries();
        this._refocus(c, i);
        if (this.game.state === 'editor') this.game.editor.draw();
      };
      c.appendChild(b);
    });
  }

  _buildToggles() {
    const c = this.els.toggleList;
    if (!c) return;
    // Mirror the Motion setting onto <html> so CSS animation also stops.
    document.documentElement.classList.toggle('motion-off', !settings.motion);
    c.innerHTML = '';
    c.appendChild(this._toggle('Sound', settings.sound, (v) => {
      settings.sound = v;
      this.game.audio.setEnabled(v);
      this.updateSummaries();
    }));
    c.appendChild(this._toggle('Motion', settings.motion, (v) => {
      settings.motion = v;
      document.documentElement.classList.toggle('motion-off', !v);
      this.updateSummaries();
    }));
  }

  _toggle(label, on, onChange) {
    const wrap = document.createElement('button');
    wrap.type = 'button';
    wrap.className = 'toggle' + (on ? ' on' : '');
    wrap.setAttribute('role', 'switch');
    wrap.setAttribute('aria-checked', String(on));
    wrap.innerHTML = '<span class="toggle-label">' + label + '</span>' +
      '<span class="toggle-switch" aria-hidden="true"><span class="knob"></span></span>';
    wrap.onclick = () => {
      this.game.audio.click();
      const next = !wrap.classList.contains('on');
      wrap.classList.toggle('on', next);
      wrap.setAttribute('aria-checked', String(next));
      onChange(next);
    };
    return wrap;
  }

  updateModeHint() {
    const h = document.getElementById('modeHint');
    if (!h) return;
    h.textContent = modeHint(MODES[this.game.currentMode].id);
    const d = document.getElementById('modeDesc');
    if (d) d.textContent = modeDesc(MODES[this.game.currentMode].id);
  }

  show(text) {
    this.game.state = 'menu';
    this.game._setCanvasInteractive(false);
    this.els.menu.classList.remove('hidden');
    this.els.msg.innerHTML = text || 'Tap a section to choose, then press START.';
    this.els.startBtn?.focus({ preventScroll: true });
  }
}
