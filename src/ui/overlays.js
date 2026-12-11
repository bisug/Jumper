/* =========================================================================
 * Jumper — Overlays (pause / result / toast)
 * DOM-based overlays layered above the canvas. Kept separate from the menu
 * so gameplay can be paused without losing the menu's selection state.
 * The pause/result surface is a native <dialog>: showModal() traps focus,
 * makes the background inert, and restores focus on close.
 * ========================================================================= */

export class Overlays {
  constructor(els) {
    this.els = els;
    this._escAction = null;
    // Native Esc dismissal. main.js also handles Esc/P (resume), so this is
    // a backstop; preventDefault keeps the dialog open unless the action
    // itself closes it via hide().
    els.overlay.addEventListener('cancel', (e) => {
      e.preventDefault();
      if (this._escAction) this._escAction();
    });
  }

  _show() {
    const o = this.els.overlay;
    o.dataset.kind = o.dataset.kind || '';
    if (!o.open) o.showModal();
  }

  showPause(onResume, onQuit) {
    const o = this.els.overlay;
    o.dataset.kind = 'pause';
    this._escAction = onResume;
    o.innerHTML = `
      <div class="panel">
        <h2 id="overlayTitle">PAUSED</h2>
        <p class="sub" id="overlaySub">Take a breath.</p>
        <div class="panel-btns">
          <button class="pbtn primary" type="button" data-act="resume">RESUME</button>
          <button class="pbtn" type="button" data-act="quit">QUIT TO MENU</button>
        </div>
        <p class="hint" id="overlayHint"><kbd>Esc</kbd><span aria-hidden="true">/</span><kbd>P</kbd> to resume</p>
      </div>`;
    o.setAttribute('aria-labelledby', 'overlayTitle');
    o.setAttribute('aria-describedby', 'overlaySub overlayHint');
    o.querySelector('[data-act="resume"]').onclick = onResume;
    o.querySelector('[data-act="quit"]').onclick = onQuit;
    this._show();
  }

  showResult({ title, score, best, isBest, onRetry, onMenu }) {
    const o = this.els.overlay;
    o.dataset.kind = 'result';
    this._escAction = null;
    o.innerHTML = `
      <div class="panel ${title === 'GAME OVER' ? 'lose' : 'win'}">
        <h2 id="overlayTitle">${title}</h2>
        <div class="score-row" id="overlayScores">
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
          <button class="pbtn primary" type="button" data-act="retry">RETRY</button>
          <button class="pbtn" type="button" data-act="menu">MENU</button>
        </div>
        <p class="hint" id="overlayHint"><kbd>Space</kbd> to retry</p>
      </div>`;
    o.setAttribute('aria-labelledby', 'overlayTitle');
    o.setAttribute('aria-describedby', 'overlayScores overlayHint');
    o.querySelector('[data-act="retry"]').onclick = onRetry;
    o.querySelector('[data-act="menu"]').onclick = onMenu;
    this._show();
  }

  hide() {
    const o = this.els.overlay;
    this._escAction = null;
    if (o.open) o.close();
    o.innerHTML = '';
    o.removeAttribute('aria-labelledby');
    o.removeAttribute('aria-describedby');
    o.dataset.kind = '';
  }

  get visible() {
    return this.els.overlay.open;
  }

  toast(text) {
    const t = this.els.toast;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(this._toastTimer);
    // Hold long enough to read; keep the text for the live region (only
    // the visual fade is removed).
    this._toastTimer = setTimeout(() => {
      t.classList.remove('show');
    }, 3500);
  }
}
