// The gardener: a round little figure in a wide straw hat and green apron, with a walk bob, a
// facing, and the current tool in hand.

import { drawTool } from './tools.js';

export function drawGardener(ctx, g, tool, opts) {
  const { t = 0, can = 12, seedColor } = opts ?? {};
  const bob = g.moving ? Math.abs(Math.sin(g.step * 9)) * 3 : Math.sin(t * 2) * 0.8;
  const x = g.x;
  const y = g.y - bob;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(30,25,20,0.25)';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y + 22, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  const legSwing = g.moving ? Math.sin(g.step * 9) * 4 : 0;
  ctx.fillStyle = '#4a3b52';
  ctx.beginPath();
  ctx.roundRect(x - 8 + legSwing, y + 10, 6, 12, 3);
  ctx.roundRect(x + 2 - legSwing, y + 10, 6, 12, 3);
  ctx.fill();
  // body + apron
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 13, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5f9e5a';
  ctx.beginPath();
  ctx.roundRect(x - 9, y - 2, 18, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#4b8248';
  ctx.fillRect(x - 4, y + 3, 8, 5);
  // head
  ctx.fillStyle = '#f3c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2a33';
  ctx.beginPath();
  ctx.arc(x - 3.5 + g.face * 2, y - 14, 1.5, 0, Math.PI * 2);
  ctx.arc(x + 3.5 + g.face * 2, y - 14, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef9a8a';
  ctx.beginPath();
  ctx.arc(x - 6 + g.face * 2, y - 10, 2, 0, Math.PI * 2);
  ctx.arc(x + 6 + g.face * 2, y - 10, 2, 0, Math.PI * 2);
  ctx.fill();
  // straw hat
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(x, y - 21, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y - 25, 9, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e46f4e';
  ctx.fillRect(x - 9, y - 25, 18, 3);
  // tool in hand
  drawTool(ctx, tool, x + g.face * 16, y + 4, 0.55, { can, color: seedColor, tilt: 0 });
  ctx.restore();
}
