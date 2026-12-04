"use client";

import { useCallback, useEffect, useState } from "react";

/** The opening's clock: the coin swells, the title lifts off it, then the classroom takes over. */
export function useIntroTimeline({ intro, onIntroDone }: { intro: boolean; onIntroDone: () => void }) {
  const [swell, setSwell] = useState(false);
  const [lift, setLift] = useState(false);

  useEffect(() => {
    if (!intro) return;
    setSwell(false);
    const swellTimer = window.setTimeout(() => setSwell(true), 5300);
    const liftTimer = window.setTimeout(() => setLift(true), 6150);
    const doneTimer = window.setTimeout(onIntroDone, 6900);
    return () => {
      window.clearTimeout(swellTimer);
      window.clearTimeout(liftTimer);
      window.clearTimeout(doneTimer);
    };
  }, [intro, onIntroDone]);

  const skipIntro = useCallback(() => {
    setSwell(true);
    onIntroDone();
  }, [onIntroDone]);

  return { swell, lift, skipIntro };
}
