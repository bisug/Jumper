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
    this.build();
  }

  build() {
    this._buildLevels();
    this._buildModes();
    this._buildCubes();
    this._buildToggles();
    this._wireAccordion();
    this.updateModeHint();
    this.updateSummaries();
  }

  _wireAccordion() {
    document.querySelectorAll('#menu .section').forEach((sec) => {
      const head = sec.querySelector('.sec-head');
      head.addEventListener('click', () => {
        const open = sec.classList.toggle('collapsed');
        head.setAttribute('aria-expanded', String(!open));
      });
    });
  }

  updateSummaries() {
    const L = LEVELS[this.game.currentLevel];
    const M = MODES[this.game.currentMode];
    const C = CUBES[this.game.currentCube];
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set('levelSummary', L ? L.name : '');
    set('modeSummary', M ? M.name : '');
    set('cubeSummary', C ? C.name : '');
    set('settingsSummary', (settings.sound ? 'Sound' : 'Muted') + ' · ' + (settings.motion ? 'Motion' : 'Still'));
  }

  _buildLevels() {
    const c = this.els.levelList;
    c.innerHTML = '';
    LEVELS.forEach((L, i) => {
      const b = document.createElement('button');
      b.className = 'pick' + (i === this.game.currentLevel ? ' sel' : '') + (L.custom ? ' custom' : '');
      b.style.borderColor = L.line;
      const stars = L.custom ? '' :
        '<span class="stars">' + '★'.repeat(L.difficulty) + '☆'.repeat(10 - L.difficulty) + '</span>';
      b.innerHTML =
        '<span class="pick-name">' + L.name + '</span>' +
        (L.desc ? '<span class="pick-desc">' + L.desc + '</span>' : '') +
        stars;
      b.onclick = () => {
        if (L.custom) { this.onOpenEditor(); return; }
        this.game.currentLevel = i;
        settings.level = i;
        this.build();
        this.updateSummaries();
      };
      c.appendChild(b);
    });
  }

  _buildModes() {
    const c = this.els.modeList;
    c.innerHTML = '';
    MODES.forEach((M, i) => {
      const b = document.createElement('button');
      b.className = 'pick' + (i === this.game.currentMode ? ' sel' : '');
      b.innerHTML =
        '<span class="pick-name">' + M.name + '</span>' +
        '<span class="pick-desc">' + M.desc + '</span>';
      b.onclick = () => {
        this.game.currentMode = i;
        settings.mode = i;
        this.build();
        this.updateModeHint();
        this.updateSummaries();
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
      b.className = 'pick cube' + (i === this.game.currentCube ? ' sel' : '');
      b.innerHTML =
        '<span class="swatch" style="background:' + C.color + '"></span>' +
        '<span class="pick-name">' + C.name + '</span>';
      b.onclick = () => {
        this.game.currentCube = i;
        settings.cube = i;
        this.build();
        this.updateSummaries();
        if (this.game.state === 'editor') this.game.editor.draw();
      };
      c.appendChild(b);
    });
  }

  _buildToggles() {
    const c = this.els.toggleList;
    if (!c) return;
    c.innerHTML = '';
    c.appendChild(this._toggle('Sound', settings.sound, (v) => {
      settings.sound = v;
      this.game.audio.setEnabled(v);
      this.updateSummaries();
    }));
    c.appendChild(this._toggle('Motion', settings.motion, (v) => {
      settings.motion = v;
      this.updateSummaries();
    }));
  }

  _toggle(label, on, onChange) {
    const wrap = document.createElement('button');
    wrap.className = 'toggle' + (on ? ' on' : '');
    wrap.innerHTML = '<span class="toggle-label">' + label + '</span>' +
      '<span class="toggle-switch"><span class="knob"></span></span>';
    wrap.onclick = () => {
      const next = !wrap.classList.contains('on');
      wrap.classList.toggle('on', next);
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
    this.els.menu.classList.remove('hidden');
    this.els.msg.innerHTML = text || 'Choose your level and cube, then press START.';
  }
}
