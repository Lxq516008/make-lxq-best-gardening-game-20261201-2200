// The calendar: which day of which season it is, the weather each day brings, and the forecast
// the side panel shows. Weather is drawn from the year's seed, so it is fixed but unknown ahead.

import { DAYS_PER_SEASON, SEASONS } from './config.js';
import { hash3 } from './rng.js';

export const WEATHER = {
  sunny: { name: 'Sunny', evaporation: 1 },
  cloudy: { name: 'Cloudy', evaporation: 0 },
  rain: { name: 'Rain', evaporation: 0, waters: true },
  heat: { name: 'Heatwave', evaporation: 2 },
  snow: { name: 'Snow', evaporation: 0, waters: true },
};

/** Season name for day index `day` (0-based across the year). */
export function seasonOf(day) {
  return SEASONS[Math.floor(day / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayOfSeason(day) {
  return (day % DAYS_PER_SEASON) + 1;
}

export function yearOf(day) {
  return Math.floor(day / (DAYS_PER_SEASON * SEASONS.length)) + 1;
}

export function isLastDayOfSeason(day) {
  return dayOfSeason(day) === DAYS_PER_SEASON;
}

/** The weather of `day` in a year seeded by `seed`. Day 0 is always fair, so a new garden starts dry. */
export function weatherOf(seed, day) {
  if (day % (DAYS_PER_SEASON * SEASONS.length) === 0) return 'sunny';
  const season = seasonOf(day);
  const r = hash3(seed, day, 77);
  if (season === 'spring') return r < 0.3 ? 'rain' : r < 0.55 ? 'cloudy' : 'sunny';
  if (season === 'summer') return r < 0.14 ? 'rain' : r < 0.36 ? 'heat' : r < 0.5 ? 'cloudy' : 'sunny';
  if (season === 'autumn') return r < 0.26 ? 'rain' : r < 0.56 ? 'cloudy' : 'sunny';
  return r < 0.34 ? 'snow' : r < 0.7 ? 'cloudy' : 'sunny';
}

/** Today and the next `count - 1` days, for the forecast strip. */
export function forecast(seed, day, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push({ day: day + i, weather: weatherOf(seed, day + i) });
  return out;
}

/** "06:40" from minutes since midnight. */
export function clockText(minutes) {
  const m = Math.floor(minutes);
  const h = Math.floor(m / 60);
  return `${String(h).padStart(2, '0')}:${String(m % 60 - (m % 10)).padStart(2, '0')}`;
}

export function seasonTitle(season) {
  return season[0].toUpperCase() + season.slice(1);
}
