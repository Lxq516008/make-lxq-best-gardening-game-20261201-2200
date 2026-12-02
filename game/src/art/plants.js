// The crops' art, drawn with paths, never images. Every crop has five looks (seed mound, sprout,
// leafy, budding, ripe), and each kind of plant has its own silhouette so it reads at any stage:
// a radish rosette, a climbing pea, a pepper bush, sprawling squash and pumpkin vines, a striped
// melon, an upright leek and a berry shrub. Thirsty plants droop and fade; withered ones brown.

import { CROPS } from '../crops.js';

const WILT_LEAF = '#a7a35a';
const DEAD = '#8a6a45';
const DEAD_DARK = '#6b4f33';

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

/** One leaf: a pointed oval from (x, y) along `angle`, `len` long and `wid` wide. */
export function leaf(ctx, x, y, len, wid, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = shade(color.startsWith('#') ? color : '#5aa04a', -0.35);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(len * 0.8, 0);
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x0, y0, x1, y1, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + 2, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
}

function blob(ctx, x, y, rx, ry, color, light, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = shade(color, -0.3);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-rx * 0.35, -ry * 0.35, rx * 0.3, ry * 0.22, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = light;
  ctx.globalAlpha *= 0.75;
  ctx.fill();
  ctx.restore();
}

function flower(ctx, x, y, r, petal, centre = '#f7d046') {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centre;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
}

/** The seed mound every crop starts as, with a marker stick in the crop's colour. */
function mound(ctx, x, y, art, t) {
  ctx.fillStyle = '#6e4a30';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 12, 5, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e8d6a6';
  for (const dx of [-4, 1, 5]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y + 4 - Math.abs(dx) * 0.2, 1.7, 1.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // marker
  ctx.strokeStyle = '#c9a46c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 8);
  ctx.lineTo(x + 13, y - 10);
  ctx.stroke();
  ctx.fillStyle = art.fruit;
  ctx.beginPath();
  ctx.roundRect(x + 7, y - 16, 12, 8, 2);
  ctx.fill();
  ctx.strokeStyle = shade(art.fruit, -0.35);
  ctx.lineWidth = 1;
  ctx.stroke();
  void t;
}

function sprout(ctx, x, y, art, sway, leafColor) {
  stem(ctx, x, y + 6, x + sway * 4, y - 6, shade(leafColor, -0.2), 2);
  leaf(ctx, x + sway * 4, y - 6, 10, 4.5, -2.6 + sway, leafColor);
  leaf(ctx, x + sway * 4, y - 6, 10, 4.5, -0.5 + sway, leafColor);
  void art;
}

// The leafy-to-ripe looks, one per kind of plant. `g` is 0 at leafy, 1 at budding, 2 at ripe.
const KINDS = {
  root(ctx, x, y, art, g, sway, L) {
    if (g === 2) {
      blob(ctx, x, y + 3, 9, 8, art.fruit, art.fruitLight);
      ctx.strokeStyle = '#d4c2a0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y + 11);
      ctx.lineTo(x + 1, y + 16);
      ctx.stroke();
    } else if (g === 1) {
      blob(ctx, x, y + 6, 5, 4, art.fruit, art.fruitLight);
    }
    const n = 4 + g;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42 + sway;
      leaf(ctx, x, y - 2, 13 + g * 3, 5 + g, a, i % 2 ? L : shade(L, -0.12));
    }
  },
  vine(ctx, x, y, art, g, sway, L) {
    ctx.strokeStyle = '#b38b5c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 10);
    ctx.lineTo(x - 7, y - 34);
    ctx.moveTo(x + 9, y + 10);
    ctx.lineTo(x + 7, y - 34);
    ctx.moveTo(x - 8, y - 18);
    ctx.lineTo(x + 8, y - 18);
    ctx.stroke();
    const top = y - 14 - g * 9;
    stem(ctx, x, y + 6, x + sway * 6, top, shade(L, -0.25), 2);
    for (let i = 0; i < 3 + g * 2; i++) {
      const yy = y + 2 - i * 7;
      if (yy < top) break;
      leaf(ctx, x + (i % 2 ? 2 : -2) + sway * 3, yy, 10, 4.5, i % 2 ? -0.4 + sway : -2.7 + sway, L);
    }
    if (g === 1) {
      flower(ctx, x - 6, y - 22, 2.4, '#ffffff');
      flower(ctx, x + 6, y - 12, 2.4, '#ffffff');
    }
    if (g === 2) {
      for (const [dx, dy, r] of [[-7, -24, 0.3], [6, -14, -0.25], [-5, -6, 0.2]]) {
        blob(ctx, x + dx + sway * 3, y + dy, 3.5, 8, art.fruit, art.fruitLight, r);
      }
    }
  },
  bush(ctx, x, y, art, g, sway, L) {
    stem(ctx, x, y + 8, x + sway * 3, y - 10, shade(L, -0.35), 3);
    const n = 6 + g * 2;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.48 + sway;
      leaf(ctx, x + sway * 3, y - 6 - (i % 3) * 3, 12 + g * 2, 5.5, a, i % 2 ? L : shade(L, 0.12));
    }
    if (g === 1) {
      flower(ctx, x - 7, y - 10, 2.6, '#fff8f0');
      flower(ctx, x + 7, y - 16, 2.6, '#fff8f0');
    }
    if (g === 2) {
      for (const [dx, dy, r] of [[-8, -6, 0.35], [7, -10, -0.3], [0, -2, 0.1]]) {
        ctx.save();
        ctx.translate(x + dx + sway * 3, y + dy);
        ctx.rotate(r);
        ctx.beginPath();
        ctx.moveTo(-4, -6);
        ctx.quadraticCurveTo(6, -4, 1, 10);
        ctx.quadraticCurveTo(-6, 0, -4, -6);
        ctx.fillStyle = art.fruit;
        ctx.fill();
        ctx.strokeStyle = shade(art.fruit, -0.35);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = art.fruitLight;
        ctx.globalAlpha *= 0.7;
        ctx.beginPath();
        ctx.ellipse(-1.5, -2, 1.3, 3, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha /= 0.7;
        ctx.fillStyle = '#3f7d38';
        ctx.fillRect(-3, -8, 5, 3);
        ctx.restore();
      }
    }
  },
  gourd(ctx, x, y, art, g, sway, L) {
    if (g === 2) {
      blob(ctx, x + 4, y + 4, 13, 8, art.fruit, art.fruitLight, -0.15);
      ctx.fillStyle = '#6b8a2c';
      ctx.fillRect(x - 10, y + 1, 4, 3);
    }
    const n = 4 + g;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7 + sway;
      leaf(ctx, x - 4, y - 2, 15 + g * 2, 8 + g, a, i % 2 ? L : shade(L, -0.15));
    }
    if (g === 1) flower(ctx, x + 6, y - 6, 3.4, '#ffd23f', '#f29a1d');
  },
  pumpkin(ctx, x, y, art, g, sway, L) {
    ctx.strokeStyle = shade(L, -0.2);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 8);
    ctx.bezierCurveTo(x - 8, y - 6, x + 8, y + 12, x + 18, y - 2);
    ctx.stroke();
    if (g === 2) {
      for (const dx of [-7, 7, 0]) blob(ctx, x + dx * 0.9, y + 3, 8, 10, art.fruit, art.fruitLight);
      ctx.fillStyle = '#5b6b2a';
      ctx.fillRect(x - 1.5, y - 10, 3, 5);
    }
    const n = 3 + g;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.85 + sway;
      leaf(ctx, x + (i - n / 2) * 4, y - 3, 13 + g * 2, 9, a, i % 2 ? L : shade(L, -0.12));
    }
    if (g === 1) flower(ctx, x - 6, y - 8, 3.2, '#ffc23a', '#e2780f');
  },
  melon(ctx, x, y, art, g, sway, L) {
    if (g === 2) {
      blob(ctx, x, y + 4, 13, 10, art.fruit, art.fruitLight);
      ctx.strokeStyle = '#4f8f7a';
      ctx.lineWidth = 1.6;
      for (const dx of [-7, -2, 3, 8]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * 0.7, y - 5);
        ctx.quadraticCurveTo(x + dx * 1.2, y + 4, x + dx * 0.7, y + 13);
        ctx.stroke();
      }
    }
    const n = 3 + g;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.8 + sway;
      leaf(ctx, x + (i % 2 ? 6 : -6), y - 4, 13 + g * 2, 7, a, i % 2 ? L : shade(L, 0.1));
    }
    if (g === 1) flower(ctx, x + 5, y - 9, 3, '#fff3a0', '#e8b52a');
  },
  leek(ctx, x, y, art, g, sway, L) {
    const h = 18 + g * 8;
    ctx.fillStyle = art.fruit;
    ctx.beginPath();
    ctx.roundRect(x - 4, y - h * 0.4, 8, h * 0.4 + 9, 3);
    ctx.fill();
    ctx.strokeStyle = '#c6d4c0';
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let i = 0; i < 4 + g; i++) {
      const a = -Math.PI / 2 + (i - (3 + g) / 2) * 0.22 + sway * 1.5;
      leaf(ctx, x, y - h * 0.38, h * 0.85, 4, a, i % 2 ? L : shade(L, -0.18));
    }
    if (g >= 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(x - 6, y - h * 0.9, 1.6, 0, Math.PI * 2);
      ctx.arc(x + 5, y - h * 0.7, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  berry(ctx, x, y, art, g, sway, L) {
    stem(ctx, x - 5, y + 8, x - 8 + sway * 3, y - 14, '#7a4b37', 2.5);
    stem(ctx, x + 5, y + 8, x + 9 + sway * 3, y - 12, '#7a4b37', 2.5);
    const n = 7 + g * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + sway;
      leaf(ctx, x + Math.cos(a) * 3, y - 8 + Math.sin(a) * 3, 11 + g, 5, a, i % 2 ? L : shade(L, 0.15));
    }
    if (g === 1) {
      flower(ctx, x - 6, y - 10, 2.4, '#ffd1e3');
      flower(ctx, x + 7, y - 4, 2.4, '#ffd1e3');
    }
    if (g === 2) {
      for (const [dx, dy] of [[-8, -10], [-4, -7], [-7, -5], [6, -12], [9, -8], [5, -7], [1, -2], [-2, 0]]) {
        blob(ctx, x + dx + sway * 2, y + dy, 2.8, 2.8, art.fruit, art.fruitLight);
      }
    }
  },
};

/**
 * Draw the crop `id` at growth `stage` with its base at (x, y). `t` is the clock for the sway,
 * `phase` offsets it per tile; `wilted`, `dead` and `pop` (seconds of the just-planted bounce)
 * change the look. A ripe crop gets a soft glow so it can be spotted across the garden.
 */
export function drawCrop(ctx, id, stage, x, y, opts) {
  const crop = CROPS[id];
  const art = crop.art;
  const { t = 0, phase = 0, wilted = false, dead = false, pop = 0 } = opts ?? {};
  const sway = dead ? 0 : Math.sin(t * 1.7 + phase) * 0.06;
  const L = dead ? DEAD : wilted ? WILT_LEAF : art.leaf;
  ctx.save();
  const bounce = pop > 0 ? 1 + Math.sin(pop * 14) * pop * 0.5 : 1;
  const size = opts?.size ?? 1;
  ctx.translate(x, y);
  ctx.scale(bounce * size, size / bounce);
  if (wilted && !dead) ctx.rotate(0.12);
  ctx.translate(-x, -y);
  if (stage === 4 && !dead && !wilted) {
    const glow = ctx.createRadialGradient(x, y - 6, 2, x, y - 6, 26);
    glow.addColorStop(0, 'rgba(255,246,190,0.55)');
    glow.addColorStop(1, 'rgba(255,246,190,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 6, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  if (dead) ctx.globalAlpha = 0.9;
  if (stage <= 0) mound(ctx, x, y, art, t);
  else if (stage === 1) sprout(ctx, x, y, art, sway, L);
  else {
    const look = dead ? { ...art, fruit: DEAD_DARK, fruitLight: DEAD } : art;
    KINDS[art.kind](ctx, x, y, look, stage - 2, sway, L);
  }
  ctx.restore();
}

/** A small icon of a crop's produce (for the satchel, orders and the cart). */
export function drawProduceIcon(ctx, id, x, y, size) {
  const art = CROPS[id].art;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  KINDS[art.kind](ctx, 0, 6, art, 2, 0, art.leaf);
  ctx.restore();
}

/** A seed packet icon: a paper envelope with the crop's ripe look printed on it. */
export function drawSeedPacket(ctx, id, x, y, size) {
  const art = CROPS[id].art;
  const w = size * 0.8;
  const h = size;
  ctx.save();
  ctx.fillStyle = '#f6ead0';
  ctx.strokeStyle = '#b8996a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = art.fruit;
  ctx.fillRect(x - w / 2, y - h / 2, w, h * 0.18);
  ctx.beginPath();
  ctx.rect(x - w / 2 + 1, y - h / 2 + h * 0.2, w - 2, h * 0.78);
  ctx.clip();
  drawProduceIcon(ctx, id, x, y + h * 0.06, size * 0.62);
  ctx.restore();
}
