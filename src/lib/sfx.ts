// Tiny interface sounds made with the Web Audio API (no audio files). They follow the music switch: music off = quiet site.
type SfxKind = "pop" | "flip" | "found" | "tick" | "win" | "menu";

let sfxMuted = false;

let sfxContext: AudioContext | null = null;

const SFX_NOTES: Record<SfxKind, { f: number; t: number; d: number; type: OscillatorType; g: number }[]> = {
  pop: [{ f: 540, t: 0, d: 0.09, type: "sine", g: 0.12 }, { f: 820, t: 0.05, d: 0.1, type: "sine", g: 0.1 }],
  flip: [{ f: 260, t: 0, d: 0.07, type: "triangle", g: 0.09 }, { f: 380, t: 0.05, d: 0.08, type: "triangle", g: 0.08 }],
  found: [{ f: 523, t: 0, d: 0.12, type: "triangle", g: 0.12 }, { f: 659, t: 0.09, d: 0.12, type: "triangle", g: 0.12 }, { f: 784, t: 0.18, d: 0.2, type: "triangle", g: 0.13 }],
  tick: [{ f: 430, t: 0, d: 0.05, type: "square", g: 0.05 }],
  win: [{ f: 523, t: 0, d: 0.14, type: "triangle", g: 0.12 }, { f: 659, t: 0.12, d: 0.14, type: "triangle", g: 0.12 }, { f: 784, t: 0.24, d: 0.14, type: "triangle", g: 0.12 }, { f: 1047, t: 0.36, d: 0.34, type: "triangle", g: 0.14 }],
  menu: [{ f: 700, t: 0, d: 0.06, type: "sine", g: 0.08 }, { f: 940, t: 0.04, d: 0.07, type: "sine", g: 0.07 }],
};

export function playSfx(kind: SfxKind) {
  if (sfxMuted || typeof window === "undefined") return;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    sfxContext ??= new Ctor();
    const ctx = sfxContext;
    if (ctx.state === "suspended") void ctx.resume();
    SFX_NOTES[kind].forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + note.t;
      osc.type = note.type;
      osc.frequency.value = note.f;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(note.g, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + note.d + 0.05);
    });
  } catch { /* sound is optional */ }
}

export function ringBell() {
  try {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    [880, 1320, 1760].forEach((frequency, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.2 / (i + 1), ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.7);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.8);
    });
    window.setTimeout(() => void ctx.close(), 2200);
  } catch { /* sound is optional */ }
}

/** Called by the music switch: music off means a quiet site. */
export function setSfxMuted(value: boolean) {
  sfxMuted = value;
}
