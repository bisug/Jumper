/* =========================================================================
 * Jumper — Overlays (pause / result / toast)
 * DOM-based overlays layered above the canvas. Kept separate from the menu
 * so gameplay can be paused without losing the menu's selection state.
 * ========================================================================= */

export class Overlays {
  constructor(els) {
    this.els = els;
  }

  showPause(onResume, onQuit) {
    const o = this.els.overlay;
    o.classList.remove('hidden');
    o.dataset.kind = 'pause';
    o.innerHTML = `
      <div class="panel">
        <h2>PAUSED</h2>
        <p class="sub">Take a breath.</p>
        <div class="panel-btns">
          <button class="pbtn primary" data-act="resume">RESUME</button>
          <button class="pbtn" data-act="quit">QUIT TO MENU</button>
        </div>
        <p class="hint">Press ESC or P to resume</p>
      </div>`;
    o.querySelector('[data-act="resume"]').onclick = onResume;
    o.querySelector('[data-act="quit"]').onclick = onQuit;
  }

  showResult({ title, score, best, isBest, onRetry, onMenu }) {
    const o = this.els.overlay;
    o.classList.remove('hidden');
    o.dataset.kind = 'result';
    o.innerHTML = `
      <div class="panel">
        <h2>${title}</h2>
        <div class="score-row">
          <div class="score-box">
            <span class="label">SCORE</span>
            <span class="value">${score}</span>
          </div>
          <div class="score-box">
            <span class="label">BEST</span>
            <span class="value">${best}</span>
          </div>
        </div>
        ${isBest ? '<p class="best-flag">★ NEW BEST!</p>' : ''}
        <div class="panel-btns">
          <button class="pbtn primary" data-act="retry">RETRY</button>
          <button class="pbtn" data-act="menu">MENU</button>
        </div>
        <p class="hint">SPACE / CLICK to retry</p>
        <p class="credit">Made by <strong>Anish Ghalan</strong> · built with GitHub Copilot &amp; VS Code</p>
      </div>`;
    o.querySelector('[data-act="retry"]').onclick = onRetry;
    o.querySelector('[data-act="menu"]').onclick = onMenu;
  }

  hide() {
    this.els.overlay.classList.add('hidden');
    this.els.overlay.innerHTML = '';
    this.els.overlay.dataset.kind = '';
  }

  get visible() {
    return !this.els.overlay.classList.contains('hidden');
  }

  toast(text) {
    const t = this.els.toast;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove('show'), 1400);
  }
}
