// The garden's rules: what each tool does to a tile, and what happens overnight. Everything here
// changes the game state and returns a short result the feel layer (main.js) turns into sound,
// particles and floating text. Nothing here draws.

import { CAN_CAPACITY, COST, DAYS_PER_SEASON, SEASONS } from './config.js';
import { CROPS, growsIn, nightsToRipe, stageAt } from './crops.js';
import { WEATHER, isLastDayOfSeason, seasonOf, weatherOf } from './calendar.js';
import { nightDrying, water } from './soil.js';
import { hash3 } from './rng.js';
import { addProduce, takeSeed } from './inventory.js';

export function cropStage(tile) {
  if (!tile.crop) return -1;
  const crop = CROPS[tile.crop.id];
  if (tile.crop.picks > 0) return tile.crop.regrowLeft > 0 ? 3 : 4;
  return stageAt(crop, tile.crop.nights);
}

export function isRipe(tile) {
  return !!tile.crop && !tile.crop.dead && cropStage(tile) === 4;
}

/** Nights of watered growth still needed before the crop on `tile` can be picked. */
export function nightsLeft(tile) {
  if (!tile.crop) return 0;
  const crop = CROPS[tile.crop.id];
  if (tile.crop.picks > 0) return tile.crop.regrowLeft;
  return Math.max(0, nightsToRipe(crop) - tile.crop.nights);
}

function spend(state, cost) {
  if (state.energy < cost) return false;
  state.energy -= cost;
  return true;
}

/** Use the selected tool on a tile. Returns { ok, kind, text } describing what happened. */
export function useTool(state, tile) {
  const tool = state.tool;
  if (tool === 'can') return pour(state, tile);
  if (tool === 'seeds') return plant(state, tile, state.seedChoice);
  if (tool === 'basket') return harvest(state, tile);
  return hoe(state, tile);
}

export function pour(state, tile) {
  if (state.can <= 0) return { ok: false, kind: 'empty', text: 'The can is empty: fill it at the well' };
  if (!spend(state, COST.can)) return { ok: false, kind: 'tired', text: 'Too tired: sleep to get your energy back' };
  state.can -= 1;
  water(tile, 2);
  if (tile.crop) tile.crop.dryNights = 0;
  state.stats.watered++;
  return { ok: true, kind: 'water', text: '' };
}

export function plant(state, tile, seedId) {
  const crop = CROPS[seedId];
  if (tile.crop) return { ok: false, kind: 'busy', text: 'Something is already growing here' };
  if (tile.weed) return { ok: false, kind: 'weed', text: 'Pull the weed with the hoe first' };
  if (!growsIn(crop, seasonOf(state.day))) return { ok: false, kind: 'season', text: `${crop.short} won't grow in ${seasonOf(state.day)}` };
  if ((state.inv.seeds[seedId] ?? 0) <= 0) return { ok: false, kind: 'noseed', text: `No ${crop.short} seeds left: buy more at the cart` };
  if (!spend(state, COST.seeds)) return { ok: false, kind: 'tired', text: 'Too tired: sleep to get your energy back' };
  takeSeed(state.inv, seedId);
  tile.crop = { id: seedId, nights: 0, dryNights: 0, wilted: false, dead: false, picks: 0, regrowLeft: 0, plantedDay: state.day, pop: 0.45, grew: 0 };
  state.stats.planted++;
  return { ok: true, kind: 'plant', text: '' };
}

export function harvest(state, tile) {
  if (!tile.crop) return { ok: false, kind: 'nothing', text: 'Nothing to pick here' };
  if (tile.crop.dead) return { ok: false, kind: 'dead', text: 'This one has withered: clear it with the hoe' };
  if (!isRipe(tile)) {
    const n = nightsLeft(tile);
    return { ok: false, kind: 'unripe', text: `Not ripe yet: ${n} watered night${n === 1 ? '' : 's'} to go` };
  }
  const crop = CROPS[tile.crop.id];
  const count = crop.yield + (tile.fertility >= 3 ? 1 : 0);
  addProduce(state.inv, crop.id, count);
  state.stats.harvested += count;
  if (crop.regrow > 0) {
    tile.crop.picks += 1;
    tile.crop.regrowLeft = crop.regrow;
    tile.crop.pop = 0.3;
  } else {
    tile.crop = null;
  }
  tile.fertility = Math.max(1, tile.fertility - 1);
  return { ok: true, kind: 'harvest', text: `+${count} ${crop.short}`, cropId: crop.id, count };
}

export function hoe(state, tile) {
  if (tile.weed) {
    if (!spend(state, COST.hoe)) return { ok: false, kind: 'tired', text: 'Too tired: sleep to get your energy back' };
    tile.weed = false;
    state.inv.compost += 1;
    return { ok: true, kind: 'weed', text: '+1 compost' };
  }
  if (tile.crop && tile.crop.dead) {
    if (!spend(state, COST.hoe)) return { ok: false, kind: 'tired', text: 'Too tired: sleep to get your energy back' };
    tile.crop = null;
    state.inv.compost += 1;
    return { ok: true, kind: 'clear', text: '+1 compost' };
  }
  if (tile.crop) return { ok: false, kind: 'busy', text: 'The hoe would hurt this crop' };
  if (tile.fertility >= 3) return { ok: false, kind: 'rich', text: 'This soil is already rich' };
  if (state.inv.compost <= 0) return { ok: false, kind: 'nocompost', text: 'No compost: pull weeds or clear old plants' };
  if (!spend(state, COST.hoe)) return { ok: false, kind: 'tired', text: 'Too tired: sleep to get your energy back' };
  state.inv.compost -= 1;
  tile.fertility += 1;
  return { ok: true, kind: 'compost', text: 'Soil enriched' };
}

export function refillCan(state) {
  if (state.can >= CAN_CAPACITY) return false;
  state.can = CAN_CAPACITY;
  return true;
}

/** The morning of `state.day`: rain and snow soak every bed. */
export function morning(state) {
  const w = WEATHER[weatherOf(state.seed, state.day)];
  if (w.waters) for (const t of state.tiles) nightDrying(t, w);
}

/**
 * The night after `state.day`: a crop on moist soil in its season grows a night; a dry one counts
 * a thirsty night, wilts after one and withers after three. Then the soil dries by the day's
 * weather, weeds may sprout on bare soil, and at a season's end crops out of season wither.
 * Returns the night's report for the summary card.
 */
export function night(state) {
  const today = WEATHER[weatherOf(state.seed, state.day)];
  const season = seasonOf(state.day);
  const report = { grew: 0, ripened: 0, thirsty: 0, withered: 0, weeds: 0, frost: 0 };
  for (const t of state.tiles) {
    const c = t.crop;
    if (c && !c.dead) {
      const crop = CROPS[c.id];
      const wasRipe = isRipe(t);
      if (t.moisture > 0 && growsIn(crop, season)) {
        if (c.picks > 0) c.regrowLeft = Math.max(0, c.regrowLeft - 1);
        else c.nights += 1;
        c.dryNights = 0;
        c.wilted = false;
        c.grew = 1;
        if (!wasRipe) report.grew++;
        if (!wasRipe && isRipe(t)) report.ripened++;
      } else if (t.moisture <= 0) {
        c.dryNights += 1;
        c.wilted = true;
        report.thirsty++;
        if (c.dryNights >= 3) {
          c.dead = true;
          report.withered++;
        }
      }
    }
    nightDrying(t, today);
    if (!t.crop && !t.weed && hash3(state.seed, state.day, t.bed * 97 + t.row * 13 + t.col) < 0.025) {
      t.weed = true;
      report.weeds++;
    }
  }
  if (isLastDayOfSeason(state.day)) {
    const next = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
    for (const t of state.tiles) {
      if (t.crop && !t.crop.dead && !growsIn(CROPS[t.crop.id], next)) {
        t.crop.dead = true;
        report.frost++;
      }
    }
  }
  return report;
}

export function seasonProgress(day) {
  return (day % DAYS_PER_SEASON) / DAYS_PER_SEASON;
}
