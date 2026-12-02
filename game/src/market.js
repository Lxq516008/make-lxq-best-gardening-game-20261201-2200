// The Fair Cart: buy seed packets for the season, sell produce, and fill the Harvest Fair's
// orders. Each season posts three orders for crops that grow in it; filling one pays a bonus
// on top of the produce's price and earns a ribbon toward the year's Blue Thimble.

import { CROPS, CROP_ORDER, growsIn } from './crops.js';
import { seasonOf } from './calendar.js';
import { addSeeds } from './inventory.js';
import { makeRng } from './rng.js';

export const RIBBONS_FOR_THIMBLE = 10;

/** Seeds on sale today: every crop that grows in the current season. */
export function seedsOnSale(day) {
  const season = seasonOf(day);
  return CROP_ORDER.filter((id) => growsIn(CROPS[id], season));
}

/** Prices drift a little by season: the crop of the moment sells for less, a rare one for more. */
export function sellPrice(id, day) {
  const crop = CROPS[id];
  const season = seasonOf(day);
  return growsIn(crop, season) ? crop.price : Math.round(crop.price * 1.25);
}

export function buySeeds(state, id, packs = 1) {
  const cost = CROPS[id].seedCost * packs;
  if (state.inv.coins < cost) return { ok: false, text: `Need ${cost} coins` };
  state.inv.coins -= cost;
  addSeeds(state.inv, id, packs);
  state.stats.spent += cost;
  return { ok: true, text: `+${packs} ${CROPS[id].short} seed${packs > 1 ? 's' : ''}` };
}

export function sellAll(state, id) {
  const n = state.inv.produce[id];
  if (n <= 0) return { ok: false, coins: 0 };
  const coins = n * sellPrice(id, state.day);
  state.inv.produce[id] = 0;
  state.inv.coins += coins;
  state.stats.earned += coins;
  return { ok: true, coins, n };
}

/** Three orders for the season starting at `day`, drawn from the season's crops. */
export function postOrders(seed, day) {
  const season = seasonOf(day);
  const rng = makeRng(seed * 31 + day * 7 + 5);
  const pool = CROP_ORDER.filter((id) => growsIn(CROPS[id], season));
  const orders = [];
  const used = new Set();
  while (orders.length < 3 && used.size < pool.length) {
    const id = rng.pick(pool);
    if (used.has(id)) continue;
    used.add(id);
    const crop = CROPS[id];
    const qty = crop.price > 150 ? rng.int(1, 2) : crop.price > 60 ? rng.int(2, 4) : rng.int(4, 8);
    const bonus = Math.round((crop.price * qty * 0.6) / 10) * 10 + 40;
    orders.push({ id, qty, bonus, done: false, who: rng.pick(WHO) });
  }
  return orders;
}

const WHO = ['Mayor Pell', 'Granny Ofri', 'The Bakers', 'Tull & Nim', 'Pond School', 'Old Cobb', 'Sister Wren', 'The Inn'];

export function canFill(state, order) {
  return !order.done && state.inv.produce[order.id] >= order.qty;
}

export function fillOrder(state, order) {
  if (!canFill(state, order)) return { ok: false };
  state.inv.produce[order.id] -= order.qty;
  const coins = order.bonus + order.qty * CROPS[order.id].price;
  state.inv.coins += coins;
  state.stats.earned += coins;
  order.done = true;
  state.ribbons += 1;
  return { ok: true, coins };
}
