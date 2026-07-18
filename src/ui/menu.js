/* =========================================================================
 * Jumper — Menu UI
 * Builds the level / mode / cube pickers and shows status messages.
 * Selection updates the Game's current selections and persists them.
 * ========================================================================= */

import { LEVELS } from '../config/levels.js';
import { CUBES } from '../config/cubes.js';
import { MODES, modeHint } from '../config/modes.js';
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
    this._buildList(this.els.levelList, LEVELS, () => this.game.currentLevel, (i, L) => {
      if (L.custom) { this.onOpenEditor(); return; }
      this.game.currentLevel = i;
      settings.level = i;
      this.build();
    });

    this._buildList(this.els.modeList, MODES, () => this.game.currentMode, (i) => {
      this.game.currentMode = i;
      settings.mode = i;
      this.build();
      this.updateModeHint();
      if (this.game.state === 'editor') this.game.editor.draw();
    });

    this._buildList(this.els.cubeList, CUBES, () => this.game.currentCube, (i) => {
      this.game.currentCube = i;
      settings.cube = i;
      this.build();
      if (this.game.state === 'editor') this.game.editor.draw();
    }, (C) => '<span class="swatch" style="background:' + C.color + '"></span>' + C.name);

    this.updateModeHint();
  }

  _buildList(container, items, getSel, onPick, labelFn) {
    container.innerHTML = '';
    const sel = getSel();
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.className = 'pick' + (i === sel ? ' sel' : '');
      b.innerHTML = labelFn ? labelFn(item) : item.name;
      if (item.line) b.style.borderColor = item.line;
      b.onclick = () => onPick(i, item);
      container.appendChild(b);
    });
  }

  updateModeHint() {
    const h = document.getElementById('modeHint');
    if (!h) return;
    h.textContent = modeHint(MODES[this.game.currentMode].id);
  }

  show(text) {
    this.game.state = 'menu';
    this.els.menu.classList.remove('hidden');
    this.els.msg.innerHTML = text || 'Choose your level and cube, then press START.';
  }
}
