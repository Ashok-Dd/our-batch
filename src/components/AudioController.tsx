"use client";

import { useCallback, useEffect, useRef } from "react";
import { setSfxMuted } from "@/lib/sfx";

const SONG_SRC = "/song/Dum%20Dare%20-%20SenSongsMp3.Co.mp3";

export function AudioController({ toggleRef, onPlaybackChange, holdRef }: { toggleRef: React.MutableRefObject<() => void>; onPlaybackChange: (playing: boolean) => void; holdRef: React.MutableRefObject<{ hold: () => void; release: () => void }> }) {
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
        setSfxMuted(false);
        void fadeIn();
      } else {
        userPaused.current = true;
        setSfxMuted(true);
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
