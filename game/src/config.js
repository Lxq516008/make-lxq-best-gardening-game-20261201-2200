// Thimble Acre: every fixed number and layout rectangle in one place, so the rest of the game
// reads names instead of magic numbers. The canvas is drawn at 1280x720 and scaled to the window.

export const VIEW = { w: 1280, h: 720 };

// The garden plot (left) and the side panel (right).
export const GARDEN = { x: 0, y: 52, w: 900, h: 668 };
export const PANEL = { x: 904, y: 52, w: 376, h: 668 };

// Raised beds: 3 across, 2 down, each 4 tiles by 3.
export const TILE = 46;
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_ORIGINS = [
  { x: 64, y: 128 }, { x: 300, y: 128 }, { x: 536, y: 128 },
  { x: 64, y: 352 }, { x: 300, y: 352 }, { x: 536, y: 352 },
];

// Fixtures the gardener walks up to.
export const WELL = { x: 812, y: 196, r: 34 };
export const CART = { x: 806, y: 452, w: 96, h: 70 };
export const COTTAGE = { x: 6, y: 552, w: 150, h: 120 };

export const HOTBAR = { x: 214, y: 640, w: 520, h: 68 };

// The gardener.
export const REACH = 150;          // px from the gardener a tool works at
export const WALK_SPEED = 230;     // px per second
export const ENERGY_MAX = 100;

// Time: a day runs 06:00 to 22:00 in DAY_SECONDS of real play.
export const DAY_START_MIN = 6 * 60;
export const DAY_END_MIN = 22 * 60;
export const DAY_SECONDS = 160;

// The year: four seasons of DAYS_PER_SEASON days.
export const DAYS_PER_SEASON = 12;
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

// Watering can.
export const CAN_CAPACITY = 12;
export const MOISTURE_MAX = 3;

// Tool costs in energy.
export const COST = { hoe: 3, can: 1, seeds: 1, basket: 0 };

// A palette of our own: loam browns, moss greens, apricot light, slate ink.
export const COLORS = {
  ink: '#2b2a33',
  inkSoft: '#57525f',
  paper: '#fbf3e2',
  paperDeep: '#f1e2c4',
  card: '#fffaf0',
  cardEdge: '#d9c39a',
  grass: '#8fbf6a',
  grassDark: '#78a957',
  grassLight: '#a6d07e',
  path: '#d9bd8c',
  pathDark: '#c6a774',
  soilDry: '#a97a52',
  soilDamp: '#7a5338',
  soilWet: '#553826',
  bedWood: '#8b5a3c',
  bedWoodLight: '#b07a52',
  water: '#5fb4e6',
  waterDeep: '#2f86c2',
  coin: '#f2b632',
  coinDeep: '#c98a12',
  accent: '#e46f4e',
  accentSoft: '#f4a582',
  leaf: '#5aa04a',
  leafDark: '#3f7d38',
  night: '#1d2340',
};

export const SEASON_TINT = {
  spring: { grass: '#93c86c', dots: ['#f6c0d0', '#fff3a6', '#ffffff'], banner: '#7cc0a0' },
  summer: { grass: '#86bd5a', dots: ['#ffd25e', '#ff9e5e', '#ffffff'], banner: '#f0a640' },
  autumn: { grass: '#b4b15e', dots: ['#e98a3c', '#c9503a', '#f2d06b'], banner: '#d0703a' },
  winter: { grass: '#cfdcd9', dots: ['#ffffff', '#e2eef4', '#b8cfd8'], banner: '#7f9fc6' },
};
