/* =========================================================================
 * Jumper — Easter-egg cameo characters
 * Original parody shapes drawn with the 2D context. Each function receives
 * (ctx, x, y, t) where t is the cameo's age in frames (for animation).
 * ========================================================================= */

export function drawCameoPlumbr(ctx, x, y, t) {
  ctx.fillStyle = '#e23b3b';
  ctx.beginPath(); ctx.arc(x, y - 6, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffd9a8';
  ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(x - 5, y - 2, 3, 3); ctx.fillRect(x + 2, y - 2, 3, 3);
}

export function drawCameoHedg(ctx, x, y, t) {
  ctx.fillStyle = '#2f7bff';
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const r = (i % 2) ? 16 : 10;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - 4, y - 2, 3, 0, 7); ctx.arc(x + 4, y - 2, 3, 0, 7); ctx.fill();
}

export function drawCameoPac(ctx, x, y, t) {
  ctx.fillStyle = '#ffe000';
  const mouth = 0.3 + Math.sin(t * 0.2) * 0.15;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, 14, mouth, Math.PI * 2 - mouth); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x - 4, y - 5, 2, 0, 7); ctx.fill();
}

export function drawCameoSlime(ctx, x, y, t) {
  ctx.fillStyle = '#5fd35f';
  const sq = Math.sin(t * 0.15) * 2;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 12);
  ctx.quadraticCurveTo(x - 14, y - 10 + sq, x, y - 12);
  ctx.quadraticCurveTo(x + 14, y - 10 - sq, x + 14, y + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x - 5, y, 2.5, 0, 7); ctx.arc(x + 5, y, 2.5, 0, 7); ctx.fill();
}

export function drawCameoKnight(ctx, x, y, t) {
  ctx.fillStyle = '#9aa3b2'; ctx.fillRect(x - 12, y - 12, 24, 24);
  ctx.fillStyle = '#5b6472'; ctx.fillRect(x - 12, y - 12, 24, 6);
  ctx.fillStyle = '#222'; ctx.fillRect(x - 6, y - 2, 4, 4); ctx.fillRect(x + 2, y - 2, 4, 4);
}

export const CAMEO_DRAW = {
  Plumbr: drawCameoPlumbr,
  Hedg:   drawCameoHedg,
  Pac:    drawCameoPac,
  Slime:  drawCameoSlime,
  Knight: drawCameoKnight
};
