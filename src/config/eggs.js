/* =========================================================================
 * Jumper — Easter-egg content
 * Toast messages + flying cameo characters (parody, original shapes).
 * The cameo draw functions live in render/cameos.js; this module only
 * holds the data + selection helpers.
 * ========================================================================= */

export const EGG_MESSAGES = [
  'touch grass', 'hi', 'lol', 'gg', 'pog',
  'who built this?', 'secret found!', 'nice jump', 'boop', 'you win a cookie'
];

export const EGG_CHARS = ['Plumbr', 'Hedg', 'Pac', 'Slime', 'Knight'];

export function randomEggMessage() {
  return EGG_MESSAGES[Math.floor(Math.random() * EGG_MESSAGES.length)];
}

export function randomEggChar() {
  return EGG_CHARS[Math.floor(Math.random() * EGG_CHARS.length)];
}
