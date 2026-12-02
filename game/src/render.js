// One frame of the garden: ground, fixtures, beds and soil, crops and the gardener drawn back to
// front, the weather and the evening light over them, the tool in hand at the cursor, and the
// interface around it all.

import { BED_ORIGINS, CART, GARDEN, VIEW, WELL } from './config.js';
import { CROPS } from './crops.js';
import { seasonOf, weatherOf } from './calendar.js';
import { cropStage } from './garden.js';
import { tileCenter } from './soil.js';
import { drawBedFrame, drawCart, drawCottage, drawGround, drawSoil, drawTree, drawWell } from './art/scenery.js';
import { drawCrop, drawProduceIcon } from './art/plants.js';
import { drawGardener } from './art/gardener.js';
import { drawTool } from './art/tools.js';
import { drawDaylight, drawSky } from './art/weather.js';
import { drawParticles } from './particles.js';
import { drawCalendar, drawHotbar, drawOrders, drawSatchel, drawTileCard, drawToast, drawTopBar } from './hud.js';

export function drawGarden(ctx, game) {
  const { state, ui, particles, t } = game;
  const season = seasonOf(state.day);
  const weather = weatherOf(state.seed, state.day);
  ctx.save();
  ctx.beginPath();
  ctx.rect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
  ctx.clip();
  drawGround(ctx, season, 11);
  drawTree(ctx, 850, 650, 1.0, season);
  drawTree(ctx, 196, 596, 0.75, season);
  drawCottage(ctx);
  for (let b = 0; b < BED_ORIGINS.length; b++) drawBedFrame(ctx, b);
  for (const tile of state.tiles) drawSoil(ctx, tile, 5, season, tile === game.hover);
  // crops and the gardener, back to front
  const things = [];
  for (const tile of state.tiles) {
    if (!tile.crop) continue;
    const c = tileCenter(tile);
    things.push({ y: c.y + 16, draw: () => drawCrop(ctx, tile.crop.id, cropStage(tile), c.x, c.y + 16, { t, phase: tile.col * 1.3 + tile.row * 0.7 + tile.bed, wilted: tile.crop.wilted, dead: tile.crop.dead, pop: tile.crop.pop, size: 1.3 }) });
  }
  const g = state.gardener;
  const nearWell = Math.hypot(g.x - WELL.x, g.y - WELL.y) < 90;
  const nearCart = Math.hypot(g.x - (CART.x + CART.w / 2), g.y - (CART.y + CART.h / 2)) < 110;
  things.push({ y: WELL.y + 20, draw: () => drawWell(ctx, nearWell) });
  things.push({ y: CART.y + CART.h, draw: () => drawCart(ctx, nearCart, season) });
  things.push({ y: g.y + 22, draw: () => drawGardener(ctx, g, state.tool, { t, can: state.can, seedColor: CROPS[state.seedChoice].art.fruit }) });
  things.sort((a, b) => a.y - b.y);
  for (const th of things) th.draw();
  drawSky(ctx, weather, t);
  drawDaylight(ctx, state.minutes);
  // reach ring around the hovered tile when it is too far
  if (game.hover && game.hoverFar) {
    const c = tileCenter(game.hover);
    ctx.strokeStyle = 'rgba(255,250,220,0.6)';
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawParticles(ctx, particles, (id, x, y, s) => drawProduceIcon(ctx, id, x, y, s));
  ctx.restore();

  ui.buttons.length = 0;
  drawTopBar(ctx, state, ui, game.musicOn);
  ctx.fillStyle = '#efe2c6';
  ctx.fillRect(GARDEN.x + GARDEN.w, GARDEN.y, VIEW.w - GARDEN.w, GARDEN.h);
  drawCalendar(ctx, state);
  drawSatchel(ctx, state, ui);
  drawOrders(ctx, state);
  drawHotbar(ctx, state, ui);
  if (game.hover && game.mode === 'play') {
    const c = tileCenter(game.hover);
    drawTileCard(ctx, game.hover, c.x, c.y);
  }
  drawToast(ctx, game.toast);
  // the tool in hand, at the cursor, over everything in the garden
  const m = game.cursor;
  if (m && m.x < GARDEN.w && m.y > GARDEN.y && game.mode === 'play') {
    const pouring = state.tool === 'can' && game.pourTime > 0;
    drawTool(ctx, state.tool, m.x + 20, m.y - 14, 1.5, { tilt: pouring ? 0.65 : state.tool === 'hoe' && game.swingTime > 0 ? -0.6 : 0.1, can: state.can, color: CROPS[state.seedChoice].art.fruit });
  }
}
