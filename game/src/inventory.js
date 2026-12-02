// The satchel: seed packets and harvested produce, counted by crop, plus compost and coins.

import { CROP_ORDER } from './crops.js';

export function makeInventory() {
  const seeds = {};
  const produce = {};
  for (const id of CROP_ORDER) {
    seeds[id] = 0;
    produce[id] = 0;
  }
  seeds.sunbutton = 9;
  seeds.dewpea = 3;
  return { seeds, produce, compost: 1, coins: 120 };
}

export function takeSeed(inv, id) {
  inv.seeds[id] -= 1;
}

export function addSeeds(inv, id, n) {
  inv.seeds[id] = (inv.seeds[id] ?? 0) + n;
}

export function addProduce(inv, id, n) {
  inv.produce[id] = (inv.produce[id] ?? 0) + n;
}

/** The seed and produce kinds worth listing: any you hold, in the crop order. */
export function heldSeeds(inv) {
  return CROP_ORDER.filter((id) => inv.seeds[id] > 0);
}

export function heldProduce(inv) {
  return CROP_ORDER.filter((id) => inv.produce[id] > 0);
}

export function produceCount(inv) {
  return CROP_ORDER.reduce((n, id) => n + inv.produce[id], 0);
}
