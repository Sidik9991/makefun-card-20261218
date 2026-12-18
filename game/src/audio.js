// audio.js — synthesized WebAudio: deal swishes, card snaps, hull groans, the win flourish. M mutes.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  try {
    const t = a.currentTime + delay;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* audio must never break the game */ }
}
function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  try {
    const t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const g = a.createGain(); g.gain.value = gain;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
    src.connect(f).connect(g).connect(a.destination); src.start(t);
  } catch { /* ignore */ }
}
export const sfx = {
  deal() { noise(0.12, 0.06); tone(520, 0.08, 'triangle', 0.04, 760); },
  flip() { noise(0.07, 0.09); },
  select() { tone(880, 0.06, 'triangle', 0.06); },
  snap() { noise(0.05, 0.16); tone(190, 0.12, 'square', 0.07, 90); },
  winTrick() { tone(660, 0.14, 'triangle', 0.1); tone(990, 0.2, 'triangle', 0.1, null, 0.09); },
  loseTrick() { tone(220, 0.3, 'sawtooth', 0.06, 110); noise(0.25, 0.05); },
  inherit() { tone(440, 0.16, 'sine', 0.08, 880); },
  flourish() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, null, i * 0.11)); noise(0.6, 0.03, 0.2); },
  doom() { [392, 311, 233, 155].forEach((f, i) => tone(f, 0.4, 'sawtooth', 0.07, null, i * 0.16)); },
};
