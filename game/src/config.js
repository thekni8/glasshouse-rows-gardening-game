// Glasshouse Rows: shared layout numbers, crop data, seasons and the coin goal.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SEASON_DAYS = 28;
export const GOAL_COINS = 220;
export const START_COINS = 30;
export const MAX_ENERGY = 14;
export const COMPOST_COST = 2;

export const LAYOUT = {
  topH: 92,
  leftPanel: { x: 12, y: 104, w: 208, h: 472 },
  rightPanel: { x: 900, y: 104, w: 368, h: 472 },
  beds: { x: 240, y: 116, cols: 4, rows: 3, w: 152, h: 142, gap: 12 },
  bottom: { x: 12, y: 588, w: 1256, h: 120 },
};

export const CROPS = {
  radish: {
    id: 'radish', name: 'Ember Radish', days: 3, seedCost: 4, value: 10,
    waterNeed: 1, nutrientUse: 1, bestSeason: 'Spring',
    fruit: '#e4572e', leaf: '#3f9e4d', flower: '#fdf6ec',
    blurb: 'Fast and cheap. Loves Spring.',
  },
  lettuce: {
    id: 'lettuce', name: 'Cloud Lettuce', days: 5, seedCost: 6, value: 18,
    waterNeed: 2, nutrientUse: 1, bestSeason: 'Summer',
    fruit: '#bfe8a8', leaf: '#57b24a', flower: '#f4e9a8',
    blurb: 'Steady leafy earner. Loves Summer.',
  },
  tomato: {
    id: 'tomato', name: 'Amber Tomato', days: 8, seedCost: 10, value: 36,
    waterNeed: 2, nutrientUse: 2, bestSeason: 'Summer',
    fruit: '#f2a03d', leaf: '#2e7d3b', flower: '#ffd94d',
    blurb: 'Slow fruit, big payout. Loves Summer.',
  },
  kale: {
    id: 'kale', name: 'Moon Kale', days: 11, seedCost: 12, value: 58,
    waterNeed: 1, nutrientUse: 2, bestSeason: 'Autumn',
    fruit: '#8e6cc8', leaf: '#3d7a52', flower: '#c9a8e8',
    blurb: 'Long grower. Pays best in Autumn.',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'tomato', 'kale'];

export const SEASONS = [
  { name: 'Spring', from: 1, to: 7, color: '#7cc46a' },
  { name: 'Summer', from: 8, to: 14, color: '#f2c94c' },
  { name: 'Autumn', from: 15, to: 21, color: '#e08a3c' },
  { name: 'Frost', from: 22, to: 28, color: '#8fb8d8' },
];

export const TOOLS = [
  { id: 'seed', name: 'Seed Pouch', key: '1-4' },
  { id: 'water', name: 'Watering Can', key: '5' },
  { id: 'basket', name: 'Harvest Basket', key: '6' },
  { id: 'compost', name: 'Compost', key: '7' },
];

export function bedRect(index) {
  const b = LAYOUT.beds;
  const col = index % b.cols;
  const row = Math.floor(index / b.cols);
  return { x: b.x + col * (b.w + b.gap), y: b.y + row * (b.h + b.gap), w: b.w, h: b.h };
}
