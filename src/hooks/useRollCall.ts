"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Student } from "@/types/student";
import { useSection } from "@/components/SectionProvider";
import { ringBell } from "@/lib/sfx";
import { speak } from "@/lib/speech";
import type { VoiceKind } from "@/lib/speech";

type RollPhase = "off" | "clock" | "bell" | "enter" | "greet" | "calling" | "finish" | "leave";

export type RollState = { phase: RollPhase; minute: number; index: number; step: "ask" | "reply" };

/** What Sir says for a roll number: its last two characters, so 23B91A0574 is "74" and 23B91A05B3 is "B 3". */
function spokenRoll(rollNumber: string) {
  const tail = rollNumber.slice(-2);
  return /^\d\d$/.test(tail) ? String(Number(tail)) : `${tail[0]} ${tail[1]}`;
}

const ROLL_OFF: RollState = { phase: "off", minute: 56, index: 0, step: "ask" };

interface RollCallOptions {
  paused: boolean;
  onRollAudio: (active: boolean) => void;
  followTo: (student: Student) => void;
  enableFollow: () => void;
  cancelFollow: () => void;
  onStart: () => void;
}

/**
 * The morning attendance: a clock ticks to 9:00, the bell rings, Sir walks in and calls roll numbers
 * 1 to the last roll number. Each student answers "Present sir!" (the few without a photo get "Absent").
 * It is a small state machine; each step waits for its spoken line, then moves on (and waits while a profile is open).
 */
export function useRollCall({ paused, onRollAudio, followTo, enableFollow, cancelFollow, onStart }: RollCallOptions) {
  const { rollList, seatOrder } = useSection();
  const [roll, setRoll] = useState<RollState>(ROLL_OFF);
  const [present, setPresent] = useState<Set<string>>(() => new Set());
  const [voiceOn, setVoiceOn] = useState(true);
  const [fast, setFast] = useState(false);
  const clearTicksTimer = useRef(0);

  const startRoll = useCallback((withClock: boolean) => {
    window.clearTimeout(clearTicksTimer.current);
    enableFollow();
    setPresent(new Set());
    onStart();
    setRoll(withClock ? { ...ROLL_OFF, phase: "clock" } : { ...ROLL_OFF, phase: "enter" });
  }, [enableFollow, onStart]);

  const stopRoll = useCallback(() => {
    cancelFollow();
    window.sessionStorage.setItem("cse-rollcall", "done");
    window.speechSynthesis?.cancel();
    setRoll(ROLL_OFF);
    setPresent(new Set());
  }, [cancelFollow]);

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
  const toggleFast = () => setFast((value) => !value);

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
        say(spokenRoll(entry.rollNumber), "sir", 300, () => {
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

  useEffect(() => () => window.clearTimeout(clearTicksTimer.current), []);

  return { roll, present, voiceOn, fast, toggleFast, toggleVoice, startRoll, stopRoll };
}
