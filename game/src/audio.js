// Synthesised table audio (WebAudio, no assets): card snap, heart burn, block thud,
// memory page-turn, suit-power chime and a low hearth drone under the title screen.
let ctx = null, muted = false, drone = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900) {
  if (muted) return; const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  play() { noise(0.09, 0.14, 1600); tone(320, 0.08, 'triangle', 0.05, 120); },
  burn() { noise(0.42, 0.16, 520); tone(140, 0.4, 'sawtooth', 0.045, -70); },
  hit() { tone(92, 0.28, 'sine', 0.22, -38); noise(0.2, 0.12, 300); },
  block() { tone(210, 0.16, 'square', 0.07, -60); noise(0.1, 0.08, 900); },
  memory() { noise(0.16, 0.07, 2400); tone(880, 0.12, 'sine', 0.04); },
  power() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 70)); },
  mend() { [392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'sine', 0.08), i * 90)); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.11), i * 120)); },
  lose() { [330, 262, 196, 131].forEach((f, i) => setTimeout(() => tone(f, 0.55, 'sine', 0.11), i * 160)); },
  click() { tone(660, 0.05, 'triangle', 0.05); },
};
export function toggleMute() { muted = !muted; if (muted && drone) { drone.stop(); drone = null; } return muted; }
export const isMuted = () => muted;
export function startDrone() {
  if (muted || drone) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = 'sine'; o.frequency.value = 73.4; g.gain.value = 0.018;
  o.connect(g).connect(a.destination); o.start(); drone = o;
}
