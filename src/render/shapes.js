/* =========================================================================
 * Jumper — Shape drawing primitives
 * Stateless drawing helpers for the player avatar across all modes/shapes.
 * Each takes the 2D context and a center point (cx, cy) with a half-size.
 * ========================================================================= */

export function drawStar(ctx, cx, cy, outer, inner, points) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = (i % 2 === 0) ? outer : inner;
    const a = (Math.PI / points) * i - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawCubeShape(ctx, cx, cy, half, color, shape) {
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 15;
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(cx, cy, half, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - half);
    ctx.lineTo(cx + half, cy);
    ctx.lineTo(cx, cy + half);
    ctx.lineTo(cx - half, cy);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'star') {
    drawStar(ctx, cx, cy, half, half * 0.45, 5);
  } else {
    ctx.fillRect(cx - half, cy - half, half * 2, half * 2);
  }
  ctx.shadowBlur = 0;
  // eye
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(cx + half * 0.25, cy - 4, 5, 5);
}

export function drawShip(ctx, x, y, half, color) {
  ctx.fillStyle = color;
  ctx.shadowColor = color; ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.moveTo(x + half, y);
  ctx.lineTo(x - half, y - half * 0.7);
  ctx.lineTo(x - half * 0.5, y);
  ctx.lineTo(x - half, y + half * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0b0e1a';
  ctx.beginPath();
  ctx.arc(x + half * 0.1, y, half * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWave(ctx, x, y, half, color) {
  ctx.fillStyle = color;
  ctx.shadowColor = color; ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.moveTo(x + half, y);
  ctx.lineTo(x - half, y - half * 0.8);
  ctx.lineTo(x - half * 0.4, y);
  ctx.lineTo(x - half, y + half * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
}

export function drawBall(ctx, x, y, half, color) {
  ctx.fillStyle = color;
  ctx.shadowColor = color; ctx.shadowBlur = 15;
  ctx.beginPath(); ctx.arc(x, y, half, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#0b0e1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + half, y); ctx.stroke();
}

export function drawSpider(ctx, x, y, half, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.5;
  ctx.shadowColor = color; ctx.shadowBlur = 10;
  for (let i = -1; i <= 1; i += 2) {
    for (let j = -1; j <= 1; j++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + i * half * 1.3, y + j * half * 0.9);
      ctx.stroke();
    }
  }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, half * 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0b0e1a';
  ctx.beginPath(); ctx.arc(x + half * 0.2, y - 3, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + half * 0.2, y + 3, 3, 0, Math.PI * 2); ctx.fill();
}
