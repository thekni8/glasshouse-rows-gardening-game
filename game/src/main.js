// Glasshouse Rows: boot, the animation loop, and wiring between state and view.

import { bedRect } from './config.js';
import { createGameState } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { playCue } from './audio.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createGameState();
const view = {
  hoverBed: -1,
  wateringBed: -1,
  particles: [],
  fade: 0,
  time: 0,
  frozen: false,
};

function bedCentre(index) {
  const r = bedRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

const fx = {
  unlock() { /* first gesture lets WebAudio start; playCue handles the rest */ },
  cue(name) { playCue(name); },
  pop(index) {
    const c = bedCentre(index);
    view.particles.push({ kind: 'pop', x: c.x, y: c.y, vx: 0, vy: 0, life: 0, maxLife: 0.5 });
  },
  droplets(index) {
    const r = bedRect(index);
    view.wateringBed = index;
    for (let i = 0; i < 10; i++) {
      view.particles.push({
        kind: 'drop', x: r.x + 30 + Math.random() * 60, y: r.y + 40 + Math.random() * 20,
        vx: 12, vy: 90, life: 0, maxLife: 0.6,
      });
    }
  },
  sparkle(index, label) {
    const c = bedCentre(index);
    view.particles.push({ kind: 'float', x: c.x, y: c.y - 30, vx: 0, vy: 0, life: 0, maxLife: 1.4, text: label });
    for (let i = 0; i < 8; i++) {
      view.particles.push({
        kind: 'spark', x: c.x + (Math.random() - 0.5) * 80, y: c.y + (Math.random() - 0.5) * 50,
        vx: 0, vy: -18, life: 0, maxLife: 0.8,
      });
    }
  },
  coins(total) {
    view.particles.push({ kind: 'float', x: 370, y: 30, vx: 0, vy: 0, life: 0, maxLife: 1.4, text: '+' + total + ' coins' });
  },
  fade() { view.fade = 1; },
};

function restart() {
  state = createGameState();
  view.particles = [];
  view.wateringBed = -1;
  view.fade = 0;
}

attachInput(canvas, () => state, view, fx, restart);

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) applyShotState(state, view, shotName);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!view.frozen) {
    view.time += dt;
    view.fade = Math.max(0, view.fade - dt * 1.6);
    view.particles = view.particles.filter((p) => {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      return p.life < p.maxLife;
    });
    if (!view.particles.some((p) => p.kind === 'drop')) view.wateringBed = -1;
  }
  drawGame(ctx, state, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
