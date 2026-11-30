"use client";

/**
 * A handful of tiny sounds, synthesised, so there is nothing to download: the
 * truck's beep-beep, the door, the box landing, the lid popping, a sparkle
 * when the gifts come out, and the small ones inside the cards. All quiet — the song is the sound of this page; these
 * are only there so the cartoon has weight. Nothing plays until the first
 * tap has unlocked audio, and a phone on silent plays none of it.
 */

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  return ctx;
}

function tone(freq: number, at: number, dur: number, gain: number, type: OscillatorType = "sine", to?: number) {
  const c = ac();
  if (!c || c.state !== "running") return;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  unlock() {
    const c = ac();
    if (c && c.state !== "running") void c.resume();
  },
  honk() {
    for (const at of [0, 0.2]) {
      tone(466, at, 0.13, 0.035, "square");
      tone(587, at, 0.13, 0.025, "square");
    }
  },
  thunk() {
    tone(180, 0, 0.09, 0.08, "triangle", 90);
  },
  thud(k = 1) {
    tone(140, 0, 0.16, 0.12 * k, "sine", 60);
  },
  pop() {
    tone(380, 0, 0.12, 0.1, "sine", 900);
  },
  open() {
    tone(880, 0, 0.18, 0.03, "sine");
    tone(1320, 0.05, 0.22, 0.02, "sine");
  },
  chirp() {
    tone(2600, 0, 0.07, 0.025, "sine", 3400);
    tone(3000, 0.1, 0.09, 0.022, "sine", 3800);
  },
  tick() {
    tone(1100, 0, 0.06, 0.02, "sine", 1500);
  },
  clink() {
    tone(2093, 0, 0.5, 0.03, "sine");
    tone(3136, 0.01, 0.4, 0.016, "sine");
  },
  pour() {
    tone(420, 0, 0.5, 0.02, "sine", 760);
  },
  strike() {
    tone(1800, 0, 0.05, 0.02, "triangle", 300);
    tone(220, 0.04, 0.25, 0.012, "sine", 330);
  },
  tear() {
    for (let i = 0; i < 6; i++) tone(900 + ((i * 331) % 700), i * 0.022, 0.03, 0.02, "square");
  },
  sparkle() {
    [1568, 1976, 2349, 2637].forEach((f, i) => tone(f, i * 0.07, 0.4, 0.018, "sine"));
  },
};
