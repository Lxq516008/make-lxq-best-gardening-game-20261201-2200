// The soil: six raised beds of tiles. A tile remembers its moisture (0 dry .. 3 soaked), its
// fertility (1 tired .. 3 rich), any weed on it, and the crop growing in it. Moisture and
// fertility carry from day to day; this file also finds the tile under a point on screen.

import { BED_COLS, BED_ORIGINS, BED_ROWS, MOISTURE_MAX, TILE } from './config.js';

export const BED_PAD = 10;

export function makeTile(bed, col, row) {
  return {
    bed, col, row,
    moisture: 0,
    fertility: 2,
    weed: false,
    crop: null, // { id, nights, dryNights, wilted, dead, picks, plantedDay, pop }
    splash: 0,  // seconds left of the just-watered sheen
  };
}

export function makeBeds() {
  const tiles = [];
  for (let b = 0; b < BED_ORIGINS.length; b++) {
    for (let r = 0; r < BED_ROWS; r++) {
      for (let c = 0; c < BED_COLS; c++) tiles.push(makeTile(b, c, r));
    }
  }
  return tiles;
}

/** The screen rectangle of a tile's soil. */
export function tileRect(tile) {
  const o = BED_ORIGINS[tile.bed];
  return { x: o.x + BED_PAD + tile.col * TILE, y: o.y + BED_PAD + tile.row * TILE, w: TILE, h: TILE };
}

export function tileCenter(tile) {
  const r = tileRect(tile);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** The frame of a whole bed, wooden edge included. */
export function bedRect(bed) {
  const o = BED_ORIGINS[bed];
  return { x: o.x, y: o.y, w: BED_COLS * TILE + BED_PAD * 2, h: BED_ROWS * TILE + BED_PAD * 2 };
}

export function tileAt(tiles, x, y) {
  for (const t of tiles) {
    const r = tileRect(t);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return t;
  }
  return null;
}

export function water(tile, amount = 2) {
  tile.moisture = Math.min(MOISTURE_MAX, Math.max(tile.moisture, amount));
  tile.splash = 0.9;
}

/** Overnight drying: weather sets how much each tile loses; rain or snow soaks every tile. */
export function nightDrying(tile, weather) {
  if (weather.waters) tile.moisture = MOISTURE_MAX;
  else tile.moisture = Math.max(0, tile.moisture - weather.evaporation);
}

export function moistureWord(m) {
  return ['Dry', 'Damp', 'Moist', 'Soaked'][m];
}

export function fertilityWord(f) {
  return ['', 'Tired', 'Good', 'Rich'][f];
}
