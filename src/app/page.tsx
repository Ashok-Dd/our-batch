"use client";

import { createPortal } from "react-dom";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { students } from "@/data/students";
import type { Student } from "@/types/student";

type Experience = "intro" | "opening" | "people" | "hunt" | "puzzle" | "signature" | "goodbye";
type NavigationDestination = Experience | "sound";
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
const toonColors = ["#ffd23f", "#ff5d8f", "#3ddc97", "#4cc9f0", "#ff9f43"];
type IconName = "home" | "people" | "search" | "pen" | "music" | "sparkle" | "compass" | "close" | "shuffle" | "sort" | "left" | "right" | "list" | "bulb" | "heart" | "bolt" | "puzzle" | "star" | "stop" | "bell" | "clock" | "speaker" | "speakerOff";

const iconShapes: Record<IconName, React.ReactNode> = {
  home: <><path className="fill" d="M5.5 10.5V20h13v-9.5" /><path className="fill" d="M3 11.5 12 4l9 7.5" /><path d="M10 20v-5h4v5" /></>,
  people: <><circle className="fill" cx="9" cy="8" r="3.2" /><path className="fill" d="M3 19.5c0-3.3 2.6-5.7 6-5.7s6 2.400 6 5.700z" /><circle className="fill" cx="17.2" cy="9" r="2.5" /><path d="M16.2 14c2.800.1 4.800 1.900 4.800 4.600" /></>,
  search: <><circle className="fill" cx="10.5" cy="10.5" r="6" /><path d="m15.2 15.2 5.300 5.300" /><path d="M8 9.500a3 3 0 0 1 2.500-2" /></>,
  pen: <><path className="fill" d="m4 20 1-4.600L16.300 4.200a2.100 2.100 0 0 1 3 3L8 18.600z" /><path d="m14.400 6.100 3.500 3.500M5 15.400l3.600 3.600" /></>,
  music: <><path className="fill" d="M9 17.500V6l10-2v11.500" /><circle className="fill" cx="6.500" cy="17.500" r="2.600" /><circle className="fill" cx="16.500" cy="15.500" r="2.600" /></>,
  sparkle: <><path className="fill" d="m12 3 2.200 5.800L20 11l-5.800 2.200L12 19l-2.200-5.800L4 11l5.800-2.200z" /><path d="M19 3.500v3M17.500 5h3" /></>,
  compass: <><circle className="fill" cx="12" cy="12" r="9" /><path className="solid" d="m15.800 8.200-2 5.600-5.600 2 2-5.600z" /><circle className="fill" cx="12" cy="12" r="1.100" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" strokeWidth="3" />,
  shuffle: <path d="M3 7h3.500c4.500 0 6 10 10.500 10H21M3 17h3.500c1.700 0 3-.9 4-2.200M13.500 8.800C14.500 7.700 15.700 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3" strokeWidth="2.400" />,
  sort: <path d="M4 6h16M4 12h11M4 18h6" strokeWidth="2.800" />,
  list: <><path d="M9 6h11M9 12h11M9 18h11" strokeWidth="2.600" /><circle className="solid" cx="4.500" cy="6" r="1.300" /><circle className="solid" cx="4.500" cy="12" r="1.300" /><circle className="solid" cx="4.500" cy="18" r="1.300" /></>,
  bulb: <><path className="fill" d="M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z" /><path d="M9.500 18.500h5M10.500 21h3" /></>,
  heart: <path className="fill" d="M12 20.500C5 15.500 3 12 3 8.800 3 6.200 5 4.500 7.300 4.500c1.800 0 3.600 1 4.700 2.800 1.100-1.800 2.900-2.800 4.700-2.800C19 4.500 21 6.200 21 8.800c0 3.200-2 6.700-9 11.700z" />,
  bolt: <path className="fill" d="M13.500 2.500 5 13.500h6l-1 8 9-11.500h-6z" />,
  speaker: <><path className="fill" d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z" /><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" /></>,
  speakerOff: <><path className="fill" d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z" /><path d="m15.500 9.500 5 5M20.500 9.500l-5 5" /></>,
  stop: <rect className="solid" x="6" y="6" width="12" height="12" rx="2.500" />,
  bell: <><path className="fill" d="M6 17v-6a6 6 0 0 1 12 0v6l1.500 2h-15z" /><path d="M10 21.200a2 2 0 0 0 4 0" /></>,
  clock: <><circle className="fill" cx="12" cy="12" r="9" /><path d="M12 6.800V12l3.600 2.200" /></>,
  star: <path className="fill" d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z" />,
  puzzle: <path className="fill" d="M5 6h4.500a2 2 0 1 1 4 0H18v4.500a2 2 0 1 0 0 4V19H5z" />,
  left: <path d="m15 5-7 7 7 7" strokeWidth="3.200" />,
  right: <path d="m9 5 7 7-7 7" strokeWidth="3.200" />,
};

function Icon({ name }: { name: IconName }) {
  return <svg className="toon-icon" viewBox="0 0 24 24" aria-hidden="true">{iconShapes[name]}</svg>;
}

const destinations: { id: NavigationDestination; label: string; icon: IconName }[] = [
  { id: "opening", label: "Landing", icon: "home" },
  { id: "people", label: "Our People", icon: "people" },
  { id: "hunt", label: "Name Hunt", icon: "search" },
  { id: "puzzle", label: "Photo Puzzle", icon: "puzzle" },
  { id: "signature", label: "Signature Wall", icon: "pen" },
  { id: "goodbye", label: "Goodbye", icon: "heart" },
  { id: "sound", label: "Soundtrack", icon: "music" },
];

function StudentReveal({
  student,
  onClose,
  onPrevious,
  onNext,
  onPick,
}: {
  student: Student;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onPick?: (student: Student) => void;
}) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onPrevious?.();
      if (event.key === "ArrowRight") onNext?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onNext, onPrevious]);

  const number = students.findIndex((item) => item.id === student.id) + 1;
  const meta = seatMeta.get(student.id);
  const mates = meta ? classCols[meta.col].benches[meta.bench].filter((mate) => mate.id !== student.id) : [];
  const stop = (handler?: () => void) => (event: React.MouseEvent) => {
    event.stopPropagation();
    handler?.();
  };

  return createPortal(
    <div className="person-reveal" role="dialog" aria-modal="true" aria-label={`${student.name}'s profile`} onClick={onClose}>
      <div className="person-stars" aria-hidden="true" />
      {onPrevious && <button className="person-step previous" onClick={stop(onPrevious)} aria-label="Previous person">‹</button>}
      <article className="person-card" style={{ "--c": toonColors[number % toonColors.length] } as React.CSSProperties} onClick={(event) => event.stopPropagation()}>
        <button className="person-close" onClick={onClose} aria-label="Close profile">×</button>
        <div className="person-body" key={student.id}>
          <span className="person-overline">ONE OF OUR OWN<i>·</i>NO. {String(number).padStart(2, "0")} / {students.length}</span>
          <div className="person-portrait">
            <span className="person-halo" />
            <span className="person-orbit" />
            <span className="person-arch"><img src={student.image} alt={student.name} /></span>
          </div>
          <h2>{student.name}</h2>
          <span className="person-rule" aria-hidden="true"><i />✧<i /></span>
          <div className="person-roll">
            <span>REGISTRATION NUMBER</span>
            <strong>{student.rollNumber}</strong>
          </div>
          <span className="person-class">B.TECH <i>·</i> CSE — A <i>·</i> 2023—2027</span>
          {meta && (
            <div className="person-bench">
              <span className="person-seat">{classCols[meta.col].title} · Bench {meta.bench + 1}</span>
              {mates.length > 0 && <small>sits with</small>}
              {mates.map((mate) => (
                <button key={mate.id} type="button" onClick={stop(() => { playSfx("pop"); onPick?.(mate); })} aria-label={`Open ${mate.name}`}>
                  <img src={mate.image} alt="" draggable={false} /><b>{deskName(mate)}</b>
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="person-departure">THE YEARS MOVE ON. THE STORIES STAY.</span>
      </article>
      {onNext && <button className="person-step next" onClick={stop(onNext)} aria-label="Next person">›</button>}
    </div>,
    document.body,
  );
}

function ClassCoin() {
  return (
    <div className="rangoli-center">
      <span className="coin-pulse" aria-hidden="true" />
      <div className="coin-body">
        <svg className="coin-text" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="coin-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
          <text><textPath href="#coin-circle" textLength="484" lengthAdjust="spacing">SRKR ENGINEERING COLLEGE ✦ BATCH 2023 — 2027 ✦</textPath></text>
        </svg>
        <span className="coin-face"><strong>CSE</strong><em>— A —</em></span>
        <span className="coin-sheen" />
      </div>
    </div>
  );
}

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const skyDecor = (() => {
  const random = seededRandom(5);
  const glyphs = ["✦", "★", "✿", "♥", "✧"];
  return {
    clouds: Array.from({ length: 5 }, (_, i) => ({ top: 6 + i * 19 + random() * 6, scale: 0.7 + random() * 0.7, duration: 90 + random() * 70, delay: -random() * 120 })),
    sparks: Array.from({ length: 18 }, (_, i) => ({ glyph: glyphs[i % glyphs.length], left: random() * 100, top: random() * 100, size: 0.7 + random() * 1.1, delay: -random() * 6, color: toonColors[i % toonColors.length] })),
  };
})();

const confettiPieces = (() => {
  const random = seededRandom(31);
  return Array.from({ length: 56 }, (_, i) => ({
    x: (random() - 0.5) * 92,
    y: -(8 + random() * 44),
    spin: (random() - 0.5) * 1080,
    delay: random() * 0.18,
    color: toonColors[i % toonColors.length],
    w: 7 + Math.floor(random() * 8),
    h: 7 + Math.floor(random() * 10),
    round: random() < 0.3,
  }));
})();

function YearTicker({ active }: { active: boolean }) {
  const [year, setYear] = useState(2023);
  useEffect(() => {
    if (!active) return;
    setYear(2023);
    let interval = 0;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setYear((value) => {
          if (value >= 2027) { window.clearInterval(interval); return value; }
          return value + 1;
        });
      }, 420);
    }, 2300);
    return () => { window.clearTimeout(start); window.clearInterval(interval); };
  }, [active]);
  return <span key={year} className={`year-ticker ${year > 2023 ? "year-pop" : ""} ${year === 2027 ? "year-final" : ""}`}>{year}</span>;
}

/* ------------------------------------------------------------------ */
/* The classroom: a draggable canvas with four columns of benches     */
/* ------------------------------------------------------------------ */
const BENCH_W = 340;
const BENCH_H = 164;
const BENCH_GAP = 62;
const BENCH_PITCH = BENCH_H + BENCH_GAP;
const COLS_TOP = 330;
const COL_LEFTS = [150, 590, 1030, 1470];
const WORLD_W = 1960;
const WORLD_H = COLS_TOP + 6 * BENCH_PITCH + 90;

const byRoll = (a: Student, b: Student) => a.rollNumber.localeCompare(b.rollNumber);
const girlsList = students.filter((student) => student.gender === "girl").sort(byRoll);
const boysList = students.filter((student) => student.gender === "boy").sort(byRoll);
const chunkThree = (list: Student[]) => {
  const out: Student[][] = [];
  for (let i = 0; i < list.length; i += 3) out.push(list.slice(i, i + 3));
  return out;
};
const classCols = [
  { key: "g1", title: "Beauties", sub: "Column 1", tone: "#ff5d8f", benches: chunkThree(girlsList.slice(0, 15)) },
  { key: "g2", title: "Beauties", sub: "Column 2", tone: "#ff5d8f", benches: chunkThree(girlsList.slice(15)) },
  { key: "b1", title: "Heroes", sub: "Column 3", tone: "#4cc9f0", benches: chunkThree(boysList.slice(0, 18)) },
  { key: "b2", title: "Heroes", sub: "Column 4", tone: "#4cc9f0", benches: chunkThree(boysList.slice(18)) },
];
const seatOrder: Student[] = classCols.flatMap((col) => col.benches.flat());
// Desk tags use the short main name from the signature list (it covers classmates whose profile still reads "Student 05xx").
const deskName = (student: Student) => {
  const full = signatureNames[Number(student.rollNumber.slice(-4)) - 501];
  const label = full ? mainNameOverrides[full] ?? full.split(" ")[0] : student.name.trim().split(/\s+/)[0];
  return label.charAt(0).toUpperCase() + label.slice(1);
};
const ringColors = ["#ffd23f", "#ff5d8f", "#3ddc97", "#4cc9f0", "#ff9f43", "#b388ff"];

type RollPhase = "off" | "clock" | "bell" | "enter" | "greet" | "calling" | "finish" | "leave";
type RollState = { phase: RollPhase; minute: number; index: number; step: "ask" | "reply" };
const ROLL_OFF: RollState = { phase: "off", minute: 56, index: 0, step: "ask" };
const seatMeta = new Map<string, { col: number; bench: number; seat: number }>();
classCols.forEach((col, colIndex) => col.benches.forEach((bench, benchIndex) => bench.forEach((student, seatIndex) => seatMeta.set(student.id, { col: colIndex, bench: benchIndex, seat: seatIndex }))));

// Sir calls roll numbers 1 to 73 in order; the few classmates without a photo yet answer from the HUD instead of a seat.
const studentByRoll = new Map(students.map((student) => [student.rollNumber, student]));
const rollList = Array.from({ length: 73 }, (_, i) => {
  const rollNumber = `23B91A05${String(i + 1).padStart(2, "0")}`;
  return { rollNumber, student: studentByRoll.get(rollNumber) };
});

type VoiceKind = "sir" | "girl" | "boy";
const VOICE_PROFILE: Record<VoiceKind, { pitch: number; rate: number }> = {
  sir: { pitch: 0.65, rate: 1.5 },
  girl: { pitch: 1.5, rate: 1.8 },
  boy: { pitch: 1.05, rate: 1.8 },
};

function pickVoice(kind: VoiceKind): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const english = voices.filter((voice) => /^en/i.test(voice.lang));
  const pool = english.length ? english : voices;
  const indian = pool.filter((voice) => /en[-_]IN/i.test(voice.lang));
  const ordered = [...indian, ...pool.filter((voice) => !indian.includes(voice))];
  const female = /female|woman|zira|heera|neerja|aria|jenny|samantha|susan|hazel|catherine|veena|priya|karen|moira|tessa|fiona/i;
  const male = /(^|[^a-z])male|david|mark|ravi|prabhat|guy|george|james|daniel|alex|fred|rishi|aaron|arthur|oliver/i;
  if (kind === "girl") return ordered.find((voice) => female.test(voice.name)) ?? ordered[0];
  const males = ordered.filter((voice) => male.test(voice.name) && !female.test(voice.name));
  const fallback = ordered.find((voice) => !female.test(voice.name)) ?? ordered[0];
  return kind === "sir" ? males[0] ?? fallback : males[1] ?? males[0] ?? fallback;
}

// Speaks with the browser's own voices (no audio files). Always resolves, even when speech is blocked
// or switched off. With `waitForSpeech` it resolves when the line ends (but not before `ms`); without it,
// it resolves after exactly `ms` and speaks faster, so the roll call keeps a fixed, predictable pace.
function speak(text: string, kind: VoiceKind, enabled: boolean, ms: number, waitForSpeech: boolean, boost = 1): Promise<void> {
  return new Promise((resolve) => {
    const started = performance.now();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.setTimeout(resolve, Math.max(0, ms - (performance.now() - started)));
    };
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!waitForSpeech) finish();
    if (!enabled || !synth) { finish(); return; }
    try {
      if (!waitForSpeech) synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(kind);
      if (voice) { utterance.voice = voice; utterance.lang = voice.lang; } else utterance.lang = "en-IN";
      utterance.pitch = VOICE_PROFILE[kind].pitch;
      utterance.rate = Math.min(2, VOICE_PROFILE[kind].rate * (waitForSpeech ? 1 : 1.5) * boost);
      utterance.onend = finish;
      utterance.onerror = finish;
      window.setTimeout(finish, 4500);
      synth.speak(utterance);
    } catch { finish(); }
  });
}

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
function playSfx(kind: SfxKind) {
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

function ringBell() {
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

function SirAvatar() {
  return (
    <svg className="sir-avatar" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M12 100c2-20 18-30 38-30s36 10 38 30z" fill="#3a6ff0" stroke="#1b1035" strokeWidth="4" strokeLinejoin="round" />
      <path d="M38 70l12 14 12-14" fill="#fff6e3" stroke="#1b1035" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M46 78h8l3 22H43z" fill="#ff5d8f" stroke="#1b1035" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="50" cy="44" rx="26" ry="28" fill="#f2c9a0" stroke="#1b1035" strokeWidth="4" />
      <path d="M24 38c-2-20 12-28 26-28s28 8 26 28c-4-9-12-13-26-13S28 29 24 38z" fill="#9aa3b2" stroke="#1b1035" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="40" cy="46" r="8" fill="#fff" stroke="#1b1035" strokeWidth="3.5" /><circle cx="60" cy="46" r="8" fill="#fff" stroke="#1b1035" strokeWidth="3.5" />
      <path d="M48 46h4" stroke="#1b1035" strokeWidth="3.5" /><circle cx="41" cy="47" r="2.600" fill="#1b1035" /><circle cx="59" cy="47" r="2.600" fill="#1b1035" />
      <path d="M36 58c4-3 9-3 14 0 5-3 10-3 14 0-3 6-10 6-14 3-4 3-11 3-14-3z" fill="#4a4a55" stroke="#1b1035" strokeWidth="2.500" strokeLinejoin="round" />
      <path d="M43 67c4 3 10 3 14 0" fill="none" stroke="#1b1035" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Classroom({ onOpen, paused, onRollAudio }: { onOpen: (student: Student) => void; paused: boolean; onRollAudio: (active: boolean) => void }) {
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const cam = useRef({ x: 0, y: 0, vx: 0, vy: 0, scale: 1, vw: 0, vh: 0, ready: false });
  const gesture = useRef<{ id: number; sx: number; sy: number; cx: number; cy: number; lx: number; ly: number; lt: number; moved: boolean } | null>(null);
  const frame = useRef(0);
  const suppress = useRef(false);
  const pausedRef = useRef(paused);
  const [hint, setHint] = useState(true);
  const [roll, setRoll] = useState<RollState>(ROLL_OFF);
  const [present, setPresent] = useState<Set<string>>(() => new Set());
  const followOn = useRef(true);
  const followTarget = useRef<{ x: number; y: number } | null>(null);
  const followFrame = useRef(0);
  const followTick = useRef<() => void>(() => {});
  const clearTicksTimer = useRef(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [fast, setFast] = useState(false);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => {
    const timer = window.setTimeout(() => setHint(false), 12000);
    return () => window.clearTimeout(timer);
  }, []);

  const apply = useCallback(() => {
    const c = cam.current;
    const w = WORLD_W * c.scale;
    const h = WORLD_H * c.scale;
    const fit = (value: number, size: number, view: number, stop: () => void) => {
      if (size <= view) { stop(); return (view - size) / 2; }
      const clamped = Math.min(0, Math.max(view - size, value));
      if (clamped !== value) stop();
      return clamped;
    };
    c.x = fit(c.x, w, c.vw, () => { c.vx = 0; });
    c.y = fit(c.y, h, c.vh, () => { c.vy = 0; });
    if (worldRef.current) worldRef.current.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.scale})`;
  }, []);

  useEffect(() => {
    followTick.current = () => {
      const target = followTarget.current;
      const c = cam.current;
      if (!followOn.current || !target) { followFrame.current = 0; return; }
      c.x += (target.x - c.x) * 0.1;
      c.y += (target.y - c.y) * 0.1;
      apply();
      followFrame.current = Math.abs(target.x - c.x) + Math.abs(target.y - c.y) > 0.6 ? window.requestAnimationFrame(followTick.current) : 0;
    };
  }, [apply]);

  const followTo = useCallback((student: Student) => {
    const meta = seatMeta.get(student.id);
    if (!meta || !followOn.current) return;
    const c = cam.current;
    const cy = COLS_TOP + meta.bench * BENCH_PITCH + 60;
    // Roll numbers alternate between the girls' and boys' columns, so the camera only travels down the room.
    followTarget.current = { x: c.x, y: c.vh * 0.4 - cy * c.scale };
    if (!followFrame.current) followFrame.current = window.requestAnimationFrame(followTick.current);
  }, []);

  const startRoll = useCallback((withClock: boolean) => {
    window.clearTimeout(clearTicksTimer.current);
    followOn.current = true;
    setPresent(new Set());
    setHint(false);
    setRoll(withClock ? { ...ROLL_OFF, phase: "clock" } : { ...ROLL_OFF, phase: "enter" });
  }, []);
  const stopRoll = useCallback(() => {
    window.cancelAnimationFrame(followFrame.current);
    followFrame.current = 0;
    window.sessionStorage.setItem("cse-rollcall", "done");
    window.speechSynthesis?.cancel();
    setRoll(ROLL_OFF);
    setPresent(new Set());
  }, []);

  // The roll call starts by itself once per visit (a Stop button is always on screen).
  useEffect(() => {
    if (window.sessionStorage.getItem("cse-rollcall") === "done") return;
    const timer = window.setTimeout(() => startRoll(true), 3600);
    return () => window.clearTimeout(timer);
  }, [startRoll]);

  useEffect(() => {
    const saved = window.localStorage.getItem("cse-voice");
    if (saved === "off") setVoiceOn(false);
    window.speechSynthesis?.getVoices();
  }, []);
  const toggleVoice = () => {
    setVoiceOn((value) => {
      window.localStorage.setItem("cse-voice", value ? "off" : "on");
      if (value) window.speechSynthesis?.cancel();
      return !value;
    });
  };

  useEffect(() => {
    if (roll.phase === "bell") ringBell();
  }, [roll.phase]);

  // Attendance silences the song; it comes back when the roll call ends, is stopped, or the visitor leaves the page.
  const rollActive = roll.phase !== "off";
  useEffect(() => {
    if (!rollActive) return;
    onRollAudio(true);
    return () => onRollAudio(false);
  }, [rollActive, onRollAudio]);

  // The roll call is a small state machine; each step waits for its spoken line, then moves on
  // (and everything waits while a profile is open).
  useEffect(() => {
    if (paused || roll.phase === "off") return;
    let cancelled = false;
    let timer = 0;
    const pace = fast ? 0.5 : 1;
    const after = (ms: number, action: () => void) => { timer = window.setTimeout(() => { if (!cancelled) action(); }, ms * pace); };
    const say = (text: string, kind: VoiceKind, ms: number, action: () => void, waitForSpeech = true) => {
      void speak(text, kind, voiceOn, ms * pace, waitForSpeech, fast ? 1.3 : 1).then(() => { if (!cancelled) action(); });
    };
    const total = rollList.length;

    if (roll.phase === "clock") {
      after(430, () => setRoll((r) => (r.minute >= 59 ? { ...r, phase: "bell" } : { ...r, minute: r.minute + 1 })));
    } else if (roll.phase === "bell") {
      after(850, () => setRoll((r) => ({ ...r, phase: "enter" })));
    } else if (roll.phase === "enter") {
      after(550, () => { followTo(seatOrder[0]); setRoll((r) => ({ ...r, phase: "greet" })); });
    } else if (roll.phase === "greet") {
      say("Good morning, class! Attendance time.", "sir", 1300, () => setRoll((r) => ({ ...r, phase: "calling", index: 0, step: "ask" })), true);
    } else if (roll.phase === "calling") {
      const entry = rollList[roll.index];
      if (roll.step === "ask") {
        if (entry.student) followTo(entry.student);
        say(String(roll.index + 1), "sir", 300, () => {
          if (entry.student) {
            const id = entry.student.id;
            setPresent((set) => new Set(set).add(id));
          }
          setRoll((r) => ({ ...r, step: "reply" }));
        });
      } else {
        const advance = () => after(50, () => setRoll((r) => (r.index + 1 < total ? { ...r, index: r.index + 1, step: "ask" } : { ...r, phase: "finish" })));
        if (entry.student) say("Present sir!", entry.student.gender === "girl" ? "girl" : "boy", 400, advance);
        else say("Absent.", "sir", 400, advance);
      }
    } else if (roll.phase === "finish") {
      say("Full attendance today! Now go explore.", "sir", 2600, () => setRoll((r) => ({ ...r, phase: "leave" })), true);
    } else if (roll.phase === "leave") {
      after(700, () => {
        window.sessionStorage.setItem("cse-rollcall", "done");
        setRoll(ROLL_OFF);
        clearTicksTimer.current = window.setTimeout(() => setPresent(new Set()), 6000);
      });
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.speechSynthesis?.cancel();
    };
  }, [roll, paused, followTo, voiceOn, fast]);

  useEffect(() => () => {
    window.cancelAnimationFrame(followFrame.current);
    window.clearTimeout(clearTicksTimer.current);
  }, []);

  const glide = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    const tick = () => {
      const c = cam.current;
      c.x += c.vx;
      c.y += c.vy;
      c.vx *= 0.93;
      c.vy *= 0.93;
      apply();
      frame.current = Math.hypot(c.vx, c.vy) > 0.15 ? window.requestAnimationFrame(tick) : 0;
    };
    frame.current = window.requestAnimationFrame(tick);
  }, [apply]);

  useEffect(() => {
    const layout = () => {
      const view = viewRef.current;
      if (!view) return;
      const c = cam.current;
      c.vw = view.clientWidth;
      c.vh = view.clientHeight;
      c.scale = clamp(c.vw / 1960, 0.72, 1.25);
      if (!c.ready) {
        c.ready = true;
        c.x = (c.vw - WORLD_W * c.scale) / 2;
        c.y = 0;
      }
      apply();
    };
    layout();
    window.addEventListener("resize", layout);
    return () => {
      window.removeEventListener("resize", layout);
      window.cancelAnimationFrame(frame.current);
    };
  }, [apply]);

  // Trackpad / mouse-wheel scrolling pans the canvas (no page scrollbar ever appears).
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const onWheel = (event: WheelEvent) => {
      if (pausedRef.current) return;
      event.preventDefault();
      const c = cam.current;
      c.x -= event.shiftKey ? event.deltaY : event.deltaX;
      c.y -= event.shiftKey ? 0 : event.deltaY;
      c.vx = 0;
      c.vy = 0;
      followOn.current = false;
      apply();
      setHint(false);
    };
    view.addEventListener("wheel", onWheel, { passive: false });
    return () => view.removeEventListener("wheel", onWheel);
  }, [apply]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (pausedRef.current || event.target instanceof HTMLInputElement) return;
      const c = cam.current;
      const kick = 22;
      if (event.key === "ArrowLeft") c.vx += kick;
      else if (event.key === "ArrowRight") c.vx -= kick;
      else if (event.key === "ArrowUp") c.vy += kick;
      else if (event.key === "ArrowDown") c.vy -= kick;
      else return;
      followOn.current = false;
      setHint(false);
      glide();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [glide]);

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    window.cancelAnimationFrame(frame.current);
    const c = cam.current;
    c.vx = 0;
    c.vy = 0;
    gesture.current = { id: event.pointerId, sx: event.clientX, sy: event.clientY, cx: c.x, cy: c.y, lx: event.clientX, ly: event.clientY, lt: performance.now(), moved: false };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    const dx = event.clientX - g.sx;
    const dy = event.clientY - g.sy;
    if (!g.moved) {
      if (Math.hypot(dx, dy) < 7) return;
      g.moved = true;
      followOn.current = false;
      viewRef.current?.setPointerCapture(event.pointerId);
      setHint(false);
    }
    const c = cam.current;
    c.x = g.cx + dx;
    c.y = g.cy + dy;
    const now = performance.now();
    const dt = Math.max(1, now - g.lt);
    c.vx = c.vx * 0.5 + ((event.clientX - g.lx) / dt) * 16 * 0.5;
    c.vy = c.vy * 0.5 + ((event.clientY - g.ly) / dt) * 16 * 0.5;
    g.lx = event.clientX;
    g.ly = event.clientY;
    g.lt = now;
    apply();
  };
  const endPointer = (event: React.PointerEvent) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    if (viewRef.current?.hasPointerCapture(event.pointerId)) viewRef.current.releasePointerCapture(event.pointerId);
    if (g.moved) {
      suppress.current = true;
      window.setTimeout(() => { suppress.current = false; }, 0);
      glide();
    }
  };

  return (
    <div className="classroom" role="region" aria-label="Our classroom: four columns of benches, three students on each">
      <div
        ref={viewRef}
        className="class-view"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        <div ref={worldRef} className="class-world" style={{ width: WORLD_W, height: WORLD_H }}>
          <div className="class-title" style={{ left: WORLD_W / 2 }}>
            <strong>CSE — A</strong>
            <span>SRKR Engineering College · Batch 2023 — 2027</span>
          </div>
          {[
            { key: "girls", title: "Beauties", tone: "#ff5d8f", from: 0, to: 1 },
            { key: "boys", title: "Heroes", tone: "#4cc9f0", from: 2, to: 3 },
          ].map((sign) => (
            <div key={sign.key} className="col-sign" style={{ "--tone": sign.tone, left: (COL_LEFTS[sign.from] + COL_LEFTS[sign.to] + BENCH_W) / 2, top: COLS_TOP - 138 } as React.CSSProperties}>
              <strong>{sign.title}</strong>
            </div>
          ))}
          {classCols.map((col, colIndex) => (
            <div key={col.key} className="class-col" style={{ left: COL_LEFTS[colIndex], top: COLS_TOP, width: BENCH_W }}>
              {col.benches.map((bench, benchIndex) => (
                <div
                  key={benchIndex}
                  className="bench"
                  style={{ top: benchIndex * BENCH_PITCH, width: BENCH_W, height: BENCH_H, "--n": colIndex * 2 + benchIndex } as React.CSSProperties}
                >
                  <div className="bench-desk" aria-hidden="true">
                    <span className="desk-tags">
                      {[0, 1, 2].map((seat) => <b key={seat}>{bench[seat] ? deskName(bench[seat]) : ""}</b>)}
                    </span>
                  </div>
                  <div className="bench-legs" aria-hidden="true"><i /><i /></div>
                  <div className="bench-seats">
                    {[0, 1, 2].map((seat) => {
                      const student = bench[seat];
                      if (!student) return <span key={seat} className="seat empty" aria-hidden="true"><i className="backpack" /></span>;
                      const global = seatOrder.indexOf(student);
                      return (
                        <button
                          key={student.id}
                          type="button"
                          className={`seat ${roll.phase === "calling" && rollList[roll.index]?.student?.id === student.id ? (roll.step === "reply" ? "replying" : "asked") : ""} ${present.has(student.id) ? "present" : ""}`}
                          style={{ "--ring": ringColors[global % ringColors.length], "--bob": `${3 + (global % 5) * 0.6}s`, "--bob-delay": `${-(global % 7) * 0.5}s` } as React.CSSProperties}
                          onClick={() => { if (!suppress.current) { playSfx("pop"); onOpen(student); } }}
                          aria-label={`${student.name}, ${col.sub}. Open profile`}
                        >
                          <span className="seat-head"><img src={student.image} alt="" draggable={false} /></span>
                          {roll.phase === "calling" && roll.step === "reply" && rollList[roll.index]?.student?.id === student.id && <span className="present-bubble">Present sir!</span>}
                          {present.has(student.id) && <span className="present-tick" aria-hidden="true">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {roll.phase !== "off" && roll.phase !== "calling" && roll.phase !== "finish" && roll.phase !== "leave" && (
        <div className={`roll-clock ${roll.phase === "bell" ? "ringing" : ""}`} aria-live="polite">
          <Icon name="clock" /><strong>{roll.phase === "clock" ? `8:${String(roll.minute).padStart(2, "0")}` : "9:00"} AM</strong>
          {roll.phase === "bell" && <em>Ring ring!</em>}
        </div>
      )}
      {(roll.phase === "enter" || roll.phase === "greet" || roll.phase === "calling" || roll.phase === "finish" || roll.phase === "leave") && (
        <div className={`roll-hud ${roll.phase === "leave" ? "leaving" : ""}`} role="status" aria-live="polite">
          <span className="sir-badge"><SirAvatar /></span>
          <span className="sir-bubble">
            {roll.phase === "enter" && "…"}
            {roll.phase === "greet" && "Good morning, class! Attendance time."}
            {roll.phase === "calling" && (
              <>
                <small>Roll number</small>
                <strong>{rollList[roll.index].rollNumber}</strong>
                {roll.step === "reply" && !rollList[roll.index].student && <span className="roll-absent">Absent</span>}
                <i>{roll.index + 1} / {rollList.length}</i>
              </>
            )}
            {roll.phase === "finish" && "Full attendance today! Now go explore."}
            {roll.phase === "leave" && "See you all in class!"}
          </span>
          <button type="button" className="roll-fast" onClick={() => setFast((value) => !value)} aria-pressed={fast} aria-label="Double the roll call speed">{fast ? "2×" : "1×"}</button>
          <button type="button" className="roll-voice" onClick={toggleVoice} aria-pressed={voiceOn} aria-label={voiceOn ? "Turn voices off" : "Turn voices on"}><Icon name={voiceOn ? "speaker" : "speakerOff"} /></button>
          <button type="button" className="roll-stop" onClick={stopRoll} aria-label="Stop roll call"><Icon name="stop" />Stop</button>
        </div>
      )}
      {roll.phase === "off" && !paused && (
        <button type="button" className="deck-btn hint roll-replay" onClick={() => startRoll(false)}><Icon name="bell" />Roll call</button>
      )}
      {roll.phase === "finish" && (
        <div className="confetti" aria-hidden="true">
          {confettiPieces.map((piece, i) => (
            <span key={i} style={{ "--cx": `${piece.x}vw`, "--cy": `${piece.y}vh`, "--cr": `${piece.spin}deg`, "--cd": `${piece.delay}s`, background: piece.color, width: piece.w, height: piece.h, borderRadius: piece.round ? "50%" : "2px" } as React.CSSProperties} />
          ))}
        </div>
      )}
      {hint && roll.phase === "off" && <div className="class-hint" aria-hidden="true"><span className="hand">☝</span> Drag, scroll or use the arrow keys to look around · tap a student</div>}
    </div>
  );
}

function Landing({ intro, onIntroDone, onRollAudio }: { intro: boolean; onIntroDone: () => void; onRollAudio: (active: boolean) => void }) {
  const [selected, setSelected] = useState<Student | null>(null);
  const [swell, setSwell] = useState(false);
  const [layers, setLayers] = useState(true);

  // Warm the cache with every portrait so the benches never show empty heads.
  useEffect(() => {
    students.forEach((student) => {
      const image = new Image();
      image.src = student.image;
      void image.decode?.().catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (!intro) return;
    // a visitor who has already watched the intro in this session goes straight to the classroom
    if (window.sessionStorage.getItem("cse-intro") === "seen") { onIntroDone(); return; }
    setSwell(false);
    const swellTimer = window.setTimeout(() => setSwell(true), 5300);
    const doneTimer = window.setTimeout(() => { window.sessionStorage.setItem("cse-intro", "seen"); onIntroDone(); }, 6700);
    return () => {
      window.clearTimeout(swellTimer);
      window.clearTimeout(doneTimer);
    };
  }, [intro, onIntroDone]);

  const skipIntro = () => { window.sessionStorage.setItem("cse-intro", "seen"); setSwell(true); onIntroDone(); };

  // The sky and coin stay mounted just long enough to cross-fade into the classroom.
  useEffect(() => {
    if (intro) { setLayers(true); return; }
    const timer = window.setTimeout(() => setLayers(false), 1500);
    return () => window.clearTimeout(timer);
  }, [intro]);

  const step = (direction: 1 | -1) =>
    setSelected((current) => {
      if (!current) return null;
      const index = seatOrder.findIndex((item) => item.id === current.id);
      return seatOrder[(index + direction + seatOrder.length) % seatOrder.length];
    });

  return (
    <main className={`float-home ${intro ? (swell ? "is-swelling" : "") : `is-landed ${swell ? "is-settling" : ""}`}`} aria-label="SRKR CSE A, batch 2023 to 2027 — our classroom">
      {layers && (
        <>
        <div className="intro-stars" />
        <div className="toon-sky" aria-hidden="true">
          {skyDecor.clouds.map((cloud, i) => (
            <span key={`c${i}`} className="toon-cloud" style={{ top: `${cloud.top}%`, scale: cloud.scale, animationDuration: `${cloud.duration}s`, animationDelay: `${cloud.delay}s` }} />
          ))}
          <svg className="toon-hills" viewBox="0 0 1440 300" preserveAspectRatio="none">
            <path className="hill-back" d="M0 150 C180 70 330 70 520 130 S860 190 1040 110 S1330 60 1440 120 V300 H0Z" />
            <path className="hill-mid" d="M0 200 C200 130 360 140 560 190 S900 240 1100 170 S1360 150 1440 190 V300 H0Z" />
            <path className="hill-front" d="M0 250 C240 200 420 210 640 245 S1020 275 1220 230 S1380 215 1440 235 V300 H0Z" />
          </svg>
          {skyDecor.sparks.map((spark, i) => (
            <span key={`s${i}`} className="toon-spark" style={{ left: `${spark.left}%`, top: `${spark.top}%`, fontSize: `${spark.size}rem`, color: spark.color, animationDelay: `${spark.delay}s` }}>{spark.glyph}</span>
          ))}
        </div>
        <div className="intro-sun" />

        <div className="intro-lockup intro-top intro-part" aria-hidden={!intro}>
          <span className="intro-kicker">SRKR ENGINEERING COLLEGE · B.TECH</span>
          <h1 aria-label="SRKR" className="pop-title">
            {"SRKR".split("").map((letter, i) => (
              <span key={i} className="pop-letter" style={{ "--i": i, "--lc": ["#fff6e3", "#ffd23f", "#fff6e3", "#ffd23f"][i] } as React.CSSProperties}>{letter}</span>
            ))}
          </h1>
        </div>
        <ClassCoin />
        <svg className="intro-cap intro-part" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M18 32v10c0 4 6.5 7 14 7s14-3 14-7V32L32 38z" fill="#ff5d8f" stroke="#1b1035" strokeWidth="3" strokeLinejoin="round" />
          <path d="M32 14 6 26l26 12 26-12z" fill="#fff6e3" stroke="#1b1035" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M52 29v14" stroke="#1b1035" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="52" cy="46" r="3.5" fill="#4cc9f0" stroke="#1b1035" strokeWidth="2.5" />
        </svg>
        <div className="intro-lockup intro-bottom intro-part" aria-hidden={!intro}>
          <div className="intro-years" aria-label="2023 to 2027 batch">
            <span className="year-fixed">2023</span>
            <i>→</i>
            <YearTicker active={intro} />
            <small className="intro-batch-label">BATCH</small>
          </div>
          <span className="intro-caption">the best chapter of our lives</span>
        </div>
        <span className="intro-footnote intro-part">THE LAST BELL IS ONLY THE BEGINNING</span>
        <span className="float-caption" aria-hidden="true">2023 — 2027</span>
        {swell && (
          <div className="confetti" aria-hidden="true">
            {confettiPieces.map((piece, i) => (
              <span key={i} style={{ "--cx": `${piece.x}vw`, "--cy": `${piece.y}vh`, "--cr": `${piece.spin}deg`, "--cd": `${piece.delay}s`, background: piece.color, width: piece.w, height: piece.h, borderRadius: piece.round ? "50%" : "2px" } as React.CSSProperties} />
            ))}
          </div>
        )}
        </>
      )}
      {intro && <button type="button" className="intro-skip" onClick={skipIntro}>Skip intro</button>}
      {!intro && <Classroom onOpen={setSelected} paused={selected !== null} onRollAudio={onRollAudio} />}
      {selected && <StudentReveal student={selected} onClose={() => setSelected(null)} onPrevious={() => step(-1)} onNext={() => step(1)} onPick={setSelected} />}
    </main>
  );
}

const studentById = new Map(students.map((student) => [student.id, student]));
const suits = [
  { glyph: "♠", color: "#1b1035" },
  { glyph: "♥", color: "#e83a78" },
  { glyph: "♣", color: "#1b1035" },
  { glyph: "♦", color: "#e83a78" },
];
type DeckPhase = "stack" | "split" | "merge" | "fan";
type DeckGroup = "all" | "girl" | "boy";
const deckGroups: { id: DeckGroup; label: string; icon: IconName; count: number }[] = [
  { id: "all", label: "Everyone", icon: "people", count: students.length },
  { id: "girl", label: "Beauties", icon: "heart", count: students.filter((student) => student.gender === "girl").length },
  { id: "boy", label: "Heroes", icon: "bolt", count: students.filter((student) => student.gender === "boy").length },
];
const VISIBLE_SPREAD = 6;

function People() {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<string[]>(() => students.map((student) => student.id));
  const [phase, setPhase] = useState<DeckPhase>("stack");
  const [active, setActive] = useState(0);
  const [group, setGroup] = useState<DeckGroup>("all");
  const [autoplay, setAutoplay] = useState(false);
  const [sortMode, setSortMode] = useState<"roll" | "name">("roll");
  const searchRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const pointer = useRef<{ x: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const lastWheel = useRef(0);

  const deck = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return order
      .map((id) => studentById.get(id)!)
      .filter((student) => group === "all" || student.gender === group)
      .filter((student) => !needle || `${student.name} ${student.rollNumber}`.toLowerCase().includes(needle));
  }, [order, query, group]);
  const positions = useMemo(() => new Map(deck.map((student, index) => [student.id, index])), [deck]);
  const count = deck.length;
  const current = count ? Math.min(active, count - 1) : 0;
  const busy = phase !== "fan";

  const later = (delay: number, action: () => void) => {
    timers.current.push(window.setTimeout(action, delay));
  };
  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  // Deal only once every portrait is fetched and decoded, so the reveal never waits on the network or decoder mid-animation.
  useEffect(() => {
    const started = performance.now();
    const decoded = Promise.all(students.map((student) => {
      const image = new Image();
      image.src = student.image;
      return image.decode ? image.decode().catch(() => {}) : Promise.resolve();
    }));
    const giveUp = new Promise<void>((resolve) => { later(2500, resolve); });
    void Promise.race([decoded, giveUp]).then(() => {
      later(Math.max(0, 900 - (performance.now() - started)), () => setPhase("fan"));
    });
    return clearTimers;
  }, []);

  // Only promote cards to their own GPU layers while they are actually moving.
  const [settling, setSettling] = useState(true);
  useEffect(() => {
    if (phase !== "fan") { setSettling(true); return; }
    const timer = window.setTimeout(() => setSettling(false), 1700);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const runShuffle = (nextOrder: (ids: string[]) => string[]) => {
    if (busy) return;
    clearTimers();
    setPhase("stack");
    later(700, () => setPhase("split"));
    later(1250, () => setPhase("merge"));
    later(1750, () => setPhase("split"));
    later(2300, () => {
      setOrder(nextOrder);
      setActive(0);
      setPhase("merge");
    });
    later(2950, () => setPhase("fan"));
  };
  const shuffle = () => runShuffle((ids) => {
    const copy = [...ids];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  });
  // Sort flips between roll-number order and A–Z.
  const sortDeck = () => {
    const next = sortMode === "roll" ? "name" : "roll";
    setSortMode(next);
    setAutoplay(false);
    playSfx("flip");
    runShuffle(() => (next === "roll" ? [...students].sort(byRoll) : [...students].sort((a, b) => deskName(a).localeCompare(deskName(b)) || byRoll(a, b))).map((student) => student.id));
  };

  const go = useCallback((delta: number, fromUser = true) => {
    if (busy || !count) return;
    if (fromUser) setAutoplay(false);
    playSfx("tick");
    setActive((value) => (Math.min(value, count - 1) + delta + count) % count);
  }, [busy, count]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement)) { event.preventDefault(); searchRef.current?.focus(); return; }
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
      if (event.key === "Home" && !busy && count) { setAutoplay(false); setActive(0); }
      if (event.key === "End" && !busy && count) { setAutoplay(false); setActive(count - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, busy, count]);

  // slideshow: the deck turns itself every couple of seconds until the visitor touches it
  useEffect(() => {
    if (!autoplay || busy) return;
    const timer = window.setInterval(() => go(1, false), 2300);
    return () => window.clearInterval(timer);
  }, [autoplay, busy, go]);

  const cardStyle = (student: Student, index: number): React.CSSProperties => {
    const position = positions.get(student.id);
    const inDeck = position !== undefined;
    const pos = position ?? index;
    let d = inDeck ? pos - current : 0;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    const jitter = (((index * 37) % 11) - 5) * 0.8;
    let transform = "translate(-50%, -50%)";
    let opacity = 1;
    let z = pos;
    let delay = (pos % 24) * 8;

    if (!inDeck) {
      transform += " scale(.5)";
      opacity = 0;
    } else if (phase === "stack" || phase === "merge") {
      transform += ` translate(0px, ${-Math.min(pos, 30) * 0.5}px) rotate(${jitter}deg) scale(.82)`;
    } else if (phase === "split") {
      const side = pos % 2 ? 1 : -1;
      transform += ` translate(calc(var(--card-w) * ${0.62 * side}), ${-Math.min(pos, 30) * 0.5 - 14}px) rotate(${side * 9 + jitter}deg) scale(.82)`;
    } else if (Math.abs(d) > VISIBLE_SPREAD) {
      const edge = Math.sign(d) * (VISIBLE_SPREAD + 1);
      transform += ` translate(calc(${edge} * var(--gap)), ${Math.pow(VISIBLE_SPREAD + 1, 1.6) * 9}px) rotate(${edge * 5.5}deg) scale(.6)`;
      opacity = 0;
      z = 0;
    } else {
      const abs = Math.abs(d);
      transform += ` translate(calc(${d} * var(--gap)), ${Math.pow(abs, 1.6) * 9 - (d === 0 ? 14 : 0)}px) rotate(${d * 5.5}deg) scale(${d === 0 ? 1.1 : 1 - abs * 0.035})`;
      z = 200 - abs * 10;
      delay = abs * 35;
    }
    return { transform, opacity, zIndex: z, transitionDelay: `${delay}ms`, pointerEvents: opacity === 0 ? "none" : undefined };
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    pointer.current = { x: event.clientX, moved: false };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const state = pointer.current;
    if (!state) return;
    const dx = event.clientX - state.x;
    if (Math.abs(dx) > 70) {
      state.moved = true;
      state.x = event.clientX;
      go(dx < 0 ? 1 : -1);
    }
  };
  const endPointer = () => {
    if (pointer.current?.moved) {
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    }
    pointer.current = null;
  };
  const onWheel = (event: React.WheelEvent) => {
    const now = performance.now();
    if (now - lastWheel.current < 160) return;
    const amount = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(amount) < 8) return;
    lastWheel.current = now;
    go(amount > 0 ? 1 : -1);
  };

  const faceUp = phase === "fan";

  return (
    <section className="experience people-experience" aria-label="Our People">
      <header className="experience-header people-header">
        <div><span className="eyebrow">01 / PEOPLE</span><h1>The ones who made it.</h1></div>
        <div className="people-tools">
          <label className="search">
            <span className="sr-only">Search by name or roll number</span>
            <input ref={searchRef} value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); setAutoplay(false); }} placeholder="Find a card…  ( / )" />
          </label>
          <button type="button" className="deck-btn shuffle" onClick={() => { setAutoplay(false); playSfx("flip"); shuffle(); }} disabled={busy}><Icon name="shuffle" />Shuffle</button>
          <button type="button" className="deck-btn sort" onClick={sortDeck} disabled={busy}><Icon name="sort" />{sortMode === "roll" ? "A–Z" : "Roll no."}</button>
        </div>
      </header>

      <div className="deck-filters" role="group" aria-label="Show">
        {deckGroups.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`deck-chip chip-${entry.id} ${group === entry.id ? "on" : ""}`}
            onClick={() => { setGroup(entry.id); setActive(0); }}
            aria-pressed={group === entry.id}
          >
            <Icon name={entry.icon} />{entry.label}<small>{entry.count}</small>
          </button>
        ))}
      </div>

      <div className={`deck-stage ${busy || settling ? "is-busy" : ""}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerCancel={endPointer} onPointerLeave={endPointer} onWheel={onWheel}>
        <div className="deck-shadow" aria-hidden="true" />
        {students.map((student, index) => {
          const position = positions.get(student.id);
          const inDeck = position !== undefined;
          const suit = suits[index % suits.length];
          const isCenter = inDeck && position === current && faceUp;
          return (
            <button
              type="button"
              key={student.id}
              className={`pcard ${faceUp && inDeck ? "is-up" : ""} ${isCenter ? "is-center" : ""}`}
              style={{ ...cardStyle(student, index), "--c": toonColors[index % toonColors.length], "--suit": suit.color } as React.CSSProperties}
              tabIndex={isCenter ? 0 : -1}
              aria-hidden={!inDeck || undefined}
              aria-label={`${student.name}, registration number ${student.rollNumber}`}
              onClick={() => {
                if (suppressClick.current || busy || !inDeck) return;
                if (position !== current) { setAutoplay(false); playSfx("tick"); setActive(position); }
              }}
            >
              <span className="pcard-inner">
                <span className="pcard-face">
                  <span className="pc-corner"><b>{student.rollNumber.slice(-2)}</b><i>{suit.glyph}</i></span>
                  <span className="pc-corner br"><b>{student.rollNumber.slice(-2)}</b><i>{suit.glyph}</i></span>
                  <span className="pc-photo"><img src={student.image} alt="" draggable={false} /></span>
                  <span className="pc-name"><strong>{student.name}</strong><small>{student.rollNumber}</small></span>
                </span>
                <span className="pcard-back"><span className="pc-badge">CSE<br />— A —</span></span>
              </span>
            </button>
          );
        })}
        {!count && <p className="deck-empty">No card matches that search.</p>}
      </div>

      <footer className="deck-footer">
        <button type="button" className="deck-arrow" onClick={() => go(-1)} disabled={busy || !count} aria-label="Previous card"><Icon name="left" /></button>
        <input
          type="range"
          className="deck-scrub"
          min={0}
          max={Math.max(0, count - 1)}
          value={current}
          disabled={busy || count < 2}
          onChange={(event) => { setAutoplay(false); setActive(Number(event.target.value)); }}
          aria-label="Jump to a card"
        />
        <button type="button" className="deck-arrow" onClick={() => go(1)} disabled={busy || !count} aria-label="Next card"><Icon name="right" /></button>
        <span className="deck-count"><strong>{count ? current + 1 : 0}</strong> / {count}</span>
        <button type="button" className={`deck-btn deck-play ${autoplay ? "on" : ""}`} onClick={() => setAutoplay((value) => !value)} disabled={busy || count < 2} aria-pressed={autoplay}><Icon name={autoplay ? "stop" : "right"} />{autoplay ? "Pause" : "Play"}</button>
        <small className="deck-hint">drag · scroll · ← → · Home / End · press / to search</small>
      </footer>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Name Hunt                                                          */
/* ------------------------------------------------------------------ */
const signatureNames = [
  "Kusmitha sri",
  "Swamy naidu",
  "Chandana",
  "Hemanth",
  "Prince",
  "Sushmitha",
  "Vamsi Krishna",
  "Kushal sai",
  "Bhargavi",
  "Merena",
  "Satish",
  "Harshitha A",
  "Lakshman",
  "Sahith reddy",
  "Chandrika",
  "Tharun",
  "Varshini",
  "Kavya sri",
  "Devi Sri",
  "Mounika",
  "Likith",
  "Sathwik",
  "Rajesh",
  "Vineela",
  "Bala Tripura sundari",
  "Rupesh",
  "Gautham",
  "Bhargavi tejaswi",
  "Koushik",
  "Deepak vardhan",
  "Aakash",
  "Bhanu",
  "Bhavya rishitha",
  "Dushyanth",
  "Jahnavi",
  "Naga Deepthi",
  "Jithendra",
  "Pravallika",
  "Siva",
  "Mohan",
  "Manoj",
  "Nitheshwar reddy",
  "Hari Charan",
  "Ashok",
  "Sai Praneeth",
  "Geethika",
  "Kousalya",
  "Sarma",
  "Maheswari",
  "Naresh",
  "Sahana",
  "Neeraj",
  "Satyanarayana",
  "Srikar",
  "Akhilesh",
  "Sandhya Rani",
  "Pavan",
  "Pardhiv",
  "Harshitha D",
  "Amrutha",
  "Prapurna",
  "Kishore",
  "Pravan",
  "Bhavya D",
  "Hepsiba",
  "Manasa",
  "Abhinav",
  "Ramya sri",
  "Manikanta",
  "Jyothsna",
  "Sudheer",
  "Keerthana",
  "Akhila",
] as const;

type HuntWord = { label: string; word: string };
type HuntBoard = { size: number; grid: string[][]; starts: Record<string, { r: number; c: number }> };
type HuntLine = { r: number; c: number; dr: number; dc: number; k: number };
type FoundLine = HuntLine & { label: string; color: string };

// Only the main (first) name goes on the board — no surnames or initials — with a few exceptions
// where the first word is a prefix like "Sai" or "Naga". Repeated names appear once.
const mainNameOverrides: Record<string, string> = { "Sai Praneeth": "Praneeth", "Naga Deepthi": "Deepthi", "Bala Tripura sundari": "Tripura" };
const huntWords: HuntWord[] = (() => {
  const seen = new Set<string>();
  const words: HuntWord[] = [];
  for (const full of signatureNames) {
    const label = mainNameOverrides[full] ?? full.split(" ")[0];
    const word = label.toUpperCase().replace(/[^A-Z]/g, "");
    if (!word || seen.has(word)) continue;
    seen.add(word);
    words.push({ label, word });
  }
  return words;
})();
const HUNT_DIRECTIONS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] as const;

function tryBuildHuntBoard(size: number, words: HuntWord[]): HuntBoard | null {
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(""));
  const starts: HuntBoard["starts"] = {};
  for (const { label, word } of words) {
    let best: { r: number; c: number; dr: number; dc: number; score: number } | null = null;
    for (const [dr, dc] of HUNT_DIRECTIONS) {
      for (let r = 0; r < size; r++) {
        const endR = r + dr * (word.length - 1);
        if (endR < 0 || endR >= size) continue;
        for (let c = 0; c < size; c++) {
          const endC = c + dc * (word.length - 1);
          if (endC < 0 || endC >= size) continue;
          let overlaps = 0;
          let fits = true;
          for (let i = 0; i < word.length; i++) {
            const cell = grid[r + dr * i][c + dc * i];
            if (!cell) continue;
            if (cell !== word[i]) { fits = false; break; }
            overlaps++;
          }
          if (!fits || overlaps === word.length) continue;
          const score = overlaps * 2 + Math.random() * 2.2;
          if (!best || score > best.score) best = { r, c, dr, dc, score };
        }
      }
    }
    if (!best) return null;
    for (let i = 0; i < word.length; i++) grid[best.r + best.dr * i][best.c + best.dc * i] = word[i];
    starts[label] = { r: best.r, c: best.c };
  }
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return { size, grid, starts };
}

function buildHuntBoard(): HuntBoard {
  const words = [...huntWords].sort((a, b) => b.word.length - a.word.length);
  const letters = words.reduce((total, entry) => total + entry.word.length, 0);
  for (let size = Math.max(words[0].word.length, Math.ceil(Math.sqrt(letters * 0.85))); size < 60; size++) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const board = tryBuildHuntBoard(size, words);
      if (board) return board;
    }
  }
  throw new Error("Could not build the name hunt board");
}

const HuntLetters = memo(function HuntLetters({ grid }: { grid: string[][] }) {
  return (
    <div className="hunt-letters" aria-hidden="true">
      {grid.map((row, r) => row.map((letter, c) => <span key={`${r}-${c}`}>{letter}</span>))}
    </div>
  );
});

function lineGeometry(line: HuntLine, size: number): React.CSSProperties {
  const cell = 100 / size;
  const unit = Math.hypot(line.dr, line.dc) || 1;
  const pad = cell * 0.44;
  const height = cell * 0.88;
  const length = line.k * unit * cell + pad * 2;
  return {
    left: `${(line.c + 0.5) * cell - pad}%`,
    top: `${(line.r + 0.5) * cell - height / 2}%`,
    width: `${length}%`,
    height: `${height}%`,
    transformOrigin: `${(pad / length) * 100}% 50%`,
    transform: `rotate(${(Math.atan2(line.dr, line.dc) * 180) / Math.PI}deg)`,
  };
}

function NameHunt() {
  const [board, setBoard] = useState<HuntBoard>(buildHuntBoard);
  const [foundLines, setFoundLines] = useState<FoundLine[]>([]);
  const [selection, setSelection] = useState<HuntLine | null>(null);
  const [hint, setHint] = useState<{ r: number; c: number } | null>(null);
  const [showNames, setShowNames] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const origin = useRef<{ r: number; c: number } | null>(null);
  const selectionRef = useRef<HuntLine | null>(null);
  const toastTimer = useRef(0);
  const hintTimer = useRef(0);
  const anchor = useRef<{ r: number; c: number } | null>(null);
  const [anchorCell, setAnchorCell] = useState<{ r: number; c: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [streak, setStreak] = useState(0);
  const elapsedRef = useRef(0);
  const lastFoundAt = useRef(-100);

  const foundLabels = useMemo(() => new Set(foundLines.map((line) => line.label)), [foundLines]);
  const total = huntWords.length;
  const complete = foundLines.length === total;

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("cse-hunt-best"));
    if (saved > 0) setBest(saved);
  }, []);
  useEffect(() => {
    if (!running || complete) return;
    const timer = window.setInterval(() => setElapsed((value) => { elapsedRef.current = value + 1; return value + 1; }), 1000);
    return () => window.clearInterval(timer);
  }, [running, complete]);
  useEffect(() => {
    if (!complete) return;
    playSfx("win");
    const saved = Number(window.localStorage.getItem("cse-hunt-best")) || Infinity;
    if (elapsed < saved) {
      window.localStorage.setItem("cse-hunt-best", String(elapsed));
      setBest(elapsed);
      setNewBest(true);
    }
  }, [complete]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => {
    window.clearTimeout(toastTimer.current);
    window.clearTimeout(hintTimer.current);
  }, []);

  const say = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1900);
  };

  const cellAt = (event: React.PointerEvent) => {
    const rect = boardRef.current!.getBoundingClientRect();
    const cell = rect.width / board.size;
    return {
      cell,
      rect,
      r: clamp((event.clientY - rect.top) / cell, 0, board.size - 0.001) | 0,
      c: clamp((event.clientX - rect.left) / cell, 0, board.size - 0.001) | 0,
    };
  };

  const measure = (event: React.PointerEvent): HuntLine | null => {
    const start = origin.current;
    if (!start || !boardRef.current) return null;
    const { cell, rect } = cellAt(event);
    const vx = event.clientX - (rect.left + (start.c + 0.5) * cell);
    const vy = event.clientY - (rect.top + (start.r + 0.5) * cell);
    if (Math.hypot(vx, vy) < cell * 0.5) return { ...start, dr: 0, dc: 0, k: 0 };
    const step = Math.round(Math.atan2(vy, vx) / (Math.PI / 4));
    const dc = Math.round(Math.cos(step * Math.PI / 4));
    const dr = Math.round(Math.sin(step * Math.PI / 4));
    const unit = Math.hypot(dr, dc);
    let k = Math.max(0, Math.round((vx * dc + vy * dr) / unit / (cell * unit)));
    while (k > 0 && (start.r + dr * k < 0 || start.r + dr * k >= board.size || start.c + dc * k < 0 || start.c + dc * k >= board.size)) k--;
    return { ...start, dr, dc, k };
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0 || complete) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setRunning(true);
    const { r, c } = cellAt(event);
    origin.current = { r, c };
    const line = { r, c, dr: 0, dc: 0, k: 0 };
    selectionRef.current = line;
    setSelection(line);
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (!origin.current) return;
    const line = measure(event);
    if (!line) return;
    const previous = selectionRef.current;
    if (previous && previous.dr === line.dr && previous.dc === line.dc && previous.k === line.k) return;
    selectionRef.current = line;
    setSelection(line);
  };
  const evaluate = (line: HuntLine) => {
    let text = "";
    for (let i = 0; i <= line.k; i++) text += board.grid[line.r + line.dr * i][line.c + line.dc * i];
    const reversed = [...text].reverse().join("");
    const match = huntWords.find((entry) => !foundLabels.has(entry.label) && (entry.word === text || entry.word === reversed));
    if (!match) return;
    const quick = elapsedRef.current - lastFoundAt.current <= 25;
    lastFoundAt.current = elapsedRef.current;
    const nextStreak = quick ? streak + 1 : 1;
    setStreak(nextStreak);
    setFoundLines((lines) => [...lines, { ...line, label: match.label, color: toonColors[lines.length % toonColors.length] }]);
    setHint(null);
    playSfx("found");
    say(nextStreak >= 3 ? `Found ${match.label}! Streak ×${nextStreak}` : `Found ${match.label}!`);
  };
  const finish = (event: React.PointerEvent) => {
    const line = origin.current ? measure(event) ?? selectionRef.current : null;
    origin.current = null;
    selectionRef.current = null;
    setSelection(null);
    if (!line) return;
    if (line.k < 1) {
      // a plain tap: tap the first letter, then tap the last letter (easier than dragging on a phone)
      const from = anchor.current;
      if (from && (from.r !== line.r || from.c !== line.c)) {
        const dr = line.r - from.r;
        const dc = line.c - from.c;
        if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) {
          anchor.current = null;
          setAnchorCell(null);
          evaluate({ r: from.r, c: from.c, dr: Math.sign(dr), dc: Math.sign(dc), k: Math.max(Math.abs(dr), Math.abs(dc)) });
          return;
        }
      }
      anchor.current = { r: line.r, c: line.c };
      setAnchorCell({ r: line.r, c: line.c });
      return;
    }
    anchor.current = null;
    setAnchorCell(null);
    evaluate(line);
  };

  const showHint = () => {
    const remaining = huntWords.filter((entry) => !foundLabels.has(entry.label));
    if (!remaining.length) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setHint(board.starts[pick.label]);
    say("Look for a name starting here…");
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), 3200);
  };
  const newBoard = () => {
    setBoard(buildHuntBoard());
    setElapsed(0);
    elapsedRef.current = 0;
    lastFoundAt.current = -100;
    setRunning(false);
    setNewBest(false);
    setStreak(0);
    anchor.current = null;
    setAnchorCell(null);
    setFoundLines([]);
    setSelection(null);
    setHint(null);
    setShowNames(false);
  };

  const cell = 100 / board.size;

  return (
    <section className="experience hunt-experience" aria-label="Name Hunt">
      <header className="experience-header people-header">
        <div><span className="eyebrow">02 / NAME HUNT</span><h1>Find the familiar.</h1></div>
        <div className="people-tools">
          <strong className="score">{foundLines.length} / {total}</strong>
          <span className="hunt-clock" title={best ? `Best time ${formatTime(best)}` : "Your time"}><Icon name="clock" />{formatTime(elapsed)}{best ? <small>best {formatTime(best)}</small> : null}</span>
          <button type="button" className="deck-btn" onClick={() => setShowNames(true)}><Icon name="list" />Names</button>
          <button type="button" className="deck-btn hint" onClick={showHint} disabled={complete}><Icon name="bulb" />Hint</button>
          <button type="button" className="deck-btn shuffle" onClick={newBoard}><Icon name="shuffle" />New</button>
        </div>
      </header>

      <div className="hunt-stage">
        <div
          ref={boardRef}
          className="hunt-board"
          style={{ "--n": board.size } as React.CSSProperties}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finish}
          onPointerCancel={() => { origin.current = null; selectionRef.current = null; setSelection(null); }}
          role="application"
          aria-label={`Word search board with ${total} names. Drag across letters to select a name, or tap its first letter and then its last.`}
        >
          <div className="hunt-lines" aria-hidden="true">
            {foundLines.map((line) => <span key={line.label} className="hunt-line found" style={{ ...lineGeometry(line, board.size), background: line.color }} />)}
            {selection && <span className="hunt-line live" style={lineGeometry(selection, board.size)} />}
            {anchorCell && <span className="hunt-hint hunt-anchor" style={{ left: `${anchorCell.c * cell}%`, top: `${anchorCell.r * cell}%`, width: `${cell}%`, height: `${cell}%` }} />}
            {hint && <span className="hunt-hint" style={{ left: `${hint.c * cell}%`, top: `${hint.r * cell}%`, width: `${cell}%`, height: `${cell}%` }} />}
          </div>
          <HuntLetters grid={board.grid} />
        </div>
        {toast && <div className="hunt-toast" role="status">{toast}</div>}
      </div>

      {showNames && (
        <div className="hunt-names-veil" onClick={() => setShowNames(false)}>
          <div className="hunt-names" role="dialog" aria-modal="true" aria-label="Names to find" onClick={(event) => event.stopPropagation()}>
            <header><h2>Names to find</h2><span className="score">{foundLines.length} / {total}</span><button type="button" className="person-close" onClick={() => setShowNames(false)} aria-label="Close names list">×</button></header>
            <ul>
              {huntWords.map((entry) => <li key={entry.label} className={foundLabels.has(entry.label) ? "done" : ""}>{entry.label}</li>)}
            </ul>
          </div>
        </div>
      )}

      {complete && (
        <div className="hunt-win" role="status">
          <strong>You found everyone!</strong>
          <span>All {total} names found in {formatTime(elapsed)}.{newBest ? " That's your best time!" : ""}</span>
          <button type="button" className="deck-btn" onClick={newBoard}><Icon name="shuffle" />Play again</button>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Photo puzzle                                                       */
/* ------------------------------------------------------------------ */
const PUZZLE_SIZES = [3, 4, 5] as const;

function shuffledTiles(size: number): number[] {
  const total = size * size;
  const tiles = Array.from({ length: total }, (_, index) => index);
  do {
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
  } while (tiles.every((tile, index) => tile === index));
  return tiles;
}

// Sliding mode: start from the finished picture and make random legal moves, so every board can be solved.
function slideTiles(size: number): number[] {
  const total = size * size;
  const tiles = Array.from({ length: total }, (_, index) => index);
  let blank = total - 1;
  let previous = -1;
  do {
    for (let step = 0; step < size * size * 14; step++) {
      const row = Math.floor(blank / size);
      const col = blank % size;
      const options = [row > 0 ? blank - size : -1, row < size - 1 ? blank + size : -1, col > 0 ? blank - 1 : -1, col < size - 1 ? blank + 1 : -1].filter((pos) => pos >= 0 && pos !== previous);
      const target = options[Math.floor(Math.random() * options.length)];
      [tiles[blank], tiles[target]] = [tiles[target], tiles[blank]];
      previous = blank;
      blank = target;
    }
  } while (tiles.every((tile, index) => tile === index));
  return tiles;
}

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function PhotoPuzzle() {
  const bag = useRef<number[]>([]);
  const tileRefs = useRef(new Map<number, HTMLDivElement>());
  const previousRects = useRef(new Map<number, DOMRect>());
  const boardRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ pos: number; x: number; y: number; moved: boolean; pointerId: number } | null>(null);
  const peekTimer = useRef(0);

  const nextStudentIndex = () => {
    if (!bag.current.length) {
      bag.current = students.map((_, index) => index);
      for (let i = bag.current.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag.current[i], bag.current[j]] = [bag.current[j], bag.current[i]];
      }
    }
    return bag.current.pop()!;
  };

  const [size, setSize] = useState<number>(3);
  const [studentIndex, setStudentIndex] = useState(nextStudentIndex);
  const [tiles, setTiles] = useState<number[]>(() => shuffledTiles(3));
  const [serial, setSerial] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ pos: number; dx: number; dy: number } | null>(null);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [peek, setPeek] = useState(false);
  const [mode, setMode] = useState<"swap" | "slide">("swap");
  const [bests, setBests] = useState<Record<string, { time: number; moves: number }>>({});
  const [newBest, setNewBest] = useState(false);

  const student = students[studentIndex];
  const solved = tiles.every((tile, index) => tile === index);

  useEffect(() => () => window.clearTimeout(peekTimer.current), []);
  useEffect(() => {
    try { setBests(JSON.parse(window.localStorage.getItem("cse-puzzle-best") ?? "{}")); } catch { /* ignore */ }
  }, []);
  const bestKey = `${mode}-${size}`;
  const best = bests[bestKey];
  const blankId = size * size - 1;
  const blankPos = mode === "slide" ? tiles.indexOf(blankId) : -1;

  useEffect(() => {
    if (solved) return;
    const interval = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [solved, serial]);

  // FLIP: slide tiles from where they were to where they are now.
  useLayoutEffect(() => {
    tileRefs.current.forEach((element, id) => {
      const now = element.getBoundingClientRect();
      const before = previousRects.current.get(id);
      if (before) {
        const dx = before.left - now.left;
        const dy = before.top - now.top;
        if (dx || dy) element.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.34, 1.4, .5, 1)" });
      }
      previousRects.current.set(id, now);
    });
  }, [tiles]);

  // when a puzzle is finished: sound, and remember a personal best for this mode + size
  useEffect(() => {
    if (!solved || moves === 0) return;
    playSfx("win");
    setBests((current) => {
      const previous = current[bestKey];
      if (previous && previous.time <= seconds) return current;
      const next = { ...current, [bestKey]: { time: seconds, moves } };
      window.localStorage.setItem("cse-puzzle-best", JSON.stringify(next));
      if (previous) setNewBest(true);
      return next;
    });
  }, [solved]); // eslint-disable-line react-hooks/exhaustive-deps

  const startPuzzle = (nextSize = size, newPicture = true, nextMode = mode) => {
    previousRects.current = new Map();
    if (newPicture) setStudentIndex(nextStudentIndex());
    setSize(nextSize);
    setMode(nextMode);
    setNewBest(false);
    setTiles(nextMode === "slide" ? slideTiles(nextSize) : shuffledTiles(nextSize));
    setSerial((value) => value + 1);
    setPicked(null);
    setDrag(null);
    setMoves(0);
    setSeconds(0);
    setPeek(false);
  };

  const swap = (a: number, b: number) => {
    if (a === b) return;
    const next = [...tiles];
    [next[a], next[b]] = [next[b], next[a]];
    setTiles(next);
    setMoves((value) => value + 1);
    playSfx("tick");
    if (next.every((tile, index) => tile === index)) setSolvedCount((value) => value + 1);
  };
  const adjacentToBlank = (pos: number) => {
    const dr = Math.abs(Math.floor(pos / size) - Math.floor(blankPos / size));
    const dc = Math.abs((pos % size) - (blankPos % size));
    return dr + dc === 1;
  };

  // sliding mode: arrow keys slide the neighbouring tile into the gap
  useEffect(() => {
    if (mode !== "slide" || solved) return;
    const onKey = (event: KeyboardEvent) => {
      const row = Math.floor(blankPos / size);
      const col = blankPos % size;
      let from = -1;
      if (event.key === "ArrowUp" && row < size - 1) from = blankPos + size;
      else if (event.key === "ArrowDown" && row > 0) from = blankPos - size;
      else if (event.key === "ArrowLeft" && col < size - 1) from = blankPos + 1;
      else if (event.key === "ArrowRight" && col > 0) from = blankPos - 1;
      if (from < 0) return;
      event.preventDefault();
      swap(from, blankPos);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const positionOf = (event: React.PointerEvent) =>
    Number((event.target as HTMLElement).closest<HTMLElement>("[data-pos]")?.dataset.pos ?? NaN);

  const onPointerDown = (event: React.PointerEvent) => {
    if (solved || event.button !== 0) return;
    const pos = positionOf(event);
    if (Number.isNaN(pos)) return;
    if (mode === "slide" && tiles[pos] === blankId) return;
    boardRef.current?.setPointerCapture(event.pointerId);
    gesture.current = { pos, x: event.clientX, y: event.clientY, moved: false, pointerId: event.pointerId };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moved && Math.hypot(dx, dy) < 8) return;
    current.moved = true;
    if (mode === "swap") setDrag({ pos: current.pos, dx, dy });
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const current = gesture.current;
    gesture.current = null;
    if (!current) return;
    if (boardRef.current?.hasPointerCapture(event.pointerId)) boardRef.current.releasePointerCapture(event.pointerId);
    setDrag(null);
    if (mode === "slide") {
      if (adjacentToBlank(current.pos)) swap(current.pos, blankPos);
      return;
    }
    if (current.moved) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-pos]");
      const targetPos = Number(target?.dataset.pos ?? NaN);
      if (!Number.isNaN(targetPos)) swap(current.pos, targetPos);
      setPicked(null);
      return;
    }
    if (picked === null) setPicked(current.pos);
    else if (picked === current.pos) setPicked(null);
    else {
      swap(picked, current.pos);
      setPicked(null);
    }
  };

  const showPeek = () => {
    setPeek(true);
    window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => setPeek(false), 1800);
  };

  return (
    <section className="experience puzzle-experience hunt-experience" aria-label="Photo Puzzle">
      <header className="experience-header people-header">
        <div><span className="eyebrow">03 / PUZZLE</span><h1>Piece it together.</h1></div>
        <div className="people-tools">
          <strong className="score">{formatTime(seconds)} · {moves} moves</strong>
          {best && <span className="hunt-clock" title="Your best for this mode and size"><Icon name="star" />{formatTime(best.time)}<small>best</small></span>}
          <button type="button" className="deck-btn hint" onClick={showPeek} disabled={solved}><Icon name="bulb" />Peek</button>
          <button type="button" className="deck-btn shuffle" onClick={() => startPuzzle(size, true)}><Icon name="shuffle" />Skip</button>
        </div>
      </header>

      <div className="deck-filters" role="group" aria-label="Mode and difficulty">
        {(["swap", "slide"] as const).map((option) => (
          <button key={option} type="button" className={`deck-chip chip-boy ${mode === option ? "on" : ""}`} aria-pressed={mode === option} onClick={() => option !== mode && startPuzzle(size, false, option)}>
            <Icon name={option === "swap" ? "shuffle" : "right"} />{option === "swap" ? "Swap" : "Slide"}
          </button>
        ))}
        {PUZZLE_SIZES.map((option) => (
          <button key={option} type="button" className={`deck-chip chip-all ${size === option ? "on" : ""}`} aria-pressed={size === option} onClick={() => option !== size && startPuzzle(option, false)}>
            <Icon name="puzzle" />{option} × {option}
          </button>
        ))}
        <span className="deck-chip puzzle-solved"><Icon name="star" />Solved<small>{solvedCount}</small></span>
      </div>

      <div className="hunt-stage puzzle-stage">
        <div
          key={serial}
          ref={boardRef}
          className={`puzzle-board ${solved ? "solved" : ""}`}
          style={{ "--n": size } as React.CSSProperties}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { gesture.current = null; setDrag(null); }}
          role="application"
          aria-label={mode === "slide" ? "Sliding puzzle. Tap a block next to the gap, or use the arrow keys, to slide it in." : "Jigsaw board. Tap one block, then another to swap them, or drag a block onto another."}
        >
          {tiles.map((tile, pos) => (
            <div
              key={tile}
              ref={(element) => { if (element) tileRefs.current.set(tile, element); else tileRefs.current.delete(tile); }}
              data-pos={pos}
              className={`ptile ${picked === pos ? "picked" : ""} ${tile === pos && !(mode === "slide" && tile === blankId) ? "right" : ""} ${drag?.pos === pos ? "dragging" : ""} ${mode === "slide" && tile === blankId && !solved ? "blank" : ""} ${mode === "slide" && !solved && tile !== blankId && adjacentToBlank(pos) ? "movable" : ""}`}
              style={{
                "--col": tile % size,
                "--row": Math.floor(tile / size),
                transform: drag?.pos === pos ? `translate(${drag.dx}px, ${drag.dy}px) scale(1.07)` : undefined,
              } as React.CSSProperties}
            >
              <img src={student.image} alt="" draggable={false} />
            </div>
          ))}
          {peek && <div className="puzzle-peek"><img src={student.image} alt="" draggable={false} /></div>}
        </div>

        {solved && (
          <>
            <div className="confetti" aria-hidden="true">
              {confettiPieces.map((piece, i) => (
                <span key={i} style={{ "--cx": `${piece.x * 0.5}vw`, "--cy": `${piece.y}vh`, "--cr": `${piece.spin}deg`, "--cd": `${piece.delay}s`, background: piece.color, width: piece.w, height: piece.h, borderRadius: piece.round ? "50%" : "2px" } as React.CSSProperties} />
              ))}
            </div>
            <div className="puzzle-win" role="status">
              <span className="puzzle-win-kicker">YOU DID IT!</span>
              <strong>It&apos;s {student.name}</strong>
              <small>{student.rollNumber} · {moves} moves · {formatTime(seconds)}{newBest ? " · new best!" : ""}</small>
              <button type="button" className="deck-btn" onClick={() => startPuzzle(size, true)}><Icon name="right" />Next picture</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Goodbye: the last bell                                             */
/* ------------------------------------------------------------------ */
const goodbyeLines = [
  "It started with strangers…",
  "a bench, a bell, and a syllabus nobody read.",
  "We learned to code… and to laugh at 2 AM.",
  "We shared notes, tiffins, and silence.",
  "Some benches were never quiet.",
  "Four years went by like one long lecture.",
  "And now… the last bell.",
];
type GoodbyePhase = "lines" | "bell" | "form" | "final";
const goodbyeFaces = [...students].sort(byRoll);
const motes = (() => {
  const random = seededRandom(404);
  return Array.from({ length: 26 }, () => ({ left: random() * 100, size: 3 + random() * 5, duration: 14 + random() * 16, delay: -random() * 30, drift: (random() - 0.5) * 80 }));
})();

// "MISS U", drawn as strokes (units are 5 wide by 6 tall); the photos are spaced evenly along them like beads.
type Pt = [number, number];
const letterStrokes: Record<string, { width: number; strokes: Pt[][] }> = {
  M: { width: 5, strokes: [[[0, 6], [0, 0], [2.5, 3.4], [5, 0], [5, 6]]] },
  I: { width: 3, strokes: [[[0, 0], [3, 0]], [[1.5, 0], [1.5, 6]], [[0, 6], [3, 6]]] },
  S: { width: 5, strokes: [[[5, 1.2], [4, 0], [1, 0], [0, 1.2], [0, 2.2], [1.2, 3], [3.8, 3], [5, 3.8], [5, 4.8], [4, 6], [1, 6], [0, 4.8]]] },
  U: { width: 5, strokes: [[[0, 0], [0, 4.8], [1.2, 6], [3.8, 6], [5, 4.8], [5, 0]]] },
};
const strokeLength = (points: Pt[]) => points.slice(1).reduce((sum, point, i) => sum + Math.hypot(point[0] - points[i][0], point[1] - points[i][1]), 0);
function pointAlong(points: Pt[], distance: number): Pt {
  let left = distance;
  for (let i = 0; i < points.length - 1; i++) {
    const length = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    if (left <= length || i === points.length - 2) {
      const t = length ? Math.min(1, left / length) : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t];
    }
    left -= length;
  }
  return points[0];
}

// total stroke length of M + I + S + S + U, in letter units
const WORD_LENGTH = ["M", "I", "S", "S", "U"].reduce((sum, ch) => sum + letterStrokes[ch].strokes.reduce((inner, stroke) => inner + strokeLength(stroke), 0), 0);

function buildGoodbyeLayout(width: number, height: number, count: number) {
  // "MISS U": one row on wide screens, two rows ("MISS" over "U") on narrow ones
  const narrow = width < 700;
  const rowsOfLetters = narrow ? ["MISS", "U"] : ["MISS U"];
  const rowWidthOf = (text: string, letterGap: number, spaceGap: number) => [...text].reduce((total, ch, i) => total + (ch === " " ? spaceGap : letterStrokes[ch].width + (i < text.length - 1 && text[i + 1] !== " " ? letterGap : 0)), 0);

  // 1) size the photos as before…
  const baseLetterGap = narrow ? 2 : 2.8;
  const baseSpaceGap = 5.8;
  const baseRowGap = 3.4;
  const baseWidth = Math.max(...rowsOfLetters.map((text) => rowWidthOf(text, baseLetterGap, baseSpaceGap)));
  const baseHeight = rowsOfLetters.length * 6 + (rowsOfLetters.length - 1) * baseRowGap;
  const baseUnit = Math.min((width * 0.88) / baseWidth, (height * 0.35) / baseHeight);
  const size = Math.max(14, Math.min(70, baseUnit * (WORD_LENGTH / count) * (narrow ? 0.95 : 0.74)));
  // 2) …then pack them almost shoulder to shoulder, which shrinks the letters (the gaps between letters keep their size on screen)
  const unit = (size * (narrow ? 1.02 : 1.08) * count) / WORD_LENGTH;
  const shrink = unit / baseUnit;
  const letterGap = baseLetterGap / shrink;
  const spaceGap = baseSpaceGap / shrink;
  const rowGap = baseRowGap / shrink;
  const rowWidth = (text: string) => rowWidthOf(text, letterGap, spaceGap);
  const totalHeight = rowsOfLetters.length * 6 + (rowsOfLetters.length - 1) * rowGap;
  const blockTop = height * 0.3 - (totalHeight * unit) / 2;

  type Placed = { stroke: Pt[]; ox: number; oy: number; length: number };
  const placed: Placed[] = [];
  rowsOfLetters.forEach((text, rowIndex) => {
    let x = (width - rowWidth(text) * unit) / 2;
    const y = blockTop + rowIndex * (6 + rowGap) * unit;
    [...text].forEach((ch, i) => {
      if (ch === " ") { x += spaceGap * unit; return; }
      letterStrokes[ch].strokes.forEach((stroke) => placed.push({ stroke, ox: x, oy: y, length: strokeLength(stroke) }));
      x += (letterStrokes[ch].width + (i < text.length - 1 && text[i + 1] !== " " ? letterGap : 0)) * unit;
    });
  });

  // share the photos out along the strokes in proportion to their length (largest remainder, so none are left over)
  const total = placed.reduce((sum, item) => sum + item.length, 0);
  const exact = placed.map((item) => (item.length / total) * count);
  const counts = exact.map(Math.floor);
  let spare = count - counts.reduce((sum, value) => sum + value, 0);
  exact.map((value, i) => ({ i, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest).forEach(({ i }) => { if (spare-- > 0) counts[i]++; });
  const targets: Pt[] = [];
  placed.forEach((item, i) => {
    const m = counts[i];
    for (let k = 0; k < m; k++) {
      const [px, py] = pointAlong(item.stroke, m === 1 ? item.length / 2 : (item.length * k) / (m - 1));
      targets.push([item.ox + px * unit, item.oy + py * unit]);
    }
  });
  return { width, height, targets, size };
}

function Goodbye({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<GoodbyePhase>("lines");
  const [line, setLine] = useState(0);
  const [round, setRound] = useState(0);
  const [layout, setLayout] = useState<ReturnType<typeof buildGoodbyeLayout> | null>(null);

  useEffect(() => {
    const fit = () => setLayout(buildGoodbyeLayout(window.innerWidth, window.innerHeight, goodbyeFaces.length));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // A slow, fixed timeline: each line fades in and out, the bell tolls three times, the photos fly in and spell MISS U, then the thank-you.
  useEffect(() => {
    const timers: number[] = [];
    const later = (delay: number, action: () => void) => { timers.push(window.setTimeout(action, delay)); };
    if (phase === "lines") {
      later(4600, () => (line + 1 < goodbyeLines.length ? setLine(line + 1) : setPhase("bell")));
    } else if (phase === "bell") {
      ringBell();
      later(1700, ringBell);
      later(3400, ringBell);
      later(5400, () => setPhase("form"));
    } else if (phase === "form") {
      later(9500, () => setPhase("final"));
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [phase, line, round]);

  const night = phase === "lines" ? (line + 1) / (goodbyeLines.length + 1) : 1;
  const formed = phase === "form" || phase === "final";

  // every photo waits just outside the screen, on a random side, until the bell has rung
  const starts = useMemo(() => {
    if (!layout) return [];
    const { width, height, size } = layout;
    return goodbyeFaces.map((_, index) => {
      const random = seededRandom(index * 977 + round * 7919 + 13);
      const side = Math.floor(random() * 4);
      const margin = size * 2;
      const x = side === 0 ? -margin - random() * width * 0.15 : side === 1 ? width + margin + random() * width * 0.15 : random() * width;
      const y = side === 2 ? -margin - random() * height * 0.15 : side === 3 ? height + margin + random() * height * 0.15 : random() * height;
      return { x, y, spin: (random() - 0.5) * 720, delay: random() * 2.4 };
    });
  }, [layout, round]);

  const skip = () => setPhase("form");
  const replay = () => { setLine(0); setPhase("lines"); setRound((value) => value + 1); };

  return (
    <section className="experience goodbye-experience" style={{ "--night": night } as React.CSSProperties} aria-label="Goodbye">
      <div className="gb-night" aria-hidden="true" />
      <div className="gb-stars" aria-hidden="true" />
      <div className="gb-motes" aria-hidden="true">
        {motes.map((mote, i) => (
          <span key={i} style={{ left: `${mote.left}%`, width: mote.size, height: mote.size, animationDuration: `${mote.duration}s`, animationDelay: `${mote.delay}s`, "--drift": `${mote.drift}px` } as React.CSSProperties} />
        ))}
      </div>

      <div className={`gb-text ${phase === "final" ? "is-final" : ""}`} aria-live="polite">
        {phase === "lines" && <p key={`line-${line}-${round}`} className="gb-line">{goodbyeLines[line]}</p>}
        {phase === "bell" && <p key="bell" className="gb-line gb-bell">The last bell is ringing.</p>}
        {phase === "final" && (
          <div className="gb-final">
            <h1>Thank you for being the best chapter of our lives.</h1>
            <p>CSE — A · SRKR Engineering College · 2023 — 2027</p>
            <p className="gb-small">Wherever life takes us, this classroom will always be home.</p>
            <div className="gb-actions">
              <button type="button" className="deck-btn hint" onClick={replay}><Icon name="bell" />Replay</button>
              <button type="button" className="deck-btn" onClick={onBack}><Icon name="home" />Back to the classroom</button>
            </div>
          </div>
        )}
      </div>

      {layout && starts.length > 0 && (
        <div className={`gb-class ${phase === "final" ? "settled" : ""}`} aria-hidden="true" style={{ "--face": `${layout.size}px` } as React.CSSProperties}>
          {goodbyeFaces.map((student, index) => {
            const [tx, ty] = layout.targets[index];
            const start = starts[index];
            return (
              <span
                key={`${student.id}-${round}`}
                className="gb-lantern"
                style={{ "--x": `${(formed ? tx : start.x) - layout.size / 2}px`, "--y": `${(formed ? ty : start.y) - layout.size / 2}px`, "--r": formed ? "0deg" : `${start.spin}deg`, "--d": `${start.delay}s` } as React.CSSProperties}
              >
                <img src={student.image} alt="" draggable={false} />
              </span>
            );
          })}
        </div>
      )}

      {phase !== "final" && <button type="button" className="gb-skip" onClick={skip}>Skip</button>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Signature wall                                                     */
/* ------------------------------------------------------------------ */
const penFonts = [
  { family: "Caveat", k: 0.44 },
  { family: "Kalam", k: 0.52 },
  { family: "Reenie Beanie", k: 0.4 },
  { family: "Covered By Your Grace", k: 0.44 },
  { family: "Shadows Into Light", k: 0.46 },
  { family: "Nanum Pen Script", k: 0.38 },
  { family: "Just Another Hand", k: 0.32 },
  { family: "Gloria Hallelujah", k: 0.54 },
  { family: "Patrick Hand", k: 0.48 },
  { family: "Handlee", k: 0.52 },
  { family: "Schoolbell", k: 0.48 },
  { family: "Nothing You Could Do", k: 0.46 },
  { family: "Waiting for the Sunrise", k: 0.44 },
  { family: "Annie Use Your Telescope", k: 0.44 },
];
const penInks = ["#14213d", "#0b2a6f", "#1a1a1a", "#1d3a8a", "#0f172a", "#102a5c", "#2a2a2e", "#7a1020", "#13502f"];
const flourishes = [
  "M2 14 C 25 3, 55 19, 98 6",
  "M3 11 C 30 19, 62 1, 97 12 S 66 18 38 15",
  "M2 8 C 40 19, 70 2, 98 10",
];

const signatures = signatureNames.map((name, index) => {
  const random = seededRandom(index * 97 + 13);
  const font = penFonts[Math.floor(random() * penFonts.length)];
  return {
    name,
    font,
    ink: penInks[Math.floor(random() * penInks.length)],
    rotate: (random() - 0.5) * 12,
    shiftX: (random() - 0.5) * 12,
    shiftY: (random() - 0.5) * 10,
    scale: 0.88 + random() * 0.18,
    flourish: random() < 0.28 ? Math.floor(random() * flourishes.length) : -1,
    mark: random() < 0.22 ? ["#ffe566", "#ffb3cc", "#a8f0d0", "#b8e6ff"][Math.floor(random() * 4)] : null,
    student: studentByRoll.get(`23B91A05${String(index + 1).padStart(2, "0")}`),
  };
});

// hand-drawn extras scattered around the names, like doodles on a farewell sheet
type DoodleKind = "heart" | "star" | "spiral" | "arrow" | "smile" | "bolt" | "text";
const doodleWords = ["miss u!", "CSE-A", "2027", "bye bye!", "friends 4ever", "thank you", "stay in touch", "#bestchapter"];
const doodles = (() => {
  const random = seededRandom(909);
  const kinds: DoodleKind[] = ["heart", "star", "spiral", "arrow", "smile", "bolt", "text", "heart", "star", "text", "smile", "text"];
  return kinds.map((kind, i) => ({
    kind,
    left: 4 + random() * 88,
    top: 6 + random() * 78,
    rotate: (random() - 0.5) * 50,
    size: 22 + random() * 18,
    color: ["#e83a78", "#3a6ff0", "#13502f", "#c47a00", "#7a3fd0"][i % 5],
    word: doodleWords[i % doodleWords.length],
  }));
})();

function Doodle({ kind, color, word }: { kind: DoodleKind; color: string; word: string }) {
  const stroke = { fill: "none", stroke: color, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "heart": return <svg viewBox="0 0 40 40"><path {...stroke} d="M20 34C6 24 4 14 11 9c4-3 8 0 9 4 1-4 5-7 9-4 7 5 5 15-9 25z" /></svg>;
    case "star": return <svg viewBox="0 0 40 40"><path {...stroke} d="m20 5 4.500 10 11 1-8.300 7.200 2.600 10.800L20 28l-9.800 6 2.600-10.800L4.500 16l11-1z" /></svg>;
    case "spiral": return <svg viewBox="0 0 40 40"><path {...stroke} d="M20 20c0-3 4-3 4 1s-6 6-9 1-1-12 6-12 12 8 8 15" /></svg>;
    case "arrow": return <svg viewBox="0 0 40 40"><path {...stroke} d="M5 28c8-14 18-16 29-10M27 11l8 7-9 5" /></svg>;
    case "smile": return <svg viewBox="0 0 40 40"><circle {...stroke} cx="20" cy="20" r="14" /><path {...stroke} d="M13 23c3 5 11 5 14 0" /><path {...stroke} d="M14 15v2M26 15v2" /></svg>;
    case "bolt": return <svg viewBox="0 0 40 40"><path {...stroke} d="M23 4 9 23h10l-3 13 15-21H21z" /></svg>;
    default: return <span className="doodle-word" style={{ color }}>{word}</span>;
  }
}

function SignatureWall() {
  const [selected, setSelected] = useState<Student | null>(null);
  const [round, setRound] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const noteTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(noteTimer.current), []);

  const open = (sig: (typeof signatures)[number]) => {
    if (sig.student) {
      playSfx("pop");
      setSelected(sig.student);
      return;
    }
    setNote(`${sig.name} — photo coming soon`);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), 2200);
  };

  return (
    <section className="experience signature-experience" aria-label="Signature Wall">
      <div className="signature-board">
        <div className="signature-head">
          <div className="signature-title">★ Signed by all {signatures.length} · CSE — A · 2023 — 2027 ★</div>
          <button type="button" className="signature-replay" onClick={() => { playSfx("flip"); setRound((value) => value + 1); }} aria-label="Write all the signatures again"><Icon name="shuffle" />Rewrite</button>
        </div>
        <div className="signature-wall" aria-label="Signatures of the whole class. Tap one to meet that person.">
          <div className="sig-doodles" aria-hidden="true">
            {doodles.map((doodle, i) => (
              <span key={i} className={`doodle doodle-${doodle.kind}`} style={{ left: `${doodle.left}%`, top: `${doodle.top}%`, rotate: `${doodle.rotate}deg`, width: doodle.kind === "text" ? "auto" : doodle.size * 1.6, animationDelay: `${1.2 + i * 0.25}s` }}>
                <Doodle kind={doodle.kind} color={doodle.color} word={doodle.word} />
              </span>
            ))}
          </div>
          {signatures.map((sig, index) => (
            <div
              className={`sig ${index < 5 ? "tip-below" : ""}`}
              key={`${sig.name}-${round}`}
              style={{
                "--len": sig.name.length,
                "--k": sig.font.k,
                "--ink": sig.ink,
                "--delay": `${index * 42}ms`,
                "--rot": `${sig.rotate}deg`,
                "--dx": `${sig.shiftX}%`,
                "--dy": `${sig.shiftY}%`,
                "--s": sig.scale,
                "--mark": sig.mark ?? "transparent",
              } as React.CSSProperties}
            >
              {sig.mark && <span className="sig-mark" aria-hidden="true" />}
              <span className="sig-name" style={{ fontFamily: `"${sig.font.family}", cursive` }}>{sig.name}</span>
              {sig.flourish >= 0 && (
                <svg className="sig-flourish" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d={flourishes[sig.flourish]} />
                </svg>
              )}
              <button type="button" className="sig-hit" onClick={() => open(sig)} aria-label={`${sig.name}'s signature${sig.student ? ". Open profile" : ""}`} />
              <span className="sig-tip" aria-hidden="true">
                {sig.student ? <img src={sig.student.image} alt="" draggable={false} /> : <i>?</i>}
                <b>{sig.name}</b>
              </span>
            </div>
          ))}
        </div>
        {note && <div className="sig-toast" role="status">{note}</div>}
      </div>
      {selected && <StudentReveal student={selected} onClose={() => setSelected(null)} onPick={setSelected} />}
    </section>
  );
}

function RadialNavigation({
  active,
  onChange,
  onAudioToggle,
  playing,
}: {
  active: Experience;
  onChange: (experience: Experience) => void;
  onAudioToggle: () => void;
  playing: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pitch, setPitch] = useState(60);
  const [tip, setTip] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // first visit: a little speech bubble points at the menu, once per session
  useEffect(() => {
    if (window.sessionStorage.getItem("cse-menu-tip")) return;
    const show = window.setTimeout(() => setTip(true), 1800);
    const hide = window.setTimeout(() => { setTip(false); window.sessionStorage.setItem("cse-menu-tip", "1"); }, 10500);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, []);

  useEffect(() => {
    const fit = () => setPitch(Math.max(46, Math.min(60, Math.floor((window.innerHeight - 112) / destinations.length))));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (!open) return;
      if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); return; }
      const items = itemRefs.current.filter((item): item is HTMLButtonElement => item !== null);
      const current = items.indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === "ArrowDown") { event.preventDefault(); items[(current + 1) % items.length]?.focus(); }
      else if (event.key === "ArrowUp") { event.preventDefault(); items[(current - 1 + items.length) % items.length]?.focus(); }
      else if (event.key === "Home") { event.preventDefault(); items[0]?.focus(); }
      else if (event.key === "End") { event.preventDefault(); items[items.length - 1]?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (open && navRef.current && !navRef.current.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  const choose = (destination: NavigationDestination) => {
    if (destination === "sound") {
      onAudioToggle();
      return;
    }
    setOpen(false);
    onChange(destination);
  };

  return (
    <div ref={navRef} className={`radial-nav ${open ? "open" : ""}`} style={{ "--item": `${Math.min(52, pitch - 8)}px` } as React.CSSProperties}>
      <div className="nav-scrim" aria-hidden="true" />
      {destinations.map((destination, index) => {
        const offsetY = (index + 1) * pitch + 10;
        const delay = open ? 70 + index * 48 : (destinations.length - 1 - index) * 26;
        return (
          <button
            key={destination.id}
            className={`radial-item ${active === destination.id ? "active" : ""} ${destination.id === "sound" && playing ? "sound-active" : ""}`}
            style={{ "--x": "0px", "--y": `${open ? offsetY : 0}px`, "--delay": `${delay}ms` } as React.CSSProperties}
            ref={(element) => { itemRefs.current[index] = element; }}
            onClick={() => choose(destination.id)}
            tabIndex={open ? 0 : -1}
            aria-label={destination.id === "sound" ? `${playing ? "Pause" : "Play"} soundtrack` : `Open ${destination.label}`}
          >
            <span className="destination-icon"><Icon name={destination.icon} /></span>
            {destination.id === "sound" && <small>{playing ? "ON" : "OFF"}</small>}
            <em>{destination.label}</em>
          </button>
        );
      })}
      {tip && !open && <div className="nav-tip" role="status">Tap Explore to look around!</div>}
      <button
        ref={triggerRef}
        className="radial-trigger"
        onClick={() => { playSfx("menu"); setTip(false); window.sessionStorage.setItem("cse-menu-tip", "1"); setOpen((value) => !value); }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={open ? "Close explore menu" : "Open explore menu"}
      >
        <span className="nav-orb-icon" aria-hidden="true"><Icon name={open ? "close" : "compass"} /></span>
        <span className="nav-orb-label" aria-hidden="true">{open ? "CLOSE" : "EXPLORE"}</span>
      </button>
    </div>
  );
}

const SONG_SRC = "/song/Dum%20Dare%20-%20SenSongsMp3.Co.mp3";

function AudioController({ toggleRef, onPlaybackChange, holdRef }: { toggleRef: React.MutableRefObject<() => void>; onPlaybackChange: (playing: boolean) => void; holdRef: React.MutableRefObject<{ hold: () => void; release: () => void }> }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const userPaused = useRef(false);
  const holding = useRef(false);
  const fadeFrame = useRef(0);
  const LEVEL = 0.4;

  const start = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;
    try {
      await audio.play();
      return true;
    } catch {
      return false;
    }
  }, []);

  const fade = useCallback((to: number, ms: number) => new Promise<void>((resolve) => {
    const audio = audioRef.current;
    if (!audio) { resolve(); return; }
    window.cancelAnimationFrame(fadeFrame.current);
    const from = audio.volume;
    const began = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - began) / ms);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) fadeFrame.current = window.requestAnimationFrame(step);
      else resolve();
    };
    fadeFrame.current = window.requestAnimationFrame(step);
  }), []);

  const fadeIn = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    if (await start()) void fade(LEVEL, 1000);
  }, [start, fade]);

  // Start the loop on load. Browsers block autoplay until the visitor interacts,
  // so if that fails, begin on the first tap/click/key press (unless they already switched it off).
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = LEVEL;
    let cancelled = false;
    const unlock = () => {
      if (cancelled || userPaused.current || holding.current) return;
      void start().then((ok) => { if (ok) detach(); });
    };
    const detach = () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
    void (holding.current ? Promise.resolve(false) : start()).then((ok) => {
      if (cancelled || ok) return;
      window.addEventListener("pointerdown", unlock);
      window.addEventListener("keydown", unlock);
      window.addEventListener("touchstart", unlock);
    });
    return () => { cancelled = true; detach(); window.cancelAnimationFrame(fadeFrame.current); };
  }, [start]);

  // While the morning roll call runs the song fades out; afterwards it fades back in (unless the visitor switched it off).
  useEffect(() => {
    holdRef.current = {
      hold: () => {
        holding.current = true;
        void fade(0, 600).then(() => { if (holding.current) audioRef.current?.pause(); });
      },
      release: () => {
        holding.current = false;
        if (!userPaused.current) void fadeIn();
      },
    };
    return () => { holdRef.current = { hold: () => {}, release: () => {} }; };
  }, [holdRef, fade, fadeIn]);

  useEffect(() => {
    toggleRef.current = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (audio.paused) {
        userPaused.current = false;
        sfxMuted = false;
        void fadeIn();
      } else {
        userPaused.current = true;
        sfxMuted = true;
        void fade(0, 450).then(() => audio.pause());
      }
    };
    return () => { toggleRef.current = () => {}; };
  }, [fade, fadeIn, toggleRef]);

  return (
    <audio
      className="soundtrack-audio"
      ref={audioRef}
      src={SONG_SRC}
      loop
      preload="auto"
      onPlay={() => onPlaybackChange(true)}
      onPause={() => onPlaybackChange(false)}
      onError={() => onPlaybackChange(false)}
    />
  );
}

export default function Page() {
  const [experience, setExperience] = useState<Experience>("intro");
  const [playing, setPlaying] = useState(false);
  const audioToggleRef = useRef<() => void>(() => {});
  const audioHoldRef = useRef<{ hold: () => void; release: () => void }>({ hold: () => {}, release: () => {} });
  const rollCallAudio = useCallback((active: boolean) => { if (active) audioHoldRef.current.hold(); else audioHoldRef.current.release(); }, []);
  const finishIntro = useCallback(() => setExperience("opening"), []);
  const updatePlayback = useCallback((value: boolean) => setPlaying(value), []);
  return (
    <>
      {(experience === "intro" || experience === "opening") && (
        <Landing intro={experience === "intro"} onIntroDone={finishIntro} onRollAudio={rollCallAudio} />
      )}
      {experience !== "intro" && (
        <>
          <RadialNavigation active={experience} onChange={setExperience} onAudioToggle={() => audioToggleRef.current()} playing={playing} />
          {experience === "people" && <People />}
          {experience === "hunt" && <NameHunt />}
          {experience === "puzzle" && <PhotoPuzzle />}
          {experience === "signature" && <SignatureWall />}
          {experience === "goodbye" && <Goodbye onBack={() => setExperience("opening")} />}
        </>
      )}
      <AudioController toggleRef={audioToggleRef} onPlaybackChange={updatePlayback} holdRef={audioHoldRef} />
    </>
  );
}
