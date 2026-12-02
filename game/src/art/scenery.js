// The garden's ground and fixtures: seasonal grass with scattered flowers, the paths, the
// wooden raised beds and their soil (darker the wetter it is), weeds, the stone well, the Fair
// Cart and the corner of the cottage. All drawn with canvas paths.

import { BED_ORIGINS, CART, COLORS, COTTAGE, GARDEN, MOISTURE_MAX, SEASON_TINT, WELL } from '../config.js';
import { bedRect, tileRect } from '../soil.js';
import { hash3 } from '../rng.js';

export function drawGround(ctx, season, seed) {
  const tint = SEASON_TINT[season];
  ctx.fillStyle = tint.grass;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
  // mown stripes
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = GARDEN.x; x < GARDEN.x + GARDEN.w; x += 60) ctx.fillRect(x, GARDEN.y, 30, GARDEN.h);
  // paths: a cross path between beds, out to the well and the cart
  ctx.fillStyle = season === 'winter' ? '#e4e0d4' : COLORS.path;
  ctx.fillRect(40, 314, 740, 30);
  ctx.fillRect(276, 110, 18, 470);
  ctx.fillRect(512, 110, 18, 470);
  ctx.fillRect(760, 160, 30, 420);
  ctx.beginPath();
  ctx.ellipse(118, 600, 70, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = season === 'winter' ? 'rgba(160,170,180,0.25)' : 'rgba(150,110,60,0.18)';
  for (let i = 0; i < 70; i++) {
    const x = 40 + hash3(seed, i, 1) * 740;
    ctx.beginPath();
    ctx.arc(x, 318 + hash3(seed, i, 2) * 22, 1.5 + hash3(seed, i, 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // tufts and flowers
  for (let i = 0; i < 150; i++) {
    const x = GARDEN.x + hash3(seed, i, 11) * GARDEN.w;
    const y = GARDEN.y + 6 + hash3(seed, i, 12) * (GARDEN.h - 12);
    if (onPathOrBed(x, y)) continue;
    if (i % 3 === 0) {
      ctx.fillStyle = tint.dots[i % tint.dots.length];
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = season === 'winter' ? '#b8c8c4' : COLORS.grassDark;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 3, y + 3);
      ctx.lineTo(x - 1, y - 3);
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x + 1, y - 4);
      ctx.moveTo(x + 3, y + 3);
      ctx.lineTo(x + 4, y - 2);
      ctx.stroke();
    }
  }
  drawFence(ctx);
}

function onPathOrBed(x, y) {
  if (y > 308 && y < 350 && x > 34 && x < 786) return true;
  if (x > 754 && x < 796 && y > 154) return true;
  for (const o of BED_ORIGINS) if (x > o.x - 6 && x < o.x + 214 && y > o.y - 6 && y < o.y + 164) return true;
  return false;
}

function drawFence(ctx) {
  ctx.strokeStyle = '#9a6b45';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(20, 86);
  ctx.lineTo(880, 86);
  ctx.moveTo(20, 100);
  ctx.lineTo(880, 100);
  ctx.stroke();
  ctx.fillStyle = '#b07e52';
  for (let x = 20; x <= 880; x += 40) {
    ctx.beginPath();
    ctx.roundRect(x - 4, 74, 8, 34, 3);
    ctx.fill();
  }
}

/** One raised bed: the wooden frame, then each tile's soil coloured by its moisture. */
export function drawBedFrame(ctx, bed) {
  const r = bedRect(bed);
  ctx.fillStyle = 'rgba(40,30,20,0.18)';
  ctx.beginPath();
  ctx.roundRect(r.x + 3, r.y + 6, r.w, r.h, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.bedWood;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.bedWoodLight;
  ctx.fillRect(r.x + 4, r.y + 3, r.w - 8, 3);
  // plank seams and nails
  ctx.fillStyle = '#6e452d';
  for (const [x, y] of [[r.x + 5, r.y + 5], [r.x + r.w - 7, r.y + 5], [r.x + 5, r.y + r.h - 7], [r.x + r.w - 7, r.y + r.h - 7]]) {
    ctx.beginPath();
    ctx.arc(x + 1, y + 1, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

const SOIL_BY_MOISTURE = [COLORS.soilDry, '#94673f', COLORS.soilDamp, COLORS.soilWet];

export function drawSoil(ctx, tile, seed, season, hovered) {
  const r = tileRect(tile);
  ctx.fillStyle = SOIL_BY_MOISTURE[Math.min(MOISTURE_MAX, tile.moisture)];
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // furrow lines and crumbs
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(r.x + 4, r.y + r.h * 0.33);
  ctx.lineTo(r.x + r.w - 4, r.y + r.h * 0.33);
  ctx.moveTo(r.x + 4, r.y + r.h * 0.7);
  ctx.lineTo(r.x + r.w - 4, r.y + r.h * 0.7);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,240,210,0.16)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(r.x + 3 + hash3(seed, tile.bed * 50 + tile.row * 7 + tile.col, i) * (r.w - 6), r.y + 3 + hash3(seed, i, tile.bed * 50 + tile.row * 7 + tile.col) * (r.h - 6), 2, 2);
  }
  // rich soil shows dark compost flecks
  if (tile.fertility >= 3) {
    ctx.fillStyle = 'rgba(40,24,12,0.5)';
    for (let i = 0; i < 6; i++) ctx.fillRect(r.x + 5 + i * 6.5, r.y + 6 + (i % 3) * 13, 3, 2);
  }
  if (tile.fertility <= 1) {
    ctx.fillStyle = 'rgba(230,210,170,0.25)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  // fresh-water sheen
  if (tile.splash > 0) {
    ctx.fillStyle = `rgba(160,215,255,${tile.splash * 0.45})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  if (season === 'winter' && tile.moisture >= 3 && !tile.crop) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h * 0.4);
  }
  // tile grid
  ctx.strokeStyle = 'rgba(60,35,20,0.35)';
  ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  if (tile.weed) drawWeed(ctx, r.x + r.w / 2, r.y + r.h / 2 + 8);
  if (hovered) {
    ctx.strokeStyle = 'rgba(255,250,220,0.95)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 5);
    ctx.stroke();
  }
}

function drawWeed(ctx, x, y) {
  ctx.strokeStyle = '#5c7a2a';
  ctx.lineWidth = 2;
  for (const [dx, h, lean] of [[-6, 12, -4], [-1, 16, 2], [5, 11, 5], [1, 9, -3]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.quadraticCurveTo(x + dx + lean * 0.3, y - h * 0.6, x + dx + lean, y - h);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8d26a';
  ctx.beginPath();
  ctx.arc(x - 1, y - 16, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWell(ctx, near) {
  const { x, y, r } = WELL;
  ctx.fillStyle = 'rgba(40,30,20,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + r * 0.9, r + 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // stone ring
  ctx.fillStyle = '#9aa3a8';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - r, y - 6, r * 2, 16);
  ctx.fillStyle = '#b9c1c4';
  ctx.beginPath();
  ctx.ellipse(x, y - 6, r, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5f80';
  ctx.beginPath();
  ctx.ellipse(x, y - 6, r * 0.72, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(x - 8, y - 9, 8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7d878c';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 13, y - 2);
    ctx.lineTo(x + i * 13, y + 12);
    ctx.stroke();
  }
  // roof posts and roof
  ctx.fillStyle = '#7b4f33';
  ctx.fillRect(x - r - 2, y - 52, 6, 50);
  ctx.fillRect(x + r - 4, y - 52, 6, 50);
  ctx.fillStyle = '#c8553d';
  ctx.beginPath();
  ctx.moveTo(x - r - 12, y - 46);
  ctx.lineTo(x, y - 74);
  ctx.lineTo(x + r + 12, y - 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8432f';
  ctx.fillRect(x - r - 12, y - 48, (r + 12) * 2, 5);
  // bucket
  ctx.strokeStyle = '#5a3a26';
  ctx.beginPath();
  ctx.moveTo(x, y - 46);
  ctx.lineTo(x, y - 26);
  ctx.stroke();
  ctx.fillStyle = '#9b6a3f';
  ctx.beginPath();
  ctx.roundRect(x - 7, y - 28, 14, 12, 2);
  ctx.fill();
  label(ctx, 'Well', x, y + 40, near);
}

export function drawCart(ctx, near, season) {
  const { x, y, w, h } = CART;
  ctx.fillStyle = 'rgba(40,30,20,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 8, w * 0.6, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // awning
  const stripes = season === 'winter' ? ['#7f9fc6', '#f3f6f8'] : ['#e46f4e', '#fdf1dc'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = stripes[i % 2];
    ctx.beginPath();
    ctx.moveTo(x - 8 + (i * (w + 16)) / 6, y - 28);
    ctx.lineTo(x - 8 + ((i + 1) * (w + 16)) / 6, y - 28);
    ctx.lineTo(x - 8 + ((i + 1) * (w + 16)) / 6, y - 12);
    ctx.arc(x - 8 + ((i + 0.5) * (w + 16)) / 6, y - 12, (w + 16) / 12, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#7b4f33';
  ctx.fillRect(x + 2, y - 28, 5, 34);
  ctx.fillRect(x + w - 7, y - 28, 5, 34);
  // crate body with produce
  ctx.fillStyle = '#b07a52';
  ctx.beginPath();
  ctx.roundRect(x, y + 4, w, h - 18, 4);
  ctx.fill();
  ctx.fillStyle = '#8b5a3c';
  ctx.fillRect(x, y + 20, w, 4);
  ctx.fillRect(x, y + 36, w, 4);
  for (const [dx, c] of [[16, '#ef5d6e'], [30, '#f2c23d'], [46, '#f08a2c'], [62, '#9fdc6a'], [78, '#b0346a']]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + dx, y + 4, 7, Math.PI, 0);
    ctx.fill();
  }
  // wheels
  for (const wx of [x + 18, x + w - 18]) {
    ctx.fillStyle = '#5a3a26';
    ctx.beginPath();
    ctx.arc(wx, y + h - 10, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c79a63';
    ctx.beginPath();
    ctx.arc(wx, y + h - 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  label(ctx, 'Fair Cart  [B]', x + w / 2, y + h + 22, near);
}

export function drawCottage(ctx) {
  const { x, y, w, h } = COTTAGE;
  ctx.fillStyle = '#e9d6b0';
  ctx.fillRect(x, y + 34, w, h - 34);
  ctx.fillStyle = '#8b5a3c';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 40);
  ctx.lineTo(x + w * 0.45, y);
  ctx.lineTo(x + w + 10, y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6f4630';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 4 + i * 10, y + 30 - i * 8, w - 8 - i * 20, 3);
  // door and window
  ctx.fillStyle = '#7b4f33';
  ctx.beginPath();
  ctx.roundRect(x + 92, y + 64, 30, 46, [12, 12, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#ffd77a';
  ctx.fillRect(x + 22, y + 60, 34, 26);
  ctx.strokeStyle = '#7b4f33';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 22, y + 60, 34, 26);
  ctx.beginPath();
  ctx.moveTo(x + 39, y + 60);
  ctx.lineTo(x + 39, y + 86);
  ctx.stroke();
}

export function drawTree(ctx, x, y, s, season) {
  ctx.fillStyle = 'rgba(40,30,20,0.18)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 30 * s, 34 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7b4f33';
  ctx.fillRect(x - 5 * s, y, 10 * s, 30 * s);
  const crown = { spring: ['#7dbb5e', '#f3b7c9'], summer: ['#5c9f48', '#6fb456'], autumn: ['#d98a3a', '#c4552f'], winter: ['#dfe8ea', '#b5c6cb'] }[season];
  for (const [dx, dy, r, c] of [[-14, -6, 20, 0], [14, -8, 20, 0], [0, -24, 24, 0], [-6, -16, 10, 1], [10, -28, 8, 1], [16, -4, 7, 1]]) {
    ctx.fillStyle = crown[c];
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function label(ctx, text, x, y, strong) {
  ctx.font = '600 13px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = strong ? 'rgba(255,250,235,0.95)' : 'rgba(255,250,235,0.7)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 10, w, 20, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(text, x, y + 1);
}
