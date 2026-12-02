// The crops of Thimble Acre, all invented for this game. Each crop says which seasons it grows
// in, how many watered nights each of its four growth stages takes, what its seed costs and what
// it sells for, whether it bears again after picking, and how its art is drawn (see art/plants.js).
//
// The five stages every crop passes through: 0 seed mound, 1 sprout, 2 leafy, 3 budding, 4 ripe.

export const STAGE_NAMES = ['seed', 'sprout', 'leafy', 'budding', 'ripe'];

export const CROPS = {
  sunbutton: {
    id: 'sunbutton', name: 'Sunbutton Radish', short: 'Radish',
    seasons: ['spring', 'autumn'], stageNights: [1, 1, 1, 1], seedCost: 10, price: 26,
    regrow: 0, yield: 1,
    art: { kind: 'root', leaf: '#6cb350', fruit: '#ef5d6e', fruitLight: '#ffb3bb', height: 0.6 },
    blurb: 'Quick and cheerful. Four nights to a crisp red button.',
  },
  dewpea: {
    id: 'dewpea', name: 'Dewdrop Pea', short: 'Pea',
    seasons: ['spring', 'summer'], stageNights: [1, 2, 1, 2], seedCost: 22, price: 17,
    regrow: 3, yield: 2,
    art: { kind: 'vine', leaf: '#74c05a', fruit: '#9fdc6a', fruitLight: '#d8f7a8', height: 1.05 },
    blurb: 'Climbs its twig and keeps giving pods every three nights.',
  },
  emberpep: {
    id: 'emberpep', name: 'Ember Pepper', short: 'Pepper',
    seasons: ['summer'], stageNights: [1, 2, 2, 2], seedCost: 28, price: 66,
    regrow: 0, yield: 1,
    art: { kind: 'bush', leaf: '#4f9a42', fruit: '#ea4a2c', fruitLight: '#ffb072', height: 0.85 },
    blurb: 'Loves the hot days. Seven nights, then it glows.',
  },
  puddlesquash: {
    id: 'puddlesquash', name: 'Puddle Squash', short: 'Squash',
    seasons: ['summer', 'autumn'], stageNights: [2, 2, 3, 3], seedCost: 42, price: 158,
    regrow: 0, yield: 1,
    art: { kind: 'gourd', leaf: '#5f9e3e', fruit: '#f2c23d', fruitLight: '#fff0a0', height: 0.7 },
    blurb: 'Slow and thirsty, but one squash pays for a bed of radishes.',
  },
  lanternkin: {
    id: 'lanternkin', name: 'Lanternkin', short: 'Lanternkin',
    seasons: ['autumn'], stageNights: [2, 3, 3, 4], seedCost: 64, price: 270,
    regrow: 0, yield: 1,
    art: { kind: 'pumpkin', leaf: '#6b9a3a', fruit: '#f08a2c', fruitLight: '#ffc27a', height: 0.75 },
    blurb: 'A pumpkin that glows faintly at dusk. Twelve nights of care.',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', short: 'Melon',
    seasons: ['summer'], stageNights: [2, 3, 3, 3], seedCost: 74, price: 292,
    regrow: 0, yield: 1,
    art: { kind: 'melon', leaf: '#4f9a52', fruit: '#9fd3c7', fruitLight: '#e6fff6', height: 0.7 },
    blurb: 'Pale striped melon. Eleven nights, best sown early in summer.',
  },
  frostleek: {
    id: 'frostleek', name: 'Frostleaf Leek', short: 'Leek',
    seasons: ['autumn', 'winter'], stageNights: [1, 2, 2, 1], seedCost: 30, price: 84,
    regrow: 0, yield: 1,
    art: { kind: 'leek', leaf: '#7fb3a0', fruit: '#eef6ea', fruitLight: '#ffffff', height: 1.1 },
    blurb: 'Shrugs off snow. The only thing that grows in winter.',
  },
  thimbleberry: {
    id: 'thimbleberry', name: 'Thimbleberry', short: 'Berry',
    seasons: ['spring', 'summer', 'autumn'], stageNights: [2, 2, 2, 2], seedCost: 48, price: 34,
    regrow: 2, yield: 3,
    art: { kind: 'berry', leaf: '#3f8a4c', fruit: '#b0346a', fruitLight: '#f49ac0', height: 0.9 },
    blurb: 'The acre\'s namesake. A slow start, then berries every two nights.',
  },
};

export const CROP_ORDER = ['sunbutton', 'dewpea', 'emberpep', 'puddlesquash', 'moonmelon', 'lanternkin', 'frostleek', 'thimbleberry'];

/** Watered nights from planting to ripe. */
export function nightsToRipe(crop) {
  return crop.stageNights.reduce((a, b) => a + b, 0);
}

/** The growth stage (0..4) a crop is at after `nights` watered nights. */
export function stageAt(crop, nights) {
  let left = nights;
  for (let s = 0; s < crop.stageNights.length; s++) {
    if (left < crop.stageNights[s]) return s;
    left -= crop.stageNights[s];
  }
  return 4;
}

export function growsIn(crop, season) {
  return crop.seasons.includes(season);
}
