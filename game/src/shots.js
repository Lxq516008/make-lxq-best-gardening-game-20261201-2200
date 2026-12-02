// Staged scenes for the screenshots: `?shot=<name>&seed=<n>` builds a garden partway through a
// season with the game's own rules and objects, poses the gardener and the cursor, and draws one
// frame. Every scene is the real game rendering; nothing is painted on top.

import { CROPS, nightsToRipe } from './crops.js';
import { DAYS_PER_SEASON } from './config.js';
import { newGame } from './state.js';
import { morning } from './garden.js';
import { tileCenter } from './soil.js';
import { makeRng } from './rng.js';
import { postOrders } from './market.js';
import { pourStream, sparkle, flyTo, floatText, splash } from './particles.js';
import { satchelSlot } from './hud.js';
import { weatherOf } from './calendar.js';

function tile(state, bed, col, row) {
  return state.tiles.find((t) => t.bed === bed && t.col === col && t.row === row);
}

/** Put crop `id` on a tile at a stage: `frac` 0 just sown .. 1 ripe. */
function grow(state, bed, col, row, id, frac, moisture = 2, extra = {}) {
  const t = tile(state, bed, col, row);
  const crop = CROPS[id];
  t.crop = { id, nights: Math.round(nightsToRipe(crop) * frac), dryNights: 0, wilted: false, dead: false, picks: 0, regrowLeft: 0, plantedDay: 0, pop: 0, grew: 0, ...extra };
  t.moisture = moisture;
  return t;
}

function rows(state, bed, id, fracs, moist) {
  let i = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const f = fracs[i % fracs.length];
    if (f !== null) grow(state, bed, c, r, id, f, moist[i % moist.length]);
    i++;
  }
}

const SCENES = {
  // Summer, mid-morning: every bed in a different crop and stage, the can pouring on a pepper.
  cover(game) {
    const s = game.state;
    s.day = DAYS_PER_SEASON + 5;
    s.seed = seedWith(s.day, 'sunny', s.seed);
    s.minutes = 9 * 60 + 40;
    rows(s, 0, 'emberpep', [1, 1, 0.75, 0.6, 0.75, 0.45, 0.3, 0.6, 0.45, 0.2, 0.1, 0], [2, 2, 1, 2, 0, 1]);
    rows(s, 1, 'moonmelon', [0.95, 0.7, 0.7, 0.5, 0.5, 0.35, 0.35, 1, 0.2, 0.1, 0.05, 0], [1, 2, 2, 0, 1]);
    rows(s, 2, 'dewpea', [1, 1, 0.8, 0.6, 0.45, 0.3, 0.15, 0, 1, 0.65, 0.5, 0.2], [2, 1, 3]);
    rows(s, 3, 'puddlesquash', [0.9, 0.75, 0.55, 0.4, 1, 0.3, 0.2, null, 0.1, 0, null, 0.6], [1, 2, 0]);
    rows(s, 4, 'thimbleberry', [1, 0.85, 0.7, 0.5, 0.35, 0.2, 0.1, 0, null, 0.6, 1, 0.4], [2, 2, 1]);
    rows(s, 5, 'sunbutton', [null, null, null, null, null, null, null, null, null, null, null, null], [0]);
    for (const [c, r] of [[1, 1], [2, 1], [1, 2]]) grow(s, 5, c, r, 'emberpep', 0, 2);
    tile(s, 5, 0, 0).weed = true;
    tile(s, 5, 3, 2).weed = true;
    tile(s, 3, 3, 1).weed = true;
    for (const [c, r] of [[1, 0], [2, 1], [0, 2]]) tile(s, 5, c, r).moisture = 1;
    tile(s, 0, 1, 1).crop.wilted = true;
    tile(s, 0, 1, 1).moisture = 0;
    tile(s, 4, 2, 0).fertility = 3;
    Object.assign(s.inv, { coins: 1486, compost: 3 });
    Object.assign(s.inv.seeds, { sunbutton: 0, dewpea: 4, emberpep: 6, puddlesquash: 2, moonmelon: 3, thimbleberry: 1 });
    Object.assign(s.inv.produce, { emberpep: 3, dewpea: 9, thimbleberry: 7, moonmelon: 1, sunbutton: 2 });
    s.orders = postOrders(s.seed, s.day - 4);
    s.ribbons = 3;
    s.tool = 'can';
    s.can = 8;
    s.energy = 72;
    s.seedChoice = 'emberpep';
    const target = tile(s, 0, 2, 1);
    target.moisture = 2;
    target.splash = 0.8;
    s.gardener = { x: 230, y: 240, face: -1, step: 0, moving: false, target: null };
    const c = tileCenter(target);
    game.cursor = { x: c.x - 26, y: c.y - 46, inside: true };
    game.pourTime = 0.3;
    const a = 0.65;
    const sx = game.cursor.x + 20 + (32 * Math.cos(a) + 11 * Math.sin(a)) * 1.5;
    const sy = game.cursor.y - 14 + (32 * Math.sin(a) - 11 * Math.cos(a)) * 1.5;
    for (let i = 0; i < 6; i++) pourStream(game.particles, sx, sy, c.x, c.y);
    splash(game.particles, c.x, c.y);
    game.particles.list.forEach((q, i) => { q.life *= 0.4 + (i % 5) * 0.12; q.y -= (i % 4) * 4; });
    game.t = 2.1;
  },
  // Autumn, late afternoon: lanternkins ripe and glowing, one just picked flying to the satchel.
  harvest(game) {
    const s = game.state;
    s.day = DAYS_PER_SEASON * 2 + 9;
    s.seed = seedWith(s.day, 'sunny', s.seed);
    s.minutes = 17 * 60 + 50;
    rows(s, 0, 'lanternkin', [1, 1, 0.85, 1, 0.7, 1, 0.55, 0.85, 0.4, 0.7, 1, 0.25], [1, 2]);
    rows(s, 1, 'lanternkin', [1, 0.9, 1, 0.7, 0.6, 0.45, 0.85, 0.3, 0.2, 0.1, 0.6, 0], [2, 1, 2]);
    rows(s, 2, 'frostleek', [1, 0.8, 0.6, 0.4, 1, 0.65, 0.45, 0.2, 0.9, 0.5, 0.15, 0], [2, 2, 1]);
    rows(s, 3, 'sunbutton', [1, 1, 1, 0.75, 0.75, 0.5, 0.5, 0.25, 0.25, 0, 0, 1], [1, 2]);
    rows(s, 4, 'puddlesquash', [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, null, null, 1], [1, 2, 0]);
    rows(s, 5, 'thimbleberry', [1, 0.85, 0.6, 0.35, 0.85, 1, null, 0.2, 0.6, 0.4, 0.1, 0], [2, 1]);
    tile(s, 1, 3, 0).crop = null;
    tile(s, 5, 2, 1).weed = true;
    tile(s, 4, 1, 1).crop.dead = true;
    Object.assign(s.inv, { coins: 3214, compost: 5 });
    Object.assign(s.inv.seeds, { sunbutton: 7, dewpea: 0, lanternkin: 2, frostleek: 5, puddlesquash: 1, thimbleberry: 2 });
    Object.assign(s.inv.produce, { lanternkin: 4, frostleek: 3, sunbutton: 11, puddlesquash: 2, thimbleberry: 12 });
    s.orders = postOrders(s.seed, s.day - 8);
    s.orders[0].done = true;
    s.ribbons = 6;
    s.tool = 'basket';
    s.can = 5;
    s.energy = 41;
    s.seedChoice = 'lanternkin';
    s.gardener = { x: 470, y: 120 + 200, face: 1, step: 0, moving: false, target: null };
    const picked = tile(s, 1, 3, 0);
    const c = tileCenter(picked);
    game.cursor = { x: c.x + 6, y: c.y - 4, inside: true };
    sparkle(game.particles, c.x, c.y - 6, '#f08a2c');
    game.particles.list.forEach((q) => { q.x += q.vx * 0.18; q.y += q.vy * 0.18; q.life = 0.45; });
    const slot = satchelSlot('lanternkin');
    flyTo(game.particles, 'lanternkin', c.x, c.y - 6, slot.x, slot.y);
    game.particles.flyers[0].t = 0.38;
    floatText(game.particles, c.x, c.y - 40, '+2 Lanternkin', '#4b8248');
    game.t = 5.3;
  },
  // Spring, a rainy morning: young sprouts everywhere, the hoe out, a tile card showing its soil.
  rain(game) {
    const s = game.state;
    s.day = 6;
    s.minutes = 7 * 60 + 20;
    rows(s, 0, 'sunbutton', [0.75, 0.75, 0.5, 0.5, 0.25, 0.25, 0, 0, 1, 1, 0.5, 0.25], [3]);
    rows(s, 1, 'dewpea', [0.5, 0.35, 0.2, 0.1, 0.5, 0.35, 0.2, 0, 0.6, 0.45, 0.3, 0.15], [3]);
    rows(s, 2, 'thimbleberry', [0.25, 0.15, 0.1, 0, null, 0.35, null, 0.2, 0.1, null, 0, 0.3], [3]);
    rows(s, 3, 'sunbutton', [1, 0.75, 0.5, 0.25, 0, null, null, 0.75, 0.5, null, 0.25, 0], [3]);
    rows(s, 4, 'dewpea', [null, 0.2, null, 0.1, 0, null, 0.3, null, 0.4, 0, null, 0.2], [3]);
    for (const [b, c, r] of [[2, 0, 1], [4, 0, 0], [4, 2, 0], [4, 1, 2], [5, 1, 1], [5, 3, 0], [3, 2, 1]]) tile(s, b, c, r).weed = true;
    for (const t of s.tiles) t.moisture = 3;
    s.seed = seedWith(s.day, 'rain', s.seed);
    morning(s);
    Object.assign(s.inv, { coins: 248, compost: 2 });
    Object.assign(s.inv.seeds, { sunbutton: 5, dewpea: 2, thimbleberry: 1 });
    Object.assign(s.inv.produce, { sunbutton: 4 });
    s.orders = postOrders(s.seed, 0);
    s.ribbons = 0;
    s.tool = 'hoe';
    s.can = 12;
    s.energy = 94;
    s.seedChoice = 'dewpea';
    s.gardener = { x: 610, y: 330, face: 1, step: 0, moving: false, target: null };
    const weed = tile(s, 4, 2, 0);
    game.hover = weed;
    const c = tileCenter(weed);
    game.cursor = { x: c.x + 4, y: c.y + 2, inside: true };
    game.t = 8.4;
  },
  // Spring, day 8 at the Fair Cart: seeds in season, the harvest to sell, the orders to fill.
  market(game) {
    const s = game.state;
    s.day = 8;
    s.minutes = 13 * 60 + 10;
    rows(s, 0, 'sunbutton', [1, 1, 0.75, 0.75, 0.5, 0.5, 0.25, 0.25, 0, 0, 1, 1], [2, 1]);
    rows(s, 1, 'dewpea', [1, 0.8, 0.6, 0.4, 1, 0.8, 0.6, 0.4, 0.2, 0, 0.2, 0], [1, 2]);
    rows(s, 2, 'thimbleberry', [0.6, 0.5, 0.4, 0.3, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0, 0], [2]);
    Object.assign(s.inv, { coins: 412, compost: 2 });
    Object.assign(s.inv.seeds, { sunbutton: 3, dewpea: 1, thimbleberry: 2 });
    Object.assign(s.inv.produce, { sunbutton: 14, dewpea: 6, thimbleberry: 5, frostleek: 2 });
    s.orders = postOrders(s.seed, 0);
    s.tool = 'basket';
    s.gardener = { x: 770, y: 480, face: 1, step: 0, moving: false, target: null };
    game.mode = 'market';
    game.t = 3;
  },
  title(game) {
    game.mode = 'title';
    game.t = 1.2;
  },
};

/** A year seed whose day `day` has weather `kind`, so each scene's sky comes from the real calendar. */
function seedWith(day, kind, from) {
  for (let seed = from; seed < from + 5000; seed++) if (weatherOf(seed, day) === kind) return seed;
  return from;
}

export function stageShot(game, name, seed) {
  const rng = makeRng(seed * 977 + 13);
  Math.random = rng.next;
  game.state = newGame(seed);
  game.mode = 'play';
  (SCENES[name] ?? SCENES.cover)(game);
}
