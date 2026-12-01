// Glasshouse Rows: tiny generated WebAudio cues. No audio files, no network.

let ctx = null;

function audioCtx() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (err) {
    return null;
  }
}

function tone(freq, at, dur, type, gainValue) {
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(gain); gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export function playCue(name) {
  if (name === 'plant') { tone(520, 0, 0.12, 'sine'); tone(780, 0.07, 0.12, 'sine'); }
  else if (name === 'water') { tone(900, 0, 0.1, 'triangle', 0.05); tone(700, 0.08, 0.12, 'triangle', 0.05); tone(520, 0.16, 0.14, 'triangle', 0.05); }
  else if (name === 'harvest') { tone(660, 0, 0.1, 'sine'); tone(880, 0.08, 0.14, 'sine'); }
  else if (name === 'coin') { tone(990, 0, 0.08, 'square', 0.04); tone(1320, 0.07, 0.12, 'square', 0.04); }
  else if (name === 'buy') { tone(740, 0, 0.09, 'sine'); }
  else if (name === 'compost') { tone(300, 0, 0.14, 'triangle'); }
  else if (name === 'day') { tone(440, 0, 0.2, 'sine', 0.05); tone(554, 0.1, 0.2, 'sine', 0.05); tone(659, 0.2, 0.26, 'sine', 0.05); }
  else if (name === 'error') { tone(180, 0, 0.16, 'sawtooth', 0.04); }
}
