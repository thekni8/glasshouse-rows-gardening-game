// Glasshouse Rows: deterministic screenshot states, chosen with ?shot=name.

import { bedRect } from './config.js';

function setPlot(state, index, crop, growth, moisture, nutrients, health) {
  const p = state.plots[index];
  p.crop = crop; p.growth = growth; p.moisture = moisture; p.nutrients = nutrients; p.health = health;
}

function dropsAt(index) {
  const r = bedRect(index);
  const out = [];
  for (let i = 0; i < 9; i++) {
    out.push({ kind: 'drop', x: r.x + 34 + (i % 3) * 16, y: r.y + 66 + Math.floor(i / 3) * 14, vx: 0, vy: 0, life: 0.2, maxLife: 1 });
  }
  return out;
}

function sparksAt(index, label) {
  const r = bedRect(index);
  const out = [{ kind: 'float', x: r.x + r.w / 2, y: r.y + 58, vx: 0, vy: 0, life: 0.3, maxLife: 1, text: label }];
  for (let i = 0; i < 8; i++) {
    out.push({ kind: 'spark', x: r.x + 30 + (i % 4) * 28, y: r.y + 44 + Math.floor(i / 4) * 26, vx: 0, vy: 0, life: 0.25, maxLife: 1 });
  }
  return out;
}

export function applyShotState(state, view, name) {
  view.frozen = true;
  if (name === 'cover') {
    state.day = 13; state.coins = 96; state.energy = 9;
    state.seeds = { radish: 3, lettuce: 5, tomato: 2, kale: 4 };
    state.harvest = { radish: 4, lettuce: 2, tomato: 1, kale: 0 };
    setPlot(state, 0, 'radish', 1, 62, 48, 96);
    setPlot(state, 1, 'lettuce', 0.55, 74, 66, 100);
    setPlot(state, 2, 'tomato', 0.78, 58, 44, 92);
    setPlot(state, 3, 'kale', 0.22, 66, 70, 100);
    setPlot(state, 4, 'radish', 0.05, 80, 72, 100);
    setPlot(state, 5, 'lettuce', 1, 52, 38, 88);
    setPlot(state, 6, 'tomato', 0.45, 70, 58, 98);
    setPlot(state, 7, null, 0, 84, 64, 100);
    setPlot(state, 8, 'kale', 0.5, 60, 52, 94);
    setPlot(state, 9, 'radish', 0.3, 46, 55, 90);
    setPlot(state, 10, 'tomato', 1, 64, 40, 95);
    setPlot(state, 11, 'lettuce', 0.72, 78, 60, 100);
    state.focus = 2; state.tool = 'water'; state.crop = 'kale';
    state.messages = ['Summer sun. The Amber Tomatoes are flowering.', 'Moon Kale planted now matures into Autumn prices.', 'Water the dry beds before ending the day.'];
    view.wateringBed = 2;
    view.particles = dropsAt(2);
  } else if (name === 'water') {
    state.day = 6; state.coins = 44; state.energy = 11;
    state.seeds = { radish: 4, lettuce: 3, tomato: 2, kale: 2 };
    state.harvest = { radish: 2, lettuce: 0, tomato: 0, kale: 0 };
    setPlot(state, 0, 'radish', 0.5, 30, 62, 92);
    setPlot(state, 1, 'lettuce', 0.24, 68, 70, 100);
    setPlot(state, 2, 'tomato', 0.14, 72, 76, 100);
    setPlot(state, 3, null, 0, 58, 60, 100);
    setPlot(state, 4, 'radish', 0.82, 55, 44, 95);
    setPlot(state, 5, 'kale', 0.08, 76, 80, 100);
    setPlot(state, 6, null, 0, 48, 60, 100);
    setPlot(state, 7, 'lettuce', 0.44, 64, 58, 98);
    setPlot(state, 8, null, 0, 52, 60, 100);
    setPlot(state, 9, null, 0, 52, 60, 100);
    setPlot(state, 10, null, 0, 52, 60, 100);
    setPlot(state, 11, null, 0, 52, 60, 100);
    state.focus = 0; state.tool = 'water'; state.crop = 'radish';
    state.messages = ['Spring showers missed this bed.', 'Watering the Ember Radish sprouts.', 'Moisture carries into tomorrow.'];
    view.wateringBed = 0;
    view.particles = dropsAt(0);
  } else if (name === 'harvest') {
    state.day = 17; state.coins = 154; state.energy = 8;
    state.seeds = { radish: 2, lettuce: 3, tomato: 1, kale: 1 };
    state.harvest = { radish: 3, lettuce: 2, tomato: 4, kale: 2 };
    setPlot(state, 0, 'kale', 1, 58, 34, 96);
    setPlot(state, 1, 'tomato', 1, 62, 30, 90);
    setPlot(state, 2, 'lettuce', 0.6, 70, 52, 100);
    setPlot(state, 3, 'radish', 0.85, 50, 42, 92);
    setPlot(state, 4, 'kale', 0.55, 66, 48, 98);
    setPlot(state, 5, 'tomato', 0.3, 74, 64, 100);
    setPlot(state, 6, 'kale', 1, 54, 28, 88);
    setPlot(state, 7, 'radish', 0.2, 60, 66, 100);
    setPlot(state, 8, 'lettuce', 1, 48, 36, 94);
    setPlot(state, 9, 'tomato', 0.7, 68, 46, 96);
    setPlot(state, 10, null, 0, 72, 58, 100);
    setPlot(state, 11, 'kale', 0.12, 80, 74, 100);
    state.focus = 0; state.tool = 'basket'; state.crop = 'kale';
    state.messages = ['Autumn prices are here for Moon Kale.', 'Harvested 2 x Moon Kale into the basket.', 'Sell while the season bonus lasts.'];
    view.particles = sparksAt(0, '+2 Moon Kale');
  } else if (name === 'late') {
    state.day = 24; state.coins = 201; state.energy = 12;
    state.seeds = { radish: 1, lettuce: 1, tomato: 0, kale: 0 };
    state.harvest = { radish: 2, lettuce: 3, tomato: 2, kale: 3 };
    setPlot(state, 0, 'kale', 1, 52, 30, 92);
    setPlot(state, 1, 'radish', 0.6, 44, 40, 84);
    setPlot(state, 2, 'lettuce', 0.35, 56, 48, 88);
    setPlot(state, 3, null, 0, 38, 55, 100);
    setPlot(state, 4, 'kale', 0.8, 58, 36, 90);
    setPlot(state, 5, 'tomato', 0.5, 40, 38, 80);
    setPlot(state, 6, 'radish', 1, 48, 32, 86);
    setPlot(state, 7, null, 0, 34, 52, 100);
    setPlot(state, 8, 'lettuce', 0.9, 50, 34, 82);
    setPlot(state, 9, 'kale', 0.45, 54, 44, 94);
    setPlot(state, 10, null, 0, 30, 50, 100);
    setPlot(state, 11, 'radish', 0.15, 62, 60, 100);
    state.focus = 0; state.tool = 'basket'; state.crop = 'kale';
    state.messages = ['Frost is settling over the glasshouse.', 'Five days left. Harvest and sell everything.', '19 coins short of the goal — one good sale does it.'];
    view.particles = sparksAt(6, 'READY');
  }
}
