/* =========================================================================
 * Jumper — Input manager
 * Centralises keyboard / mouse / touch input and forwards press & release
 * events to the game via callbacks. Auto-repeat is suppressed for the
 * "press" action (important for ball/spider gravity flips).
 * ========================================================================= */

export class InputManager {
  /**
   * @param {object} handlers
   * @param {() => void} handlers.onPress   fired on a fresh press
   * @param {() => void} handlers.onRelease fired when the control is released
   */
  constructor({ onPress, onRelease }) {
    this.onPress = onPress;
    this.onRelease = onRelease;
    this._bound = false;
  }

  attach(canvas) {
    if (this._bound) return;
    this._bound = true;

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousedown', this._onMouseDown);
    canvas.addEventListener('mouseup', this._onMouseUp);
    canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
    canvas.addEventListener('touchend', this._onTouchEnd, { passive: false });
  }

  // Space/ArrowUp on a focused control must activate that control, not the
  // game (WCAG 2.1.1). The game canvas itself is not in this list, so
  // keyboard play still works when the canvas (or body) has focus.
  _onInteractive = (e) =>
    e.target instanceof Element &&
    e.target.closest('button, a, input, select, textarea, [contenteditable]');

  _onKeyDown = (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      if (this._onInteractive(e)) return;
      e.preventDefault();
      if (e.repeat) return; // ignore auto-repeat
      this.onPress();
    }
  };

  _onKeyUp = (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      if (this._onInteractive(e)) return;
      e.preventDefault();
      this.onRelease();
    }
  };

  _onMouseDown = (e) => { e.preventDefault(); this.onPress(); };
  _onMouseUp = (e) => { e.preventDefault(); this.onRelease(); };
  _onTouchStart = (e) => { e.preventDefault(); this.onPress(); };
  _onTouchEnd = (e) => { e.preventDefault(); this.onRelease(); };
}
