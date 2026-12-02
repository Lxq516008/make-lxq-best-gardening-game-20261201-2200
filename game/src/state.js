// A whole game in one object: the beds, the satchel, the clock, the gardener and the season's
// orders. New games start here; a game saves to the browser at the end of each day.

import { CAN_CAPACITY, DAY_START_MIN, ENERGY_MAX } from './config.js';
import { makeBeds } from './soil.js';
import { makeInventory } from './inventory.js';
import { postOrders } from './market.js';

const SAVE_KEY = 'thimble-acre-save-v1';

export function newGame(seed) {
  return {
    seed,
    day: 0,
    minutes: DAY_START_MIN,
    energy: ENERGY_MAX,
    can: CAN_CAPACITY,
    tool: 'seeds',
    seedChoice: 'sunbutton',
    tiles: makeBeds(),
    inv: makeInventory(),
    orders: postOrders(seed, 0),
    ribbons: 0,
    gardener: { x: 470, y: 320, face: 1, step: 0, moving: false, target: null },
    stats: { watered: 0, planted: 0, harvested: 0, earned: 0, spent: 0 },
  };
}

export function saveGame(state) {
  try {
    const { gardener, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...rest, gardener: { x: gardener.x, y: gardener.y, face: gardener.face } }));
  } catch {
    // Private windows may refuse storage; the game plays on without saving.
  }
}

export function hasSave() {
  try {
    return localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    data.gardener = { ...data.gardener, step: 0, moving: false, target: null };
    return data;
  } catch {
    return null;
  }
}
