// The four tools, drawn at any size: the copper watering can (its water level showing through a
// gauge window), the hoe, the seed pouch and the harvest basket. The one in hand follows the
// cursor; the hotbar uses the same drawings small.

import { CAN_CAPACITY } from '../config.js';

/** The watering can, spout to the right. `tilt` 0 upright to ~0.7 pouring; `level` 0..1 full. */
export function drawWateringCan(ctx, x, y, s, tilt, level) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // spout
  ctx.fillStyle = '#c9773a';
  ctx.beginPath();
  ctx.moveTo(10, 2);
  ctx.lineTo(30, -12);
  ctx.lineTo(32, -9);
  ctx.lineTo(13, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e09a52';
  ctx.beginPath();
  ctx.ellipse(32, -11, 4, 6, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  for (const [dx, dy] of [[31, -13], [33, -10], [32, -8]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // handle
  ctx.strokeStyle = '#a85e2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-6, -12, 11, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // body
  ctx.fillStyle = '#d8843f';
  ctx.beginPath();
  ctx.roundRect(-18, -10, 30, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#f0ac63';
  ctx.fillRect(-16, -8, 26, 4);
  ctx.strokeStyle = '#9c5426';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-18, -10, 30, 24, 6);
  ctx.stroke();
  // gauge window showing the water level
  ctx.fillStyle = '#3d2a1c';
  ctx.beginPath();
  ctx.roundRect(-12, -4, 8, 15, 2);
  ctx.fill();
  const lv = Math.max(0, Math.min(1, level));
  ctx.fillStyle = '#5fb4e6';
  ctx.fillRect(-11, -3 + 13 * (1 - lv), 6, 13 * lv);
  ctx.restore();
}

export function drawHoe(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt - 0.5);
  ctx.scale(s, s);
  ctx.strokeStyle = '#a8794a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 20);
  ctx.lineTo(12, -18);
  ctx.stroke();
  ctx.fillStyle = '#8f9aa0';
  ctx.beginPath();
  ctx.moveTo(8, -20);
  ctx.lineTo(22, -14);
  ctx.lineTo(20, -4);
  ctx.lineTo(10, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8d1d4';
  ctx.fillRect(12, -16, 7, 2);
  ctx.restore();
}

export function drawSeedPouch(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#c9a26a';
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.quadraticCurveTo(-16, 14, 0, 15);
  ctx.quadraticCurveTo(16, 14, 12, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8f6b3c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#b48a52';
  ctx.beginPath();
  ctx.ellipse(0, -7, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -3);
  ctx.lineTo(9, -3);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBasket(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#9c6b38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -2, 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c99a5c';
  ctx.beginPath();
  ctx.moveTo(-15, -2);
  ctx.lineTo(15, -2);
  ctx.lineTo(11, 14);
  ctx.lineTo(-11, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9c6b38';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-14 + i, 3 + i * 4);
    ctx.lineTo(14 - i, 3 + i * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#ef5d6e';
  ctx.beginPath();
  ctx.arc(-5, -3, 4, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#9fdc6a';
  ctx.beginPath();
  ctx.arc(4, -3, 4, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

/** The tool for `tool` at (x, y): used for the hotbar and for the one held at the cursor. */
export function drawTool(ctx, tool, x, y, s, opts = {}) {
  if (tool === 'can') drawWateringCan(ctx, x, y, s, opts.tilt ?? 0, (opts.can ?? CAN_CAPACITY) / CAN_CAPACITY);
  else if (tool === 'hoe') drawHoe(ctx, x, y, s, opts.tilt ?? 0);
  else if (tool === 'seeds') drawSeedPouch(ctx, x, y, s, opts.color ?? '#ef5d6e');
  else drawBasket(ctx, x, y, s);
}
