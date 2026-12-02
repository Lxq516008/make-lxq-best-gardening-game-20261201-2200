// Full screens and overlays: the title, the help card, the Fair Cart (buy seeds, sell produce,
// deliver orders), the good-night summary between days, and the season's Fair results.

import { COLORS, DAYS_PER_SEASON, SEASONS, VIEW } from './config.js';
import { CROPS, CROP_ORDER, nightsToRipe } from './crops.js';
import { seasonOf, seasonTitle, dayOfSeason } from './calendar.js';
import { canFill, seedsOnSale, sellPrice } from './market.js';
import { drawCard, drawText } from './hud.js';
import { drawProduceIcon, drawSeedPacket, drawCrop } from './art/plants.js';
import { drawWateringCan } from './art/tools.js';

function dim(ctx, a = 0.45) {
  ctx.fillStyle = `rgba(30,28,40,${a})`;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function button(ctx, ui, x, y, w, h, label, action, opts = {}) {
  const enabled = opts.enabled !== false;
  ctx.fillStyle = enabled ? (opts.color ?? COLORS.accent) : '#d8cdb8';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  drawText(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 13, enabled ? '#ffffff' : '#8f8573', 700, 'center');
  if (enabled) ui.buttons.push({ x, y, w, h, action, ...opts.data });
}

export function drawTitle(ctx, ui, t, canContinue) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#fbe3c0');
  g.addColorStop(0.55, '#f6c9a0');
  g.addColorStop(1, '#8fbf6a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // hills
  ctx.fillStyle = '#9fcb78';
  ctx.beginPath();
  ctx.ellipse(300, 760, 620, 260, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#86b960';
  ctx.beginPath();
  ctx.ellipse(1040, 790, 600, 280, 0, 0, Math.PI * 2);
  ctx.fill();
  // a row of crops at every stage, swaying
  const row = ['sunbutton', 'dewpea', 'emberpep', 'puddlesquash', 'moonmelon', 'lanternkin', 'frostleek', 'thimbleberry'];
  row.forEach((id, i) => {
    const x = 220 + i * 120;
    ctx.fillStyle = '#7a5338';
    ctx.beginPath();
    ctx.ellipse(x, 610, 46, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x, 600);
    ctx.scale(1.8, 1.8);
    drawCrop(ctx, id, 1 + ((i + 3) % 4), 0, 0, { t, phase: i });
    ctx.restore();
  });
  drawWateringCan(ctx, 1040, 240, 3.2, 0.45 + Math.sin(t * 2) * 0.05, 0.7);
  ctx.fillStyle = 'rgba(124,198,240,0.8)';
  for (let i = 0; i < 8; i++) {
    const k = ((t * 1.4 + i / 8) % 1);
    ctx.beginPath();
    ctx.arc(1120 + k * 30, 250 + k * k * 280, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  drawText(ctx, 'Thimble Acre', VIEW.w / 2 - 100, 196, 76, '#5b3a26', 800, 'center');
  drawText(ctx, 'A year in a very small garden', VIEW.w / 2 - 100, 256, 24, '#7a5338', 600, 'center');
  button(ctx, ui, VIEW.w / 2 - 230, 318, 260, 52, 'New garden  [Enter]', 'new', { size: 18 });
  if (canContinue) button(ctx, ui, VIEW.w / 2 - 230, 382, 260, 44, 'Continue  [C]', 'continue', { size: 16, color: '#5f9e5a' });
  drawText(ctx, 'WASD walk · Mouse aim and use the tool · 1-4 tools · Q/E seed · B cart · Z sleep', VIEW.w / 2 - 100, 456, 15, '#5b3a26', 600, 'center');
}

export function drawHelp(ctx, ui) {
  dim(ctx);
  drawCard(ctx, 290, 110, 700, 470, 'How to garden', '#5f9e5a');
  const lines = [
    'Walk with WASD or the arrow keys. Point at a tile and click to use your tool;',
    'if it is out of reach the gardener walks over first. Hold the mouse to keep going.',
    '',
    '1  Hoe: pull weeds and clear withered plants for compost; hoe compost into tired soil.',
    '2  Watering can: a pour keeps a tile moist for a night or two. Refill at the well (R).',
    '3  Seeds: Q / E or the wheel picks a seed. Each crop only grows in its seasons.',
    '4  Basket: pick ripe crops (they glow). Rich soil gives one extra.',
    '',
    'A crop grows one stage step each night its soil is moist. Dry nights make it',
    'thirsty; three in a row and it withers. Rain and snow water every bed for you.',
    'Heatwaves dry the soil twice as fast. When a season ends, crops out of season wither.',
    '',
    'Sell at the Fair Cart (B) and fill the Harvest Fair orders for bonus coins and',
    'ribbons. Ten ribbons win the Blue Thimble. Sleep (Z) ends the day; P pauses.',
  ];
  lines.forEach((s, i) => drawText(ctx, s, 316, 160 + i * 26, 15, COLORS.ink, s.match(/^\d/) ? 700 : 600));
  button(ctx, ui, 560, 528, 160, 38, 'Back to the beds', 'close');
}

export function drawPause(ctx, ui) {
  dim(ctx);
  drawCard(ctx, 440, 230, 400, 200, 'Paused', '#3b4a7a');
  drawText(ctx, 'The garden waits for you.', 640, 300, 18, COLORS.ink, 700, 'center');
  button(ctx, ui, 520, 340, 240, 42, 'Resume  [P]', 'close');
}

export function drawMarket(ctx, ui, state) {
  // The cart opens over the garden only, so the calendar, satchel and orders stay in view.
  ctx.fillStyle = 'rgba(30,28,40,0.42)';
  ctx.fillRect(0, 52, 900, 668);
  const season = seasonOf(state.day);
  const X = 22;
  const Y = 72;
  drawCard(ctx, X, Y, 856, 556, `Fair Cart · ${seasonTitle(season)} seeds and prices`, '#c8553d');
  drawText(ctx, 'Seeds in season', X + 20, Y + 46, 15, COLORS.ink, 800);
  seedsOnSale(state.day).forEach((id, i) => {
    const crop = CROPS[id];
    const y = Y + 60 + i * 62;
    ctx.fillStyle = '#f7efdd';
    ctx.beginPath();
    ctx.roundRect(X + 14, y, 420, 56, 10);
    ctx.fill();
    drawSeedPacket(ctx, id, X + 42, y + 28, 40);
    drawText(ctx, crop.name, X + 70, y + 16, 15, COLORS.ink, 800);
    const regrow = crop.regrow ? `, again every ${crop.regrow}` : '';
    drawText(ctx, `${nightsToRipe(crop)} nights${regrow}`, X + 70, y + 34, 11, COLORS.inkSoft, 600);
    drawText(ctx, `sells ${crop.price}${crop.yield > 1 ? ` ×${crop.yield}` : ''} · ${crop.seasons.map((x) => seasonTitle(x).slice(0, 3)).join('/')}`, X + 70, y + 48, 11, COLORS.inkSoft, 600);
    button(ctx, ui, X + 286, y + 14, 62, 28, `${crop.seedCost}`, 'buy', { enabled: state.inv.coins >= crop.seedCost, data: { id, packs: 1 } });
    button(ctx, ui, X + 354, y + 14, 72, 28, `5 · ${crop.seedCost * 5}`, 'buy', { enabled: state.inv.coins >= crop.seedCost * 5, data: { id, packs: 5 }, color: '#d2883c' });
  });
  drawPlanner(ctx, state, X + 14, Y + 260 + Math.max(0, seedsOnSale(state.day).length - 3) * 62);
  const RX = X + 450;
  drawText(ctx, 'Sell your harvest', RX, Y + 46, 15, COLORS.ink, 800);
  const held = CROP_ORDER.filter((id) => state.inv.produce[id] > 0);
  if (held.length === 0) drawText(ctx, 'Nothing picked yet. Ripe crops glow in the beds.', RX, Y + 80, 13, COLORS.inkSoft, 600);
  held.slice(0, 5).forEach((id, i) => {
    const y = Y + 60 + i * 48;
    const n = state.inv.produce[id];
    const p = sellPrice(id, state.day);
    ctx.fillStyle = '#eef6df';
    ctx.beginPath();
    ctx.roundRect(RX - 6, y, 396, 42, 10);
    ctx.fill();
    drawProduceIcon(ctx, id, RX + 18, y + 19, 26);
    drawText(ctx, `${n} × ${CROPS[id].short} @ ${p}`, RX + 42, y + 21, 14, COLORS.ink, 700);
    button(ctx, ui, RX + 250, y + 7, 132, 28, `Sell all · ${n * p}`, 'sell', { data: { id }, color: '#5f9e5a' });
  });
  const oy = Y + 330;
  drawText(ctx, 'Harvest Fair orders: bonus coins and a ribbon', RX, oy, 14, COLORS.ink, 800);
  state.orders.forEach((o, i) => {
    const y = oy + 16 + i * 46;
    ctx.fillStyle = o.done ? '#e7f3dc' : '#f7efdd';
    ctx.beginPath();
    ctx.roundRect(RX - 6, y, 396, 40, 10);
    ctx.fill();
    drawProduceIcon(ctx, o.id, RX + 16, y + 18, 22);
    drawText(ctx, `${o.qty} ${CROPS[o.id].short} (have ${state.inv.produce[o.id]})`, RX + 38, y + 20, 13, COLORS.ink, 700);
    if (o.done) drawText(ctx, 'Delivered', RX + 380, y + 20, 13, '#4b8248', 800, 'right');
    else button(ctx, ui, RX + 250, y + 6, 132, 28, `Deliver · +${o.bonus}`, 'deliver', { enabled: canFill(state, o), data: { index: i }, color: '#5a8fd8' });
  });
  button(ctx, ui, X + 348, Y + 506, 160, 36, 'Close  [B]', 'close', { color: '#3b4a7a' });
}

/** What can still ripen before the season turns: the plant-now-or-wait choice, spelled out. */
function drawPlanner(ctx, state, x, y) {
  const left = DAYS_PER_SEASON - dayOfSeason(state.day) + 1;
  ctx.fillStyle = '#fbf1dc';
  ctx.beginPath();
  ctx.roundRect(x, y, 420, 196, 10);
  ctx.fill();
  drawText(ctx, `Planner · ${left} night${left === 1 ? '' : 's'} left in ${seasonTitle(seasonOf(state.day))}`, x + 14, y + 20, 14, COLORS.ink, 800);
  const next = SEASONS[(SEASONS.indexOf(seasonOf(state.day)) + 1) % SEASONS.length];
  seedsOnSale(state.day).slice(0, 5).forEach((id, i) => {
    const crop = CROPS[id];
    const need = nightsToRipe(crop);
    const carries = crop.seasons.includes(next);
    const ok = need <= left || carries;
    const yy = y + 46 + i * 28;
    drawProduceIcon(ctx, id, x + 24, yy, 18);
    drawText(ctx, crop.short, x + 44, yy, 13, COLORS.ink, 700);
    const note = carries ? `keeps growing into ${seasonTitle(next)}` : need <= left ? `ripens in time (${need} of ${left})` : `too slow now: needs ${need}`;
    drawText(ctx, note, x + 140, yy, 12, ok ? '#4b8248' : '#c8553d', 700);
  });
  drawText(ctx, 'Crops out of season wither when the season turns.', x + 14, y + 182, 11, COLORS.inkSoft, 600);
}

export function drawNight(ctx, ui, state, report, k) {
  ctx.fillStyle = `rgba(29,35,64,${0.55 + 0.35 * Math.min(1, k)})`;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // stars
  ctx.fillStyle = '#fff6d6';
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.3 + ((i * 37) % 10) / 14;
    ctx.beginPath();
    ctx.arc((i * 211) % VIEW.w, (i * 97) % 260 + 20, 1.2 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffe9a6';
  ctx.beginPath();
  ctx.arc(1080, 110, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(29,35,64,1)';
  ctx.beginPath();
  ctx.arc(1096, 98, 32, 0, Math.PI * 2);
  ctx.fill();
  drawCard(ctx, 380, 170, 520, 380, `Good night · ${seasonTitle(seasonOf(report.day))} ${dayOfSeason(report.day)}`, '#3b4a7a');
  const rows = [
    ['Crops that grew a stage', report.grew, '#4b8248'],
    ['Crops now ripe', report.ripened, '#c98a12'],
    ['Thirsty crops (no water)', report.thirsty, '#c8553d'],
    ['Withered', report.withered + report.frost, '#8a6a45'],
    ['New weeds', report.weeds, '#5c7a2a'],
  ];
  rows.forEach(([label, n, color], i) => {
    drawText(ctx, label, 412, 222 + i * 34, 16, COLORS.ink, 600);
    drawText(ctx, String(n), 860, 222 + i * 34, 18, color, 800, 'right');
  });
  if (report.frost > 0) drawText(ctx, `The season turned: ${report.frost} out-of-season crop${report.frost > 1 ? 's' : ''} withered.`, 412, 396, 13, '#8a6a45', 700);
  drawText(ctx, report.nextHint, 412, 424, 14, COLORS.inkSoft, 700);
  button(ctx, ui, 540, 480, 200, 44, 'Wake up  [Space]', 'wake', { size: 16, color: '#5f9e5a' });
}

export function drawFair(ctx, ui, fair) {
  dim(ctx, 0.5);
  drawCard(ctx, 360, 150, 560, 400, `${seasonTitle(fair.season)} Harvest Fair`, '#5a8fd8');
  drawText(ctx, `Orders filled this season: ${fair.filled} of 3`, 392, 212, 18, COLORS.ink, 700);
  drawText(ctx, `Coins earned this season: ${fair.earned}`, 392, 248, 18, COLORS.ink, 700);
  drawText(ctx, `Ribbons: ${fair.ribbons} of 10 toward the Blue Thimble`, 392, 284, 18, COLORS.ink, 700);
  drawText(ctx, fair.ribbons >= 10 ? 'The village awards you the Blue Thimble. The acre is yours to keep!' : `Next: ${seasonTitle(fair.next)}. New seeds and three new orders are at the cart.`, 392, 330, 14, COLORS.inkSoft, 700);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i < fair.ribbons ? '#5a8fd8' : '#e2d6bd';
    ctx.beginPath();
    ctx.roundRect(392 + i * 30, 360, 22, 34, 4);
    ctx.fill();
  }
  button(ctx, ui, 540, 480, 200, 44, 'On to the beds', 'close', { size: 16 });
}
