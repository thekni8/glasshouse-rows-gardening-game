// Glasshouse Rows: game state, the day cycle, and every player action.

import { CROPS, CROP_ORDER, SEASONS, SEASON_DAYS, GOAL_COINS, START_COINS, MAX_ENERGY, COMPOST_COST } from './config.js';

export function seasonForDay(day) {
  for (const s of SEASONS) if (day >= s.from && day <= s.to) return s;
  return SEASONS[SEASONS.length - 1];
}

// Deterministic weather: the same day always brings the same sky.
export function forecastForDay(day) {
  const roll = (day * 37 + 11) % 100;
  if (roll < 28) return 'Rain';
  if (roll < 58) return 'Cloudy';
  return 'Sunny';
}

export function stageOf(plot) {
  if (!plot.crop) return 'Empty';
  if (plot.growth >= 1) return 'Mature';
  if (plot.growth >= 0.68) return 'Flowering';
  if (plot.growth >= 0.38) return 'Leafy';
  if (plot.growth >= 0.12) return 'Sprout';
  return 'Seed';
}

export function priceNow(state, cropId) {
  const crop = CROPS[cropId];
  const season = seasonForDay(state.day).name;
  return season === crop.bestSeason ? Math.round(crop.value * 1.25) : crop.value;
}

function freshPlot() {
  return { crop: null, growth: 0, moisture: 55, nutrients: 60, health: 100 };
}

export function createGameState() {
  return {
    day: 1,
    coins: START_COINS,
    energy: MAX_ENERGY,
    seeds: { radish: 6, lettuce: 4, tomato: 2, kale: 2 },
    harvest: { radish: 0, lettuce: 0, tomato: 0, kale: 0 },
    plots: Array.from({ length: 12 }, freshPlot),
    tool: 'seed',
    crop: 'radish',
    focus: 0,
    messages: ['Welcome to the glasshouse. Plant seeds, keep soil damp, reach ' + GOAL_COINS + ' coins by Day ' + SEASON_DAYS + '.'],
    stats: { harvests: 0, earned: 0, revenue: { radish: 0, lettuce: 0, tomato: 0, kale: 0 } },
    over: false,
    won: false,
    help: false,
    lastSummary: '',
  };
}

function say(state, text) {
  state.messages.push(text);
  if (state.messages.length > 4) state.messages.shift();
}

function spendEnergy(state) {
  if (state.energy <= 0) {
    say(state, 'Out of energy for today. Press Enter to end the day.');
    return false;
  }
  state.energy -= 1;
  return true;
}

export function applyTool(state, index, fx) {
  if (state.over) return;
  const plot = state.plots[index];
  state.focus = index;
  if (state.tool === 'seed') {
    const crop = CROPS[state.crop];
    if (plot.crop) { say(state, 'That bed already holds ' + CROPS[plot.crop].name + '.'); fx.cue('error'); return; }
    if (state.seeds[state.crop] <= 0) { say(state, 'No ' + crop.name + ' seeds left. Click its seed row to buy one for ' + crop.seedCost + ' coins.'); fx.cue('error'); return; }
    if (!spendEnergy(state)) { fx.cue('error'); return; }
    state.seeds[state.crop] -= 1;
    plot.crop = state.crop;
    plot.growth = 0.03;
    plot.health = 100;
    say(state, 'Planted ' + crop.name + '. Ready in about ' + crop.days + ' days if kept watered.');
    fx.pop(index); fx.cue('plant');
    return;
  }
  if (state.tool === 'water') {
    if (!spendEnergy(state)) { fx.cue('error'); return; }
    plot.moisture = Math.min(100, plot.moisture + 38);
    say(state, 'Watered bed ' + (index + 1) + '. Soil moisture is now ' + plot.moisture + '%.');
    fx.droplets(index); fx.cue('water');
    return;
  }
  if (state.tool === 'basket') {
    if (!plot.crop) { say(state, 'Nothing to harvest in an empty bed.'); fx.cue('error'); return; }
    if (plot.growth < 1) {
      const left = Math.max(1, Math.ceil((1 - plot.growth) * CROPS[plot.crop].days));
      say(state, CROPS[plot.crop].name + ' is still ' + stageOf(plot).toLowerCase() + ' — about ' + left + ' more day' + (left === 1 ? '' : 's') + '.');
      fx.cue('error'); return;
    }
    if (!spendEnergy(state)) { fx.cue('error'); return; }
    const crop = CROPS[plot.crop];
    const yieldCount = 1 + (plot.health >= 60 ? 1 : 0) + (plot.health >= 90 ? 1 : 0);
    state.harvest[plot.crop] += yieldCount;
    state.stats.harvests += 1;
    say(state, 'Harvested ' + yieldCount + ' x ' + crop.name + ' into the basket. Sell from the harvest panel.');
    fx.sparkle(index, '+' + yieldCount + ' ' + crop.name);
    fx.cue('harvest');
    plot.crop = null; plot.growth = 0; plot.health = 100;
    return;
  }
  if (state.tool === 'compost') {
    if (state.coins < COMPOST_COST) { say(state, 'Compost costs ' + COMPOST_COST + ' coins and the purse is empty.'); fx.cue('error'); return; }
    if (!spendEnergy(state)) { fx.cue('error'); return; }
    state.coins -= COMPOST_COST;
    plot.nutrients = Math.min(100, plot.nutrients + 32);
    say(state, 'Composted bed ' + (index + 1) + '. Nutrients now ' + plot.nutrients + '%.');
    fx.pop(index); fx.cue('compost');
  }
}

export function buySeed(state, cropId, fx) {
  if (state.over) return;
  const crop = CROPS[cropId];
  state.crop = cropId;
  state.tool = 'seed';
  if (state.coins < crop.seedCost) { say(state, 'A ' + crop.name + ' seed costs ' + crop.seedCost + ' coins — not enough yet.'); fx.cue('error'); return; }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  say(state, 'Bought a ' + crop.name + ' seed for ' + crop.seedCost + ' coins.');
  fx.cue('buy');
}

export function sellHarvest(state, fx) {
  if (state.over) return;
  let total = 0;
  const parts = [];
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) {
      const gain = n * priceNow(state, id);
      total += gain;
      state.stats.revenue[id] += gain;
      parts.push(n + ' ' + CROPS[id].name);
    }
  }
  if (total <= 0) { say(state, 'The basket is empty — harvest a mature crop first.'); fx.cue('error'); return; }
  for (const id of CROP_ORDER) state.harvest[id] = 0;
  state.coins += total;
  state.stats.earned += total;
  say(state, 'Sold ' + parts.join(', ') + ' for ' + total + ' coins.');
  fx.coins(total); fx.cue('coin');
  if (state.coins >= GOAL_COINS) {
    state.over = true; state.won = true;
    say(state, 'Goal reached with ' + state.coins + ' coins on Day ' + state.day + '!');
  }
}

function seasonFactor(crop, seasonName) {
  if (seasonName === crop.bestSeason) return 1.3;
  if (seasonName === 'Frost') return crop.id === 'kale' ? 1.0 : 0.55;
  return 1.0;
}

export function endDay(state, fx) {
  if (state.over) return;
  const weather = forecastForDay(state.day);
  const season = seasonForDay(state.day).name;
  let matured = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      const moistureFactor = plot.moisture >= crop.waterNeed * 22 ? 1 : (plot.moisture > 0 ? 0.55 : 0.25);
      const nutrientFactor = plot.nutrients >= 15 ? 1 : 0.6;
      const before = plot.growth;
      plot.growth = Math.min(1, plot.growth + (1 / crop.days) * moistureFactor * nutrientFactor * seasonFactor(crop, season));
      if (before < 1 && plot.growth >= 1) matured += 1;
      plot.nutrients = Math.max(0, plot.nutrients - crop.nutrientUse * 7);
      if (plot.moisture <= 0) plot.health = Math.max(10, plot.health - 12);
      else if (plot.nutrients <= 0) plot.health = Math.max(10, plot.health - 8);
      else plot.health = Math.min(100, plot.health + 4);
    } else {
      plot.nutrients = Math.min(60, plot.nutrients + 3);
    }
    const decay = 16 + (weather === 'Sunny' ? 8 : 0);
    const rain = weather === 'Rain' ? 30 : 0;
    plot.moisture = Math.max(0, Math.min(100, plot.moisture - decay + rain));
  }
  state.day += 1;
  state.energy = MAX_ENERGY;
  const summary = weather + ' night. ' + (matured > 0 ? matured + ' crop' + (matured === 1 ? '' : 's') + ' matured. ' : '') + 'Day ' + Math.min(state.day, SEASON_DAYS) + ' of ' + SEASON_DAYS + ' begins.';
  state.lastSummary = summary;
  say(state, summary);
  fx.fade(); fx.cue('day');
  if (state.day > SEASON_DAYS) {
    state.day = SEASON_DAYS;
    state.over = true;
    state.won = state.coins >= GOAL_COINS;
  }
}

export function bestCropName(state) {
  let best = null; let bestGain = 0;
  for (const id of CROP_ORDER) {
    if (state.stats.revenue[id] > bestGain) { bestGain = state.stats.revenue[id]; best = id; }
  }
  return best ? CROPS[best].name : 'none yet';
}
