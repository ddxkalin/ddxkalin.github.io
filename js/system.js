// Machine-wide state shared by the screen and the 3D desk: turbo, sound, the cheat code.
// Anything can listen with sys.on(event, fn); events: 'turbo', 'sound', 'cheat', 'modem', 'degauss'.

const listeners = {};
const store = {
  get: k => { try { return localStorage.getItem(`ks-${k}`); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(`ks-${k}`, v); } catch {} },
};

export const sys = {
  turbo: true,
  mhz: 233,
  sound: false,
  cheat: false,
  /** 1 with turbo on, 2 with it off: multiply any delay or duration by this. */
  get spd() { return this.turbo ? 1 : 2; },
  on(ev, fn) { (listeners[ev] ||= []).push(fn); },
  emit(ev, ...a) { (listeners[ev] || []).forEach(fn => fn(...a)); },
  setTurbo(on) {
    this.turbo = on; this.mhz = this.cheat ? 300 : on ? 233 : 66;
    document.documentElement.style.setProperty('--spd', this.spd);
    sfx.click(); this.emit('turbo', on);
  },
  setSound(on) { this.sound = on; store.set('sound', on ? '1' : ''); audio(on); this.emit('sound', on); },
  enableCheat() { this.cheat = true; this.setTurbo(true); sfx.ding(); this.emit('cheat'); },
  store,
};
export const wait = ms => new Promise(r => setTimeout(r, ms * sys.spd));

/* ------------------------------------------------------------------ sound: synthesised, off until asked for */
let ac = null, hum = null;
const ctx = () => (ac ||= new (window.AudioContext || window.webkitAudioContext)());
function audio(on) {
  try {
    const a = ctx(); if (on) a.resume();
    if (on && !hum) {                                   // fan hum: soft filtered noise on a loop
      const len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = buf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = 0.05;
      s.connect(f).connect(g).connect(a.destination); s.start(); hum = g;
    }
    if (hum) hum.gain.value = on ? 0.05 : 0;
    if (on) sfx.seek();
  } catch {}
}
function tone(f, t, type = 'square', gain = 0.03, at = 0) {
  if (!sys.sound) return;
  try {
    const a = ctx(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(gain, a.currentTime + at); g.gain.exponentialRampToValueAtTime(1e-4, a.currentTime + at + t);
    o.connect(g).connect(a.destination); o.start(a.currentTime + at); o.stop(a.currentTime + at + t + 0.02);
  } catch {}
}
function noise(t, gain = 0.05, at = 0, hp = 0) {
  if (!sys.sound) return;
  try {
    const a = ctx(), b = a.createBuffer(1, Math.max(1, a.sampleRate * t), a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = gain;
    let n = s;
    if (hp) { const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; n = s.connect(f); }
    n.connect(g).connect(a.destination); s.start(a.currentTime + at);
  } catch {}
}
export const sfx = {
  seek: () => { for (let i = 0; i < 5; i++) noise(0.01, 0.09, i * 0.045 * sys.spd + Math.random() * 0.02, 1800); },
  key: () => noise(0.018, 0.06, 0, 2500),
  click: () => noise(0.03, 0.08, 0, 800),
  thunk: () => { tone(52, 0.6, 'sine', 0.3); tone(104, 0.3, 'triangle', 0.06); noise(0.3, 0.06); },
  post: () => tone(1000, 0.18, 'square', 0.04),
  ding: () => { tone(880, 0.12, 'square', 0.03); tone(1320, 0.2, 'square', 0.025, 0.1); },
  boom: () => { noise(0.4, 0.12); tone(80, 0.4, 'sawtooth', 0.05); },
  handshake: () => {
    tone(1170, 0.45, 'sine', 0.05); tone(2125, 0.4, 'sine', 0.04, 0.5); noise(0.5, 0.04, 0.95, 900);
    tone(980, 0.3, 'square', 0.025, 1.5); tone(1650, 0.3, 'square', 0.02, 1.55); noise(0.6, 0.035, 1.9, 1400); tone(2400, 0.25, 'sine', 0.03, 2.5);
  },
};

/* ------------------------------------------------------------------ the cheat code: ↑ ↑ ↓ ↓ ← → ← → B A */
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
let kpos = 0;
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  kpos = k === KONAMI[kpos] ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
  if (kpos === KONAMI.length) { kpos = 0; sys.enableCheat(); }
}, true);
