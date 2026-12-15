// Tiny synthesized sound effects. No audio files, no network.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  found(streak = 1) {
    const base = 660 + Math.min(streak, 8) * 40;
    tone(base, 0, 0.16, "sine", 0.14);
    tone(base * 1.5, 0.07, 0.2, "sine", 0.12);
  },
  wrong() {
    tone(180, 0, 0.22, "triangle", 0.14);
    tone(140, 0.09, 0.26, "triangle", 0.12);
  },
  hint() {
    tone(1046, 0, 0.14, "sine", 0.1);
    tone(1568, 0.1, 0.22, "sine", 0.09);
  },
  tick() {
    tone(1200, 0, 0.05, "square", 0.04);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.34, "sine", 0.13));
  },
  lose() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.17, 0.34, "triangle", 0.12));
  },
  click() {
    tone(880, 0, 0.06, "sine", 0.07);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() {
    return muted;
  },
};
