// audio.js — tiny WebAudio voices: a soft chime when something vanishes,
// a low thud for a wrong click, a warm chord when a room is fully forgotten.
let actx = null;
function ensure() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { actx = null; }
  }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}
const sound = {
  vanish(streak = 1) { tone(660 + streak * 40, 0.5, 'sine', 0.16, 0, 990 + streak * 60); tone(1320, 0.35, 'triangle', 0.07, 0.05); },
  anchor() { tone(392, 0.6, 'triangle', 0.15); tone(587, 0.6, 'sine', 0.1, 0.12); },
  wrong() { tone(140, 0.28, 'sawtooth', 0.08, 0, 90); },
  hint() { tone(880, 0.4, 'sine', 0.1); tone(1174, 0.4, 'sine', 0.08, 0.1); },
  roomDone() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.9, 'triangle', 0.13, i * 0.13)); },
  tick() { tone(1200, 0.06, 'square', 0.03); },
};
