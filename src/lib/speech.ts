export type VoiceKind = "sir" | "girl" | "boy";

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
export function speak(text: string, kind: VoiceKind, enabled: boolean, ms: number, waitForSpeech: boolean, boost = 1): Promise<void> {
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
