// The interface around the beds: the top bar (clock, energy, can, coins, sleep), the side panel
// (the season's calendar with its forecast, the satchel of seeds and harvest, the Harvest Fair's
// orders), the tool hotbar, the hover card for a tile and the message toast. Each clickable thing
// registers a button so main.js can route clicks to it.

import { CAN_CAPACITY, COLORS, DAYS_PER_SEASON, ENERGY_MAX, HOTBAR, PANEL, SEASONS, SEASON_TINT, VIEW } from './config.js';
import { CROPS, CROP_ORDER, STAGE_NAMES, growsIn } from './crops.js';
import { clockText, dayOfSeason, forecast, seasonOf, seasonTitle, weatherOf, yearOf, WEATHER } from './calendar.js';
import { cropStage, nightsLeft } from './garden.js';
import { fertilityWord, moistureWord } from './soil.js';
import { RIBBONS_FOR_THIMBLE } from './market.js';
import { drawProduceIcon, drawSeedPacket } from './art/plants.js';
import { drawTool } from './art/tools.js';
import { drawWeatherIcon } from './art/weather.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Hoe' },
  { id: 'can', key: '2', name: 'Watering Can' },
  { id: 'seeds', key: '3', name: 'Seeds' },
  { id: 'basket', key: '4', name: 'Basket' },
];

function text(ctx, s, x, y, size, color = COLORS.ink, weight = 600, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/** Text wrapped to `maxW`, at most `maxLines` lines, the last ending in an ellipsis if cut. */
function wrapped(ctx, s, x, y, maxW, size, color, lineH, maxLines) {
  ctx.font = `600 ${size}px ${FONT}`;
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] += '…';
  }
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineH, size, color, 600));
}

function card(ctx, x, y, w, h, title, tint) {
  ctx.fillStyle = 'rgba(60,40,20,0.12)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 4, w, h, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.card;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.cardEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 26, [12, 12, 0, 0]);
    ctx.fill();
    text(ctx, title, x + 12, y + 14, 14, '#ffffff', 700);
  }
}

function bar(ctx, x, y, w, h, k, fill, back = 'rgba(0,0,0,0.12)') {
  ctx.fillStyle = back;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(h, w * Math.max(0, Math.min(1, k))), h, h / 2);
  ctx.fill();
}

export function drawTopBar(ctx, state, ui, musicOn) {
  const season = seasonOf(state.day);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, VIEW.w, 52);
  ctx.fillStyle = COLORS.paperDeep;
  ctx.fillRect(0, 48, VIEW.w, 4);
  // logo
  ctx.fillStyle = SEASON_TINT[season].banner;
  ctx.beginPath();
  ctx.arc(28, 26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(21, 14, 14, 18, [7, 7, 3, 3]);
  ctx.fill();
  ctx.fillStyle = SEASON_TINT[season].banner;
  for (const [dx, dy] of [[25, 19], [31, 19], [28, 24], [25, 28], [31, 28]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'Thimble Acre', 52, 26, 22, COLORS.ink, 800);
  // clock: a sun crossing an arc
  const k = (state.minutes - 360) / (22 * 60 - 360);
  ctx.strokeStyle = '#e2cfa8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(262, 40, 26, Math.PI, 0);
  ctx.stroke();
  const a = Math.PI + Math.PI * Math.max(0, Math.min(1, k));
  ctx.fillStyle = k > 0.75 ? '#e46f4e' : '#f6b73c';
  ctx.beginPath();
  ctx.arc(262 + Math.cos(a) * 26, 40 + Math.sin(a) * 26, 6, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, clockText(state.minutes), 300, 26, 20, COLORS.ink, 800);
  // energy
  text(ctx, 'Energy', 380, 17, 11, COLORS.inkSoft, 700);
  bar(ctx, 380, 28, 130, 12, state.energy / ENERGY_MAX, state.energy < 20 ? '#e46f4e' : '#7cbf5a');
  text(ctx, `${Math.round(state.energy)}`, 516, 34, 13, COLORS.ink, 700);
  // water
  text(ctx, 'Can', 556, 17, 11, COLORS.inkSoft, 700);
  bar(ctx, 556, 28, 110, 12, state.can / CAN_CAPACITY, COLORS.water);
  text(ctx, `${state.can}/${CAN_CAPACITY}`, 672, 34, 13, COLORS.ink, 700);
  // coins
  ctx.fillStyle = COLORS.coin;
  ctx.beginPath();
  ctx.arc(728, 26, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.coinDeep;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'T', 728, 27, 12, COLORS.coinDeep, 800, 'center');
  text(ctx, `${state.inv.coins}`, 746, 26, 20, COLORS.ink, 800);
  // sleep button
  const sb = { x: 1120, y: 9, w: 148, h: 34 };
  ctx.fillStyle = '#3b4a7a';
  ctx.beginPath();
  ctx.roundRect(sb.x, sb.y, sb.w, sb.h, 17);
  ctx.fill();
  ctx.fillStyle = '#ffe9a6';
  ctx.beginPath();
  ctx.arc(sb.x + 22, sb.y + 17, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b4a7a';
  ctx.beginPath();
  ctx.arc(sb.x + 26, sb.y + 14, 7, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'Sleep  [Z]', sb.x + 40, sb.y + 18, 15, '#ffffff', 700);
  ui.buttons.push({ ...sb, action: 'sleep' });
  text(ctx, musicOn ? 'Music on [M]' : 'Music off [M]', 1012, 18, 11, COLORS.inkSoft, 600);
  text(ctx, 'Help [H]', 1012, 36, 11, COLORS.inkSoft, 600);
}

export function drawCalendar(ctx, state) {
  const season = seasonOf(state.day);
  const x = PANEL.x + 8;
  const y = PANEL.y + 8;
  const w = PANEL.w - 16;
  card(ctx, x, y, w, 208, `${seasonTitle(season)} · Day ${dayOfSeason(state.day)} of ${DAYS_PER_SEASON} · Year ${yearOf(state.day)}`, SEASON_TINT[season].banner);
  const start = state.day - (dayOfSeason(state.day) - 1);
  const cw = 54;
  const ch = 44;
  for (let i = 0; i < DAYS_PER_SEASON; i++) {
    const cx = x + 12 + (i % 6) * (cw + 4);
    const cy = y + 34 + Math.floor(i / 6) * (ch + 4);
    const d = start + i;
    const isToday = d === state.day;
    const past = d < state.day;
    ctx.fillStyle = isToday ? '#fff1c7' : past ? '#efe6d3' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 6);
    ctx.fill();
    ctx.strokeStyle = isToday ? COLORS.accent : '#e2d3b4';
    ctx.lineWidth = isToday ? 2.5 : 1;
    ctx.stroke();
    text(ctx, String(i + 1), cx + 6, cy + 10, 11, past ? '#a39a8a' : COLORS.ink, 700);
    const known = d <= state.day + 2;
    if (known) drawWeatherIcon(ctx, weatherOf(state.seed, d), cx + cw / 2 + 6, cy + ch / 2 + 4, 0.85);
    else text(ctx, '·', cx + cw / 2 + 6, cy + ch / 2 + 4, 16, '#c9bba0', 700, 'center');
    if (i === DAYS_PER_SEASON - 1) {
      ctx.fillStyle = '#5a8fd8';
      ctx.beginPath();
      ctx.moveTo(cx + cw - 12, cy + 4);
      ctx.lineTo(cx + cw - 4, cy + 4);
      ctx.lineTo(cx + cw - 4, cy + 16);
      ctx.lineTo(cx + cw - 8, cy + 12);
      ctx.lineTo(cx + cw - 12, cy + 16);
      ctx.closePath();
      ctx.fill();
    }
    if (past) {
      ctx.strokeStyle = 'rgba(150,130,100,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + 8, cy + ch - 8);
      ctx.lineTo(cx + cw - 8, cy + 8);
      ctx.stroke();
    }
  }
  // forecast line and seasons strip
  const fc = forecast(state.seed, state.day, 3);
  const today = WEATHER[fc[0].weather];
  const tomorrow = WEATHER[fc[1].weather];
  text(ctx, `Today: ${today.name}   Tomorrow: ${tomorrow.name}`, x + 12, y + 146, 13, COLORS.ink, 700);
  text(ctx, today.waters ? 'The beds are soaked: no watering needed.' : today.evaporation >= 2 ? 'Heat dries the soil twice as fast tonight.' : 'Soil dries a little overnight.', x + 12, y + 164, 12, COLORS.inkSoft, 600);
  for (let i = 0; i < 4; i++) {
    const s = SEASONS[i];
    const sx = x + 12 + i * 85;
    ctx.fillStyle = s === season ? SEASON_TINT[s].banner : '#efe6d3';
    ctx.beginPath();
    ctx.roundRect(sx, y + 178, 80, 20, 10);
    ctx.fill();
    text(ctx, seasonTitle(s), sx + 40, y + 189, 12, s === season ? '#ffffff' : '#9a8f7c', 700, 'center');
  }
}

export function drawSatchel(ctx, state, ui) {
  const season = seasonOf(state.day);
  const x = PANEL.x + 8;
  const y = PANEL.y + 224;
  const w = PANEL.w - 16;
  card(ctx, x, y, w, 222, 'Satchel', '#8b6a48');
  text(ctx, 'Seeds', x + 12, y + 40, 12, COLORS.inkSoft, 700);
  text(ctx, `Compost ${state.inv.compost}`, x + w - 12, y + 40, 12, '#6e4a30', 700, 'right');
  const cell = 42;
  CROP_ORDER.forEach((id, i) => {
    const cx = x + 12 + i * cell;
    const cy = y + 52;
    const n = state.inv.seeds[id];
    const inSeason = growsIn(CROPS[id], season);
    const chosen = state.seedChoice === id;
    ctx.fillStyle = chosen ? '#fff1c7' : '#f7efdd';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cell - 4, 52, 6);
    ctx.fill();
    if (chosen) {
      ctx.strokeStyle = COLORS.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.globalAlpha = n > 0 && inSeason ? 1 : 0.38;
    drawSeedPacket(ctx, id, cx + (cell - 4) / 2, cy + 22, 30);
    ctx.globalAlpha = 1;
    text(ctx, `${n}`, cx + (cell - 4) / 2, cy + 45, 12, n > 0 ? COLORS.ink : '#b3a68d', 800, 'center');
    ui.buttons.push({ x: cx, y: cy, w: cell - 4, h: 52, action: 'seed', id });
  });
  text(ctx, 'Harvest', x + 12, y + 122, 12, COLORS.inkSoft, 700);
  CROP_ORDER.forEach((id, i) => {
    const cx = x + 12 + i * cell;
    const cy = y + 132;
    const n = state.inv.produce[id];
    ctx.fillStyle = n > 0 ? '#eef6df' : '#f7efdd';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cell - 4, 52, 6);
    ctx.fill();
    ctx.globalAlpha = n > 0 ? 1 : 0.3;
    drawProduceIcon(ctx, id, cx + (cell - 4) / 2, cy + 20, 24);
    ctx.globalAlpha = 1;
    text(ctx, `${n}`, cx + (cell - 4) / 2, cy + 45, 12, n > 0 ? COLORS.ink : '#b3a68d', 800, 'center');
  });
  const sel = CROPS[state.seedChoice];
  wrapped(ctx, `${sel.name}: ${sel.blurb}`, x + 12, y + 197, w - 24, 11, COLORS.inkSoft, 14, 2);
}

export function satchelSlot(id) {
  const i = CROP_ORDER.indexOf(id);
  return { x: PANEL.x + 20 + i * 42 + 19, y: PANEL.y + 224 + 152 };
}

export function drawOrders(ctx, state) {
  const x = PANEL.x + 8;
  const y = PANEL.y + 454;
  const w = PANEL.w - 16;
  card(ctx, x, y, w, 206, 'Harvest Fair orders', '#c8553d');
  state.orders.forEach((o, i) => {
    const oy = y + 34 + i * 46;
    const crop = CROPS[o.id];
    const have = state.inv.produce[o.id];
    ctx.fillStyle = o.done ? '#e7f3dc' : '#f7efdd';
    ctx.beginPath();
    ctx.roundRect(x + 10, oy, w - 20, 40, 8);
    ctx.fill();
    drawProduceIcon(ctx, o.id, x + 30, oy + 18, 24);
    text(ctx, `${o.who}: ${o.qty} ${crop.short}`, x + 52, oy + 13, 13, COLORS.ink, 700);
    if (o.done) text(ctx, 'Delivered · ribbon won', x + 52, oy + 29, 11, '#4b8248', 700);
    else {
      bar(ctx, x + 52, oy + 25, 120, 8, have / o.qty, have >= o.qty ? '#7cbf5a' : '#e9b35a');
      text(ctx, `${Math.min(have, o.qty)}/${o.qty}`, x + 180, oy + 29, 11, COLORS.inkSoft, 700);
    }
    text(ctx, `+${o.bonus}`, x + w - 20, oy + 20, 14, COLORS.coinDeep, 800, 'right');
  });
  // ribbons toward the Blue Thimble
  text(ctx, `Ribbons ${state.ribbons}/${RIBBONS_FOR_THIMBLE} for the Blue Thimble`, x + 12, y + 186, 12, COLORS.inkSoft, 700);
  for (let i = 0; i < RIBBONS_FOR_THIMBLE; i++) {
    ctx.fillStyle = i < state.ribbons ? '#5a8fd8' : '#e2d6bd';
    ctx.beginPath();
    ctx.roundRect(x + 236 + i * 11, y + 180, 8, 12, 2);
    ctx.fill();
  }
}

export function drawHotbar(ctx, state, ui) {
  const { x, y, w, h } = HOTBAR;
  ctx.fillStyle = 'rgba(50,35,20,0.25)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 4, w, h, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,250,238,0.96)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.cardEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  TOOLS.forEach((tool, i) => {
    const sx = x + 8 + i * 74;
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#fff1c7' : '#f4ead6';
    ctx.beginPath();
    ctx.roundRect(sx, y + 7, 68, h - 14, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = COLORS.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawTool(ctx, tool.id, sx + 34, y + 30, 0.9, { can: state.can, color: CROPS[state.seedChoice].art.fruit });
    text(ctx, tool.key, sx + 8, y + 16, 11, COLORS.inkSoft, 800);
    text(ctx, tool.name.split(' ').pop(), sx + 34, y + h - 15, 10, COLORS.inkSoft, 700, 'center');
    ui.buttons.push({ x: sx, y: y + 7, w: 68, h: h - 14, action: 'tool', id: tool.id });
  });
  const crop = CROPS[state.seedChoice];
  const ix = x + 312;
  drawSeedPacket(ctx, crop.id, ix + 20, y + h / 2, 38);
  text(ctx, crop.name, ix + 46, y + 20, 14, COLORS.ink, 800);
  text(ctx, `${state.inv.seeds[crop.id]} seeds · ${crop.stageNights.reduce((a, b) => a + b, 0)} nights · sells ${crop.price}`, ix + 46, y + 38, 11, COLORS.inkSoft, 600);
  text(ctx, 'Q / E or wheel: change seed', ix + 46, y + 53, 10, '#9a8f7c', 600);
}

/** The card beside a hovered tile: what grows there and how its soil is. */
export function drawTileCard(ctx, tile, x, y) {
  const lines = [];
  if (tile.crop) {
    const crop = CROPS[tile.crop.id];
    const stage = cropStage(tile);
    lines.push([crop.name, 13, COLORS.ink, 800]);
    if (tile.crop.dead) lines.push(['Withered: clear it with the hoe', 11, '#a8432f', 700]);
    else if (stage === 4) lines.push(['Ripe! Pick it with the basket', 11, '#4b8248', 700]);
    else {
      const n = nightsLeft(tile);
      lines.push([`${STAGE_NAMES[stage][0].toUpperCase()}${STAGE_NAMES[stage].slice(1)} · ${n} watered night${n === 1 ? '' : 's'} to ripe`, 11, COLORS.inkSoft, 700]);
    }
    if (tile.crop.wilted && !tile.crop.dead) lines.push(['Thirsty: water it today!', 11, '#c8553d', 700]);
  } else if (tile.weed) lines.push(['A weed', 13, COLORS.ink, 800], ['Hoe it out for compost', 11, COLORS.inkSoft, 700]);
  else lines.push(['Bare soil', 13, COLORS.ink, 800], ['Plant a seed here', 11, COLORS.inkSoft, 700]);
  lines.push([`Soil: ${moistureWord(tile.moisture)} · ${fertilityWord(tile.fertility)}`, 11, '#6e4a30', 700]);
  const w = 214;
  const h = 14 + lines.length * 17;
  const bx = Math.min(x + 30, 900 - w - 6);
  const by = Math.max(60, y - h - 30);
  ctx.fillStyle = 'rgba(255,250,238,0.97)';
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.cardEdge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  lines.forEach(([s, size, color, weight], i) => text(ctx, s, bx + 10, by + 15 + i * 17, size, color, weight));
}

export function drawToast(ctx, toast) {
  if (!toast || toast.life <= 0) return;
  ctx.globalAlpha = Math.min(1, toast.life / 0.3);
  ctx.font = `700 15px ${FONT}`;
  const w = ctx.measureText(toast.text).width + 36;
  ctx.fillStyle = 'rgba(43,42,51,0.88)';
  ctx.beginPath();
  ctx.roundRect(450 - w / 2, 112, w, 34, 17);
  ctx.fill();
  text(ctx, toast.text, 450, 130, 15, '#fff6df', 700, 'center');
  ctx.globalAlpha = 1;
}

export { text as drawText, card as drawCard, bar as drawBar, wrapped as drawWrapped };
