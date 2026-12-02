// Thimble Acre: the loop. It owns the modes (title, play, cart, help, pause, night, fair), turns
// keys and clicks into garden actions, walks the gardener to tiles out of reach, runs the clock,
// ends the day, and gives every action its sound, particles and text.

import { CART, DAY_END_MIN, DAY_SECONDS, DAY_START_MIN, ENERGY_MAX, GARDEN, REACH, VIEW, WALK_SPEED, WELL } from './config.js';
import { CROPS, CROP_ORDER, growsIn } from './crops.js';
import { WEATHER, isLastDayOfSeason, seasonOf, weatherOf } from './calendar.js';
import { isRipe, morning, night, refillCan, useTool } from './garden.js';
import { tileAt, tileCenter } from './soil.js';
import { buySeeds, fillOrder, postOrders, sellAll } from './market.js';
import { hasSave, loadGame, newGame, saveGame } from './state.js';
import { endFrame, makeInput } from './input.js';
import { isMusicOn, sfx, toggleMusic, unlockAudio } from './audio.js';
import { crumbs, floatText, flyTo, makeParticles, pourStream, sparkle, splash, updateParticles } from './particles.js';
import { drawGarden } from './render.js';
import { satchelSlot, TOOLS } from './hud.js';
import { drawFair, drawHelp, drawMarket, drawNight, drawPause, drawTitle } from './screens.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = {
  mode: 'title',
  state: newGame(Date.now() % 100000),
  ui: { buttons: [] },
  particles: makeParticles(),
  t: 0,
  hover: null,
  hoverFar: false,
  cursor: null,
  toast: null,
  pourTime: 0,
  swingTime: 0,
  nightReport: null,
  nightTime: 0,
  fair: null,
  lastActTile: null,
  musicOn: isMusicOn(),
  seasonEarned: 0,
};

function fit() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(VIEW.w * scale * dpr);
  canvas.height = Math.round(VIEW.h * scale * dpr);
  canvas.style.width = `${VIEW.w * scale}px`;
  canvas.style.height = `${VIEW.h * scale}px`;
  canvas.style.left = `${(window.innerWidth - VIEW.w * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - VIEW.h * scale) / 2}px`;
  ctx.setTransform(canvas.width / VIEW.w, 0, 0, canvas.height / VIEW.h, 0, 0);
}

function say(text) {
  game.toast = { text, life: 2.2 };
  status.textContent = text;
}

// ---- actions -------------------------------------------------------------------------------

function act(tile) {
  const s = game.state;
  const c = tileCenter(tile);
  const wasRipe = isRipe(tile);
  const r = useTool(s, tile);
  if (!r.ok) {
    sfx('nope');
    say(r.text);
    return;
  }
  const g = s.gardener;
  g.face = c.x >= g.x ? 1 : -1;
  if (r.kind === 'water') {
    sfx('water');
    splash(game.particles, c.x, c.y);
    game.pourTime = 0.35;
  } else if (r.kind === 'plant') {
    sfx('plant');
    crumbs(game.particles, c.x, c.y + 8);
  } else if (r.kind === 'harvest') {
    sfx('harvest');
    sparkle(game.particles, c.x, c.y - 6, CROPS[r.cropId].art.fruit);
    const slot = satchelSlot(r.cropId);
    flyTo(game.particles, r.cropId, c.x, c.y - 6, slot.x, slot.y);
    floatText(game.particles, c.x, c.y - 26, r.text, '#4b8248');
    // a filled order's crop gets a nudge so the player knows to visit the cart
    const order = s.orders.find((o) => !o.done && o.id === r.cropId && s.inv.produce[o.id] >= o.qty);
    if (order && wasRipe) say(`${order.who}'s order is ready: deliver it at the Fair Cart (B)`);
  } else {
    sfx('hoe');
    crumbs(game.particles, c.x, c.y + 6);
    game.swingTime = 0.25;
    if (r.text) floatText(game.particles, c.x, c.y - 20, r.text, '#6e4a30');
  }
  game.lastActTile = tile;
}

/** Use the tool on `tile`, walking there first when it is out of reach. */
function request(tile) {
  const g = game.state.gardener;
  const c = tileCenter(tile);
  if (Math.hypot(c.x - g.x, c.y - g.y) <= REACH) {
    g.target = null;
    act(tile);
  } else {
    g.target = { x: c.x, y: c.y + 30, tile };
  }
}

function requestFixture(kind) {
  const g = game.state.gardener;
  const spot = kind === 'well' ? { x: WELL.x - 50, y: WELL.y + 40 } : { x: CART.x - 30, y: CART.y + 40 };
  const fx = kind === 'well' ? WELL.x : CART.x + CART.w / 2;
  const fy = kind === 'well' ? WELL.y : CART.y + CART.h / 2;
  if (Math.hypot(fx - g.x, fy - g.y) < 120) useFixture(kind);
  else g.target = { ...spot, fixture: kind };
}

function useFixture(kind) {
  if (kind === 'well') {
    if (refillCan(game.state)) {
      sfx('refill');
      say('Can filled to the brim');
      splash(game.particles, WELL.x, WELL.y);
    } else say('The can is already full');
  } else openMarket();
}

function openMarket() {
  game.mode = 'market';
  sfx('click');
}

function cycleSeed(dir) {
  const s = game.state;
  const season = seasonOf(s.day);
  const list = CROP_ORDER.filter((id) => growsIn(CROPS[id], season));
  let i = list.indexOf(s.seedChoice);
  i = (i + dir + list.length) % list.length;
  s.seedChoice = list[i];
  s.tool = 'seeds';
  sfx('click');
}

function sleep() {
  const s = game.state;
  const report = night(s);
  report.day = s.day;
  const endSeason = isLastDayOfSeason(s.day);
  s.day += 1;
  s.minutes = DAY_START_MIN;
  s.energy = ENERGY_MAX;
  for (const t of s.tiles) if (t.crop) t.crop.grew = 0;
  morning(s);
  const w = WEATHER[weatherOf(s.seed, s.day)];
  report.nextHint = w.waters ? `Tomorrow: ${w.name.toLowerCase()} waters every bed for you.` : w.evaporation >= 2 ? 'Tomorrow: a heatwave. Water deep and early.' : `Tomorrow looks ${w.name.toLowerCase()}. Check the dry beds.`;
  game.nightReport = report;
  game.nightTime = 0;
  game.mode = 'night';
  game.state.gardener.target = null;
  sfx('night');
  if (endSeason) {
    const filled = s.orders.filter((o) => o.done).length;
    game.fair = { season: seasonOf(s.day - 1), next: seasonOf(s.day), filled, earned: game.seasonEarned, ribbons: s.ribbons };
    game.seasonEarned = 0;
    s.orders = postOrders(s.seed, s.day);
    if (!growsIn(CROPS[s.seedChoice], seasonOf(s.day))) s.seedChoice = CROP_ORDER.find((id) => growsIn(CROPS[id], seasonOf(s.day)));
  }
  saveGame(s);
}

function wake() {
  game.mode = game.fair ? 'fair' : 'play';
  sfx('click');
}

function startNew() {
  game.state = newGame(Math.floor(Math.random() * 100000));
  game.mode = 'play';
  game.seasonEarned = 0;
  say('Spring has come to Thimble Acre. Plant some radishes!');
}

// ---- input routing -------------------------------------------------------------------------

function handleButton(b) {
  const s = game.state;
  switch (b.action) {
    case 'new': startNew(); break;
    case 'continue': {
      const loaded = loadGame();
      if (loaded) {
        game.state = loaded;
        game.mode = 'play';
        say('Welcome back to the acre');
      }
      break;
    }
    case 'sleep': sleep(); break;
    case 'tool': s.tool = b.id; sfx('click'); break;
    case 'seed': s.seedChoice = b.id; s.tool = 'seeds'; sfx('click'); break;
    case 'buy': {
      const r = buySeeds(s, b.id, b.packs);
      sfx(r.ok ? 'coin' : 'nope');
      say(r.text);
      break;
    }
    case 'sell': {
      const r = sellAll(s, b.id);
      if (r.ok) {
        sfx('coin');
        game.seasonEarned += r.coins;
        say(`Sold ${r.n} for ${r.coins} coins`);
      }
      break;
    }
    case 'deliver': {
      const r = fillOrder(s, s.orders[b.index]);
      if (r.ok) {
        sfx('ribbon');
        game.seasonEarned += r.coins;
        say(`Order filled: +${r.coins} coins and a ribbon!`);
      }
      break;
    }
    case 'wake': wake(); break;
    case 'close':
      if (game.mode === 'fair') game.fair = null;
      game.mode = 'play';
      sfx('click');
      break;
    default: break;
  }
}

function hitButton(x, y) {
  // Behind an overlay only the overlay's own buttons answer.
  const from = game.mode === 'play' || game.mode === 'title' ? 0 : game.ui.overlayFrom ?? 0;
  for (let i = game.ui.buttons.length - 1; i >= from; i--) {
    const b = game.ui.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

function handleInput(input) {
  const s = game.state;
  const k = input.pressed;
  if (k.size || input.clicks.length) unlockAudio();
  if (k.has('KeyM')) game.musicOn = toggleMusic();
  for (const c of input.clicks) {
    const b = hitButton(c.x, c.y);
    if (b) {
      handleButton(b);
      continue;
    }
    if (game.mode !== 'play' || c.x >= GARDEN.w || c.y < GARDEN.y) continue;
    const tile = tileAt(s.tiles, c.x, c.y);
    if (tile) request(tile);
    else if (Math.hypot(c.x - WELL.x, c.y - WELL.y) < 60) requestFixture('well');
    else if (c.x > CART.x - 10 && c.x < CART.x + CART.w + 10 && c.y > CART.y - 30 && c.y < CART.y + CART.h) requestFixture('cart');
    else s.gardener.target = { x: c.x, y: c.y };
  }
  if (game.mode === 'title') {
    if (k.has('Enter') || k.has('Space')) startNew();
    if (k.has('KeyC') && hasSave()) handleButton({ action: 'continue' });
    return;
  }
  if (game.mode === 'night') {
    if ((k.has('Space') || k.has('Enter')) && game.nightTime > 0.4) wake();
    return;
  }
  if (game.mode === 'fair') {
    if (k.has('Space') || k.has('Enter') || k.has('Escape')) handleButton({ action: 'close' });
    return;
  }
  if (game.mode === 'market') {
    if (k.has('KeyB') || k.has('Escape')) game.mode = 'play';
    return;
  }
  if (game.mode === 'help') {
    if (k.has('KeyH') || k.has('Escape')) game.mode = 'play';
    return;
  }
  if (game.mode === 'pause') {
    if (k.has('KeyP') || k.has('Escape')) game.mode = 'play';
    return;
  }
  // play
  TOOLS.forEach((t) => {
    if (k.has(`Digit${t.key}`)) {
      s.tool = t.id;
      sfx('click');
    }
  });
  if (k.has('KeyQ')) cycleSeed(-1);
  if (k.has('KeyE')) cycleSeed(1);
  if (input.wheel) cycleSeed(input.wheel > 0 ? 1 : -1);
  if (k.has('KeyB')) requestFixture('cart');
  if (k.has('KeyR')) requestFixture('well');
  if (k.has('KeyZ')) sleep();
  if (k.has('KeyH')) game.mode = 'help';
  if (k.has('KeyP') || k.has('Escape')) game.mode = 'pause';
  if (k.has('Space') && game.hover) request(game.hover);
  // drag to keep using the tool along a row
  if (input.mouseHeld && game.hover && game.hover !== game.lastActTile && !s.gardener.target) {
    const c = tileCenter(game.hover);
    if (Math.hypot(c.x - s.gardener.x, c.y - s.gardener.y) <= REACH) act(game.hover);
  }
  if (!input.mouseHeld) game.lastActTile = null;
}

// ---- update --------------------------------------------------------------------------------

function update(dt, input) {
  game.t += dt;
  const s = game.state;
  game.cursor = input.mouse.inside ? input.mouse : game.cursor;
  game.hover = game.cursor && game.mode === 'play' ? tileAt(s.tiles, game.cursor.x, game.cursor.y) : null;
  if (game.hover) {
    const c = tileCenter(game.hover);
    game.hoverFar = Math.hypot(c.x - s.gardener.x, c.y - s.gardener.y) > REACH;
  }
  handleInput(input);
  if (game.toast) game.toast.life -= dt;
  game.pourTime = Math.max(0, game.pourTime - dt);
  game.swingTime = Math.max(0, game.swingTime - dt);
  updateParticles(game.particles, dt);
  for (const t of s.tiles) {
    if (t.splash > 0) t.splash = Math.max(0, t.splash - dt);
    if (t.crop && t.crop.pop > 0) t.crop.pop = Math.max(0, t.crop.pop - dt);
  }
  if (game.mode === 'night') game.nightTime += dt;
  if (game.mode !== 'play') return;
  // pour stream while the can is tipped
  if (game.pourTime > 0 && game.hover && game.cursor) {
    const a = 0.65;
    const sx = game.cursor.x + 20 + (32 * Math.cos(a) + 11 * Math.sin(a)) * 1.5;
    const sy = game.cursor.y - 14 + (32 * Math.sin(a) - 11 * Math.cos(a)) * 1.5;
    const c = tileCenter(game.hover);
    pourStream(game.particles, sx, sy, c.x, c.y);
  }
  // clock
  s.minutes += ((DAY_END_MIN - DAY_START_MIN) / DAY_SECONDS) * dt;
  if (s.minutes >= DAY_END_MIN) {
    say('It is late: the gardener heads to bed');
    sleep();
    return;
  }
  // walking: keys move directly, a target walks there and then acts
  const g = s.gardener;
  let dx = 0;
  let dy = 0;
  if (input.down.has('KeyA') || input.down.has('ArrowLeft')) dx -= 1;
  if (input.down.has('KeyD') || input.down.has('ArrowRight')) dx += 1;
  if (input.down.has('KeyW') || input.down.has('ArrowUp')) dy -= 1;
  if (input.down.has('KeyS') || input.down.has('ArrowDown')) dy += 1;
  const tired = s.energy < 15 ? 0.65 : 1;
  if (dx || dy) {
    g.target = null;
    const n = Math.hypot(dx, dy);
    move(g, (dx / n) * WALK_SPEED * tired * dt, (dy / n) * WALK_SPEED * tired * dt);
    g.face = dx ? Math.sign(dx) : g.face;
    g.moving = true;
  } else if (g.target) {
    const tx = g.target.x - g.x;
    const ty = g.target.y - g.y;
    const d = Math.hypot(tx, ty);
    const tile = g.target.tile;
    const arrived = tile ? Math.hypot(tileCenter(tile).x - g.x, tileCenter(tile).y - g.y) <= REACH * 0.8 : d < 6;
    if (arrived) {
      const target = g.target;
      g.target = null;
      g.moving = false;
      if (target.tile) act(target.tile);
      if (target.fixture) useFixture(target.fixture);
    } else {
      const step = Math.min(d, WALK_SPEED * tired * dt);
      move(g, (tx / d) * step, (ty / d) * step);
      g.face = tx >= 0 ? 1 : -1;
      g.moving = true;
    }
  } else g.moving = false;
  if (g.moving) g.step += dt;
}

function move(g, dx, dy) {
  g.x = Math.max(24, Math.min(GARDEN.w - 24, g.x + dx));
  g.y = Math.max(GARDEN.y + 50, Math.min(GARDEN.y + GARDEN.h - 30, g.y + dy));
}

// ---- draw ----------------------------------------------------------------------------------

function draw() {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (game.mode === 'title') {
    game.ui.buttons.length = 0;
    drawTitle(ctx, game.ui, game.t, hasSave());
    return;
  }
  drawGarden(ctx, game);
  game.ui.overlayFrom = game.ui.buttons.length;
  if (game.mode === 'market') drawMarket(ctx, game.ui, game.state);
  else if (game.mode === 'help') drawHelp(ctx, game.ui);
  else if (game.mode === 'pause') drawPause(ctx, game.ui);
  else if (game.mode === 'night') drawNight(ctx, game.ui, game.state, game.nightReport, game.nightTime * 2);
  else if (game.mode === 'fair') drawFair(ctx, game.ui, game.fair);
}

// ---- start ---------------------------------------------------------------------------------

const input = makeInput(canvas);
window.addEventListener('resize', fit);
fit();

const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  stageShot(game, params.get('shot'), Number(params.get('seed') ?? 1));
  draw();
  document.body.dataset.ready = '1';
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, input);
    draw();
    endFrame(input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
