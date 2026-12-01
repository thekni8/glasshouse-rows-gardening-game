// Glasshouse Rows: mouse and keyboard input, mapped onto game actions.

import { CROP_ORDER, TOOLS, bedRect, VIEW_W, VIEW_H } from './config.js';
import { applyTool, buySeed, sellHarvest, endDay } from './state.js';
import { seedRowRect, sellRect, toolRect, endDayRect } from './render.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function bedAt(x, y) {
  for (let i = 0; i < 12; i++) if (inside(x, y, bedRect(i))) return i;
  return -1;
}

export function attachInput(canvas, getState, view, fx, restart) {
  function toGame(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (VIEW_W / rect.width),
      y: (ev.clientY - rect.top) * (VIEW_H / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = toGame(ev);
    view.hoverBed = bedAt(p.x, p.y);
    canvas.style.cursor = view.hoverBed >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (ev) => {
    const state = getState();
    const p = toGame(ev);
    fx.unlock();
    if (state.over) return;
    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (inside(p.x, p.y, seedRowRect(i))) {
        if (state.crop === CROP_ORDER[i] && state.tool === 'seed') buySeed(state, CROP_ORDER[i], fx);
        else { state.crop = CROP_ORDER[i]; state.tool = 'seed'; fx.cue('buy'); }
        return;
      }
    }
    if (inside(p.x, p.y, sellRect())) { sellHarvest(state, fx); return; }
    for (let i = 0; i < TOOLS.length; i++) {
      if (inside(p.x, p.y, toolRect(i))) { state.tool = TOOLS[i].id; fx.cue('buy'); return; }
    }
    if (inside(p.x, p.y, endDayRect())) { endDay(state, fx); return; }
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) applyTool(state, bed, fx);
  });

  window.addEventListener('keydown', (ev) => {
    const state = getState();
    const key = ev.key;
    fx.unlock();
    if (key === 'r' || key === 'R') { restart(); return; }
    if (key === 'h' || key === 'H') { state.help = !state.help; return; }
    if (state.over || state.help) return;
    const col = state.focus % 4;
    const row = Math.floor(state.focus / 4);
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') state.focus = row * 4 + Math.max(0, col - 1);
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') state.focus = row * 4 + Math.min(3, col + 1);
    else if (key === 'ArrowUp' || key === 'w' || key === 'W') state.focus = Math.max(0, row - 1) * 4 + col;
    else if (key === 'ArrowDown' || key === 's' || key === 'S') state.focus = Math.min(2, row + 1) * 4 + col;
    else if (key === 'm' || key === 'M') sellHarvest(state, fx);
    else if (key >= '1' && key <= '4') { state.crop = CROP_ORDER[Number(key) - 1]; state.tool = 'seed'; }
    else if (key === '5') state.tool = 'water';
    else if (key === '6') state.tool = 'basket';
    else if (key === '7') state.tool = 'compost';
    else if (key === ' ') { ev.preventDefault(); applyTool(state, state.focus, fx); }
    else if (key === 'Enter') endDay(state, fx);
  });
}
