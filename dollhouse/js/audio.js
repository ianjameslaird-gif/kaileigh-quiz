let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, gain, slide) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, c.currentTime + dur);
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(gain || 0.08, c.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g); g.connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur + 0.02);
}

export const SFX = {
  unlockAudio() { ac(); },
  setMuted(v) { muted = !!v; },
  isMuted() { return muted; },
  tap() { tone(520, 0.08, "triangle", 0.05); },
  place() { tone(420, 0.12, "sine", 0.07, 640); },
  rotate() { tone(360, 0.09, "triangle", 0.05, 480); },
  remove() { tone(300, 0.12, "sine", 0.05, 180); },
  star() { tone(660, 0.1, "sine", 0.07); setTimeout(() => tone(880, 0.14, "sine", 0.06), 80); },
  unlock() {
    tone(523, 0.12, "sine", 0.07);
    setTimeout(() => tone(659, 0.12, "sine", 0.07), 110);
    setTimeout(() => tone(784, 0.22, "sine", 0.08), 220);
  },
  whoosh() { tone(240, 0.16, "sine", 0.04, 420); },
  door(open) {
    tone(open ? 280 : 340, 0.14, "triangle", 0.045, open ? 180 : 220);
    setTimeout(() => tone(open ? 420 : 300, 0.08, "sine", 0.03), 70);
  }
};
