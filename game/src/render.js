// Glasshouse Rows: all canvas drawing — beds, plants, gardener, HUD and panels.

import { VIEW_W, VIEW_H, LAYOUT, CROPS, CROP_ORDER, SEASONS, SEASON_DAYS, GOAL_COINS, MAX_ENERGY, TOOLS, bedRect } from './config.js';
import { seasonForDay, forecastForDay, stageOf, priceNow, bestCropName } from './state.js';

export function seedRowRect(i) { return { x: 20, y: 142 + i * 44, w: 192, h: 40 }; }
export function harvestRowRect(i) { return { x: 20, y: 354 + i * 29, w: 192, h: 26 }; }
export function sellRect() { return { x: 20, y: 498, w: 192, h: 38 }; }
export function toolRect(i) { return { x: 912 + (i % 2) * 178, y: 140 + Math.floor(i / 2) * 64, w: 170, h: 56 }; }
export function endDayRect() { return { x: 912, y: 500, w: 344, h: 46 }; }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || '600') + ' ' + size + 'px Verdana, Geneva, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = '#e6ddc8';
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) { rr(ctx, x, y, fw, h, h / 2); ctx.fill(); }
}

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#dff2e2');
  g.addColorStop(0.55, '#f3ecd4');
  g.addColorStop(1, '#e9dcba');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.strokeStyle = 'rgba(120,160,130,0.25)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(i * 320, 92); ctx.lineTo(i * 320 + 90, 0); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 92); ctx.lineTo(VIEW_W, 92); ctx.stroke();
}

function drawWeatherIcon(ctx, kind, x, y) {
  if (kind === 'Sunny') {
    ctx.fillStyle = '#f6b73c';
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f6b73c'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12);
      ctx.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = kind === 'Rain' ? '#9db8cc' : '#cfd8dc';
    ctx.beginPath(); ctx.arc(x - 7, y + 2, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 5, y - 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 14, y + 1, 28, 7);
    if (kind === 'Rain') {
      ctx.strokeStyle = '#4a90c4'; ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 8, y + 11); ctx.lineTo(x + i * 8 - 3, y + 19); ctx.stroke();
      }
    }
  }
}

function drawTopBand(ctx, state) {
  const season = seasonForDay(state.day);
  const weather = forecastForDay(state.day);
  const tomorrow = forecastForDay(Math.min(state.day + 1, SEASON_DAYS));
  text(ctx, 'Glasshouse Rows', 16, 26, 26, '#2e5d33', 'left', '800');
  text(ctx, 'Reach ' + GOAL_COINS + ' coins by Day ' + SEASON_DAYS, 16, 56, 13, '#6b7a5e');
  // coins + goal
  ctx.fillStyle = '#f6b73c';
  ctx.beginPath(); ctx.arc(330, 24, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d98e1b';
  ctx.beginPath(); ctx.arc(330, 24, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, state.coins + ' coins', 346, 24, 19, '#7a5210', 'left', '800');
  bar(ctx, 318, 44, 200, 12, state.coins / GOAL_COINS, '#f0a832');
  text(ctx, 'Goal ' + GOAL_COINS, 318, 70, 12, '#6b7a5e');
  // energy pips
  text(ctx, 'Energy', 318, 86, 11, '#6b7a5e');
  for (let i = 0; i < MAX_ENERGY; i++) {
    ctx.fillStyle = i < state.energy ? '#57b24a' : '#d8d0b8';
    ctx.fillRect(362 + i * 11, 81, 8, 10);
  }
  // calendar
  text(ctx, season.name + ' — Day ' + state.day + ' of ' + SEASON_DAYS, 540, 20, 17, '#2e5d33', 'left', '800');
  drawWeatherIcon(ctx, weather, 1000, 20);
  text(ctx, 'Today: ' + weather, 1024, 20, 14, '#3c5a6e', 'left', '700');
  drawWeatherIcon(ctx, tomorrow, 1140, 20);
  text(ctx, 'Next: ' + tomorrow, 1164, 20, 14, '#3c5a6e', 'left', '700');
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const s = seasonForDay(d);
    const x = 540 + (d - 1) * 26;
    ctx.fillStyle = d < state.day ? '#b9c4a8' : s.color;
    rr(ctx, x, 38, 23, 24, 4); ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#2e5d33'; ctx.lineWidth = 3;
      rr(ctx, x - 1, 37, 25, 26, 5); ctx.stroke();
    }
    text(ctx, String(d), x + 11.5, 50, 11, d === state.day ? '#ffffff' : '#33502e', 'center', '700');
  }
  for (const s of SEASONS) {
    const x = 540 + (s.from - 1) * 26;
    text(ctx, s.name, x + 2, 74, 11, '#6b7a5e');
  }
}

function leafBlob(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, -0.4, 0, Math.PI * 2); ctx.fill();
}

function drawPlant(ctx, plot, cx, groundY) {
  const crop = CROPS[plot.crop];
  const stage = stageOf(plot);
  const s = 0.55 + plot.growth * 0.75;
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
  if (stage === 'Seed') {
    ctx.fillStyle = '#e8d9b0';
    for (const dx of [-22, 0, 22]) { ctx.beginPath(); ctx.arc(cx + dx, groundY - 5, 5.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, groundY - 8); ctx.lineTo(cx, groundY - 18); ctx.stroke();
    leafBlob(ctx, cx - 6, groundY - 19, 6, crop.leaf);
    leafBlob(ctx, cx + 6, groundY - 20, 6, crop.leaf);
    ctx.strokeStyle = '#a8845c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 30, groundY); ctx.lineTo(cx - 12, groundY - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 12, groundY - 5); ctx.lineTo(cx + 30, groundY); ctx.stroke();
    return;
  }
  // stem
  ctx.beginPath(); ctx.moveTo(cx, groundY); ctx.lineTo(cx, groundY - 26 * s); ctx.stroke();
  if (stage === 'Sprout') {
    leafBlob(ctx, cx - 10 * s, groundY - 28 * s, 10 * s, crop.leaf);
    leafBlob(ctx, cx + 10 * s, groundY - 30 * s, 10 * s, crop.leaf);
    return;
  }
  // leafy body, shape differs per crop
  if (crop.id === 'lettuce') {
    for (const [dx, dy, r] of [[-20, -14, 16], [20, -14, 16], [0, -26, 19], [-10, -34, 14], [12, -32, 14]]) {
      leafBlob(ctx, cx + dx * s, groundY + dy * s, r * s, crop.leaf);
    }
    if (stage === 'Mature') leafBlob(ctx, cx, groundY - 24 * s, 15 * s, crop.fruit);
  } else if (crop.id === 'radish') {
    for (const dx of [-16, -6, 6, 16]) {
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, groundY - 6);
      ctx.quadraticCurveTo(cx + dx * s, groundY - 30 * s, cx + dx * 1.5 * s, groundY - 44 * s); ctx.stroke();
      leafBlob(ctx, cx + dx * 1.5 * s, groundY - 46 * s, 8 * s, crop.leaf);
    }
    if (stage === 'Mature') {
      for (const dx of [-18, 0, 18]) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.arc(cx + dx * s, groundY - 5, 8 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx + dx * s - 2, groundY - 8, 2.4 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (crop.id === 'tomato') {
    ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 24 * s, groundY); ctx.lineTo(cx - 24 * s, groundY - 58 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 24 * s, groundY); ctx.lineTo(cx + 24 * s, groundY - 58 * s); ctx.stroke();
    for (const [dx, dy, r] of [[-16, -24, 13], [16, -28, 13], [0, -42, 15], [-8, -52, 11], [12, -50, 11]]) {
      leafBlob(ctx, cx + dx * s, groundY + dy * s, r * s, crop.leaf);
    }
    if (stage === 'Mature') {
      for (const [dx, dy] of [[-16, -20], [14, -30], [0, -46], [20, -14]]) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.arc(cx + dx * s, groundY + dy * s, 7.5 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else { // kale: tall fronds
    for (const dx of [-18, -8, 0, 8, 18]) {
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, groundY - 4);
      ctx.quadraticCurveTo(cx + dx * s, groundY - 36 * s, cx + dx * 1.3 * s, groundY - 58 * s); ctx.stroke();
      leafBlob(ctx, cx + dx * 1.3 * s, groundY - 60 * s, 9 * s, stage === 'Mature' ? crop.fruit : crop.leaf);
    }
  }
  if (stage === 'Flowering') {
    ctx.fillStyle = crop.flower;
    for (const [dx, dy] of [[-18, -44], [0, -56], [18, -44], [-8, -34], [10, -36]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, groundY + dy * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage === 'Mature') {
    ctx.strokeStyle = '#f0a832'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, groundY - 26 * s, 34 * s, 30 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawBed(ctx, state, view, index) {
  const r = bedRect(index);
  const plot = state.plots[index];
  const focused = state.focus === index;
  const hovered = view.hoverBed === index;
  // terracotta frame
  ctx.fillStyle = '#b56a45';
  rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.fillStyle = '#c97e55';
  rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8); ctx.fill();
  // soil darkens with moisture
  const wet = plot.moisture / 100;
  const soil = 'rgb(' + Math.round(150 - wet * 70) + ',' + Math.round(108 - wet * 48) + ',' + Math.round(70 - wet * 30) + ')';
  ctx.fillStyle = soil;
  rr(ctx, r.x + 12, r.y + 12, r.w - 24, r.h - 44, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,35,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(r.x + 16, r.y + 12 + i * 30); ctx.lineTo(r.x + r.w - 16, r.y + 12 + i * 30); ctx.stroke();
  }
  if (plot.crop) drawPlant(ctx, plot, r.x + r.w / 2, r.y + r.h - 42);
  else {
    ctx.fillStyle = 'rgba(255,250,235,0.55)';
    text(ctx, 'empty bed', r.x + r.w / 2, r.y + 52, 12, 'rgba(255,250,235,0.75)', 'center', '600');
  }
  // moisture + nutrient mini bars
  bar(ctx, r.x + 12, r.y + r.h - 26, r.w - 24, 6, plot.moisture / 100, '#4a90c4');
  bar(ctx, r.x + 12, r.y + r.h - 16, r.w - 24, 6, plot.nutrients / 100, '#7a9e3f');
  if (plot.crop) {
    const stage = stageOf(plot);
    text(ctx, CROPS[plot.crop].name, r.x + r.w / 2, r.y + 22, 12, '#fff7e0', 'center', '700');
    text(ctx, stage === 'Mature' ? 'READY' : stage, r.x + r.w / 2, r.y + r.h - 34, 11, stage === 'Mature' ? '#ffd94d' : '#ffeec9', 'center', '800');
  }
  if (focused || hovered) {
    ctx.strokeStyle = focused ? '#2e5d33' : '#7cc46a';
    ctx.lineWidth = focused ? 4 : 3;
    rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.stroke();
  }
}

function drawGardener(ctx, state, view) {
  const r = bedRect(state.focus);
  const bob = view.frozen ? 0 : Math.sin(view.time * 2.2) * 2;
  const x = r.x - 4;
  const ground = r.y + r.h - 8 + bob;
  const watering = view.wateringBed === state.focus;
  // legs + boots
  ctx.fillStyle = '#3c5a8a';
  ctx.fillRect(x + 12, ground - 30, 9, 26);
  ctx.fillRect(x + 26, ground - 30, 9, 26);
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(x + 10, ground - 5, 13, 5);
  ctx.fillRect(x + 25, ground - 5, 13, 5);
  // body: green shirt + overalls
  ctx.fillStyle = '#4d9e57';
  rr(ctx, x + 8, ground - 62, 32, 24, 6); ctx.fill();
  ctx.fillStyle = '#3c5a8a';
  rr(ctx, x + 11, ground - 46, 26, 18, 4); ctx.fill();
  // head + straw hat
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x + 24, ground - 72, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(x + 24, ground - 80, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 24, ground - 82, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#333333';
  ctx.beginPath(); ctx.arc(x + 28, ground - 72, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 26, ground - 68, 4, 0.2, 1.6); ctx.stroke();
  // arm reaching to the watering can, can in hand
  const canX = x + 52;
  const canY = ground - 44 + (watering ? 4 : 0);
  ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 36, ground - 56); ctx.lineTo(canX - 2, canY - 8); ctx.stroke();
  ctx.save();
  ctx.translate(canX + 12, canY);
  ctx.rotate(watering ? 0.5 : 0.12);
  ctx.fillStyle = '#4a90c4';
  rr(ctx, -12, -10, 26, 20, 4); ctx.fill();
  ctx.fillStyle = '#35709e';
  ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(30, 4); ctx.lineTo(14, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#35709e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -12, 9, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function panel(ctx, r, title) {
  ctx.fillStyle = '#fff8e7';
  rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
  ctx.strokeStyle = '#d9c9a3'; ctx.lineWidth = 2;
  rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
  text(ctx, title, r.x + 12, r.y + 20, 16, '#2e5d33', 'left', '800');
}

function drawLeftPanel(ctx, state) {
  panel(ctx, LAYOUT.leftPanel, 'Seed Inventory');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = state.crop === id && state.tool === 'seed';
    ctx.fillStyle = selected ? '#dcefc9' : '#f6efdb';
    rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    if (selected) { ctx.strokeStyle = '#57b24a'; ctx.lineWidth = 2; rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.stroke(); }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 16, r.y + 20, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(r.x + 16, r.y + 12, 5, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, r.x + 30, r.y + 13, 13, '#33502e', 'left', '700');
    text(ctx, 'x ' + state.seeds[id] + '   buy ' + crop.seedCost + 'c   ' + crop.days + 'd', r.x + 30, r.y + 29, 11, '#6b7a5e');
  });
  text(ctx, 'Click a row to buy. Keys 1-4 pick a seed.', 20, 316, 11, '#6b7a5e');
  text(ctx, 'Harvest Inventory', 24, 340, 15, '#2e5d33', 'left', '800');
  CROP_ORDER.forEach((id, i) => {
    const r = harvestRowRect(i);
    ctx.fillStyle = '#f6efdb';
    rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath(); ctx.arc(r.x + 14, r.y + 13, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, CROPS[id].name, r.x + 26, r.y + 13, 12, '#33502e', 'left', '600');
    text(ctx, 'x ' + state.harvest[id] + ' @ ' + priceNow(state, id) + 'c', r.x + r.w - 8, r.y + 13, 12, '#7a5210', 'right', '700');
  });
  const sr = sellRect();
  ctx.fillStyle = '#f0a832';
  rr(ctx, sr.x, sr.y, sr.w, sr.h, 8); ctx.fill();
  text(ctx, 'Sell Harvest (M)', sr.x + sr.w / 2, sr.y + sr.h / 2, 15, '#ffffff', 'center', '800');
  text(ctx, 'Best-season crops sell +25%.', 20, 552, 11, '#6b7a5e');
}

function drawToolIcon(ctx, toolId, x, y) {
  if (toolId === 'seed') {
    ctx.fillStyle = '#b56a45';
    rr(ctx, x - 10, y - 8, 20, 18, 4); ctx.fill();
    ctx.fillStyle = '#8a6b45';
    for (const dx of [-5, 0, 5]) { ctx.beginPath(); ctx.arc(x + dx, y - 12, 2.6, 0, Math.PI * 2); ctx.fill(); }
  } else if (toolId === 'water') {
    ctx.fillStyle = '#4a90c4';
    rr(ctx, x - 11, y - 8, 22, 16, 4); ctx.fill();
    ctx.fillStyle = '#35709e';
    ctx.beginPath(); ctx.moveTo(x + 11, y - 3); ctx.lineTo(x + 22, y + 4); ctx.lineTo(x + 11, y + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#35709e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 9, 8, Math.PI, 0); ctx.stroke();
  } else if (toolId === 'basket') {
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.lineTo(x + 14, y - 4); ctx.lineTo(x + 10, y + 12); ctx.lineTo(x - 10, y + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 4, 11, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(x - 5, y - 6, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#57b24a';
    ctx.beginPath(); ctx.arc(x + 5, y - 6, 4.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#7a9e3f';
    rr(ctx, x - 12, y - 4, 24, 16, 5); ctx.fill();
    ctx.fillStyle = '#5d7d2e';
    for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(x + dx, y - 8, 4, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawRightPanel(ctx, state) {
  panel(ctx, LAYOUT.rightPanel, 'Tools');
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#dcefc9' : '#f6efdb';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (selected) { ctx.strokeStyle = '#57b24a'; ctx.lineWidth = 3; rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke(); }
    drawToolIcon(ctx, tool.id, r.x + 28, r.y + 28);
    text(ctx, tool.name, r.x + 56, r.y + 20, 13, '#33502e', 'left', '700');
    text(ctx, 'Key ' + tool.key, r.x + 56, r.y + 38, 11, '#6b7a5e');
  });
  const plot = state.plots[state.focus];
  const px = 912; const pw = 344;
  text(ctx, 'Bed ' + (state.focus + 1) + (plot.crop ? ' — ' + CROPS[plot.crop].name : ' — Empty'), px, 292, 16, '#2e5d33', 'left', '800');
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    text(ctx, 'Stage: ' + stageOf(plot) + '   Health ' + plot.health + '%', px, 316, 13, '#33502e');
    text(ctx, 'Growth', px, 340, 12, '#6b7a5e');
    bar(ctx, px + 70, 334, pw - 70, 12, plot.growth, '#57b24a');
    text(ctx, crop.blurb, px, 364, 12, '#6b7a5e');
  } else {
    text(ctx, 'Plant ' + CROPS[state.crop].name + ' here, or water the soil first.', px, 316, 13, '#33502e');
    text(ctx, CROPS[state.crop].blurb, px, 340, 12, '#6b7a5e');
  }
  text(ctx, 'Moisture', px, 392, 12, '#3c5a6e');
  bar(ctx, px + 70, 386, pw - 70, 12, plot.moisture / 100, '#4a90c4');
  text(ctx, plot.moisture + '%', px + pw, 392, 12, '#3c5a6e', 'right', '700');
  text(ctx, 'Nutrients', px, 418, 12, '#5d7d2e');
  bar(ctx, px + 70, 412, pw - 70, 12, plot.nutrients / 100, '#7a9e3f');
  text(ctx, plot.nutrients + '%', px + pw, 418, 12, '#5d7d2e', 'right', '700');
  const season = seasonForDay(state.day).name;
  const tip = season === 'Spring' ? 'Spring tip: Ember Radish grows fastest now.'
    : season === 'Summer' ? 'Summer tip: sow Moon Kale by Day 17.'
    : season === 'Autumn' ? 'Autumn tip: Moon Kale pays best now.'
    : 'Frost tip: sell all before Day ' + SEASON_DAYS + '.';
  text(ctx, tip, px, 452, 12, '#7a5210');
  text(ctx, 'Soil moisture and nutrients carry overnight.', px, 472, 12, '#6b7a5e');
  const er = endDayRect();
  ctx.fillStyle = '#2e7d3b';
  rr(ctx, er.x, er.y, er.w, er.h, 9); ctx.fill();
  text(ctx, 'End Day (Enter)', er.x + er.w / 2, er.y + er.h / 2, 17, '#ffffff', 'center', '800');
}

function drawBottom(ctx, state) {
  const b = LAYOUT.bottom;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = '#d9c9a3'; ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
  text(ctx, 'Garden Log', b.x + 14, b.y + 18, 14, '#2e5d33', 'left', '800');
  state.messages.slice(-3).forEach((m, i) => {
    text(ctx, m, b.x + 14, b.y + 42 + i * 20, 13, i === state.messages.length - 1 ? '#33502e' : '#8a9478');
  });
  text(ctx, 'Controls: click beds & tools · Arrows/WASD move · 1-4 seeds · 5 water · 6 basket · 7 compost · Space use tool · Enter end day · M sell · H help · R restart',
    b.x + 14, b.y + b.h - 16, 12.5, '#6b7a5e');
}

function drawParticles(ctx, view) {
  for (const p of view.particles) {
    const t = p.life / p.maxLife;
    if (p.kind === 'drop') {
      ctx.fillStyle = 'rgba(90,170,230,' + (0.95 * (1 - t)) + ')';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 4.5, 7.5, 0.3, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = 'rgba(240,168,50,' + (1 - t) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'pop') {
      ctx.strokeStyle = 'rgba(87,178,74,' + (1 - t) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, 6 + t * 22, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'float') {
      text(ctx, p.text, p.x, p.y - t * 36, 16, '#7a5210', 'center', '800');
    }
  }
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(46,70,40,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 290; const y = 120; const w = 700; const h = 470;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  text(ctx, 'How to play Glasshouse Rows', x + 28, y + 36, 22, '#2e5d33', 'left', '800');
  const lines = [
    'Goal: reach ' + GOAL_COINS + ' coins before the 28-day season ends.',
    'Plant seeds in the 12 beds. Each crop grows on its own schedule:',
    'Ember Radish 3 days · Cloud Lettuce 5 · Amber Tomato 8 · Moon Kale 11.',
    'Water keeps soil moist; dry soil stalls growth and hurts health.',
    'Crops eat nutrients as they grow — compost restores them.',
    'Rain refills moisture overnight; sunny days dry the beds faster.',
    'Crops grow faster and sell for +25% in their favourite season.',
    'Harvest mature crops into the basket, then sell for coins.',
    'Healthy crops yield up to 3 produce. Energy refills each morning.',
    '',
    'Mouse: click a bed to use the tool, click rows and buttons.',
    'Keys: Arrows/WASD move · 1-4 seeds · 5 water · 6 basket · 7 compost',
    'Space use tool · Enter end day · M sell · H help · R restart',
    '',
    'Press H to close this help.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 28, y + 78 + i * 24, 15, '#33502e'));
}

function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(46,70,40,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 340; const y = 170; const w = 600; const h = 360;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#57b24a'; ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  if (state.won) {
    text(ctx, 'Season Goal Reached!', x + w / 2, y + 60, 30, '#2e7d3b', 'center', '800');
    text(ctx, 'The glasshouse earned ' + state.coins + ' coins by Day ' + state.day + '.', x + w / 2, y + 102, 16, '#33502e', 'center');
  } else {
    text(ctx, 'Season Complete', x + w / 2, y + 60, 30, '#7a5210', 'center', '800');
    text(ctx, 'You finished with ' + state.coins + ' of ' + GOAL_COINS + ' coins.', x + w / 2, y + 102, 16, '#33502e', 'center');
  }
  text(ctx, 'Coins earned from sales: ' + state.stats.earned, x + w / 2, y + 152, 16, '#33502e', 'center');
  text(ctx, 'Harvests gathered: ' + state.stats.harvests, x + w / 2, y + 184, 16, '#33502e', 'center');
  text(ctx, 'Best-earning crop: ' + bestCropName(state), x + w / 2, y + 216, 16, '#33502e', 'center');
  text(ctx, 'Press R to start a new season.', x + w / 2, y + 286, 17, '#2e5d33', 'center', '800');
}

export function drawGame(ctx, state, view) {
  drawSky(ctx);
  drawTopBand(ctx, state);
  drawLeftPanel(ctx, state);
  for (let i = 0; i < 12; i++) drawBed(ctx, state, view, i);
  drawGardener(ctx, state, view);
  drawRightPanel(ctx, state);
  drawBottom(ctx, state);
  drawParticles(ctx, view);
  if (view.fade > 0) {
    ctx.fillStyle = 'rgba(30,50,60,' + (view.fade * 0.35) + ')';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (state.help) drawHelp(ctx);
  if (state.over) drawEndScreen(ctx, state);
}
