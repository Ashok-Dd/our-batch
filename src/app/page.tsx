"use client";

import { useCallback, useRef, useState } from "react";
import { AudioController } from "@/components/AudioController";
import { RadialNavigation } from "@/components/Navigation";
import { Goodbye } from "@/components/goodbye/Goodbye";
import { NameHunt } from "@/components/hunt/NameHunt";
import { Landing } from "@/components/landing/Landing";
import { People } from "@/components/people/People";
import { PhotoPuzzle } from "@/components/puzzle/PhotoPuzzle";
import { SignatureWall } from "@/components/signature/SignatureWall";
import type { Experience } from "@/types/experience";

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
