"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AudioController } from "@/components/AudioController";
import { RadialNavigation } from "@/components/Navigation";
import { SectionProvider } from "@/components/SectionProvider";
import { SectionToggle } from "@/components/SectionToggle";
import { Gallery } from "@/components/gallery/Gallery";
import { Goodbye } from "@/components/goodbye/Goodbye";
import { NameHunt } from "@/components/hunt/NameHunt";
import { Landing } from "@/components/landing/Landing";
import { LoveNotes } from "@/components/love/LoveNotes";
import { People } from "@/components/people/People";
import { PhotoPuzzle } from "@/components/puzzle/PhotoPuzzle";
import { SignatureWall } from "@/components/signature/SignatureWall";
import { getSection } from "@/data/sections/build";
import type { SectionId } from "@/data/sections/types";
import type { Experience } from "@/types/experience";

export default function Page() {
  const [section, setSection] = useState<SectionId | null>(null);
  const [experience, setExperience] = useState<Experience>("intro");
  const [playing, setPlaying] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const audioToggleRef = useRef<() => void>(() => {});
  const audioHoldRef = useRef<{ hold: () => void; release: () => void }>({ hold: () => {}, release: () => {} });
  const rollCallAudio = useCallback((active: boolean) => { if (active) audioHoldRef.current.hold(); else audioHoldRef.current.release(); }, []);
  const finishIntro = useCallback(() => setExperience("opening"), []);
  const updatePlayback = useCallback((value: boolean) => setPlaying(value), []);

  // The chosen section comes from the link (?section=b), else from the last visit, else A.
  useEffect(() => {
    const fromLink = new URLSearchParams(window.location.search).get("section");
    const saved = fromLink ?? window.localStorage.getItem("cse-section");
    setSection(saved === "b" ? "b" : "a");
  }, []);

  // Switching sections starts the whole website over with the other section's people and memories.
  const switchSection = (next: SectionId) => {
    window.localStorage.setItem("cse-section", next);
    window.sessionStorage.removeItem("cse-rollcall");
    window.history.replaceState(null, "", `?section=${next}`);
    setExperience("intro");
    setSection(next);
  };

  if (!section) return null;
  return (
    <>
      <SectionProvider value={getSection(section)}>
      <div key={section} className="section-root">
      {(experience === "intro" || experience === "opening") && (
        <Landing intro={experience === "intro"} onIntroDone={finishIntro} onRollAudio={rollCallAudio} />
      )}
      {experience !== "intro" && (
        <>
          <RadialNavigation active={experience} onChange={setExperience} onAudioToggle={() => audioToggleRef.current()} playing={playing} onOpenChange={setMenuOpen} />
          {experience === "people" && <People />}
          {experience === "hunt" && <NameHunt />}
          {experience === "puzzle" && <PhotoPuzzle />}
          {experience === "gallery" && <Gallery />}
          {experience === "love" && <LoveNotes />}
          {experience === "signature" && <SignatureWall />}
          {experience === "goodbye" && <Goodbye onBack={() => setExperience("opening")} />}
        </>
      )}
      </div>
      {experience === "opening" && <SectionToggle section={section} onChange={switchSection} hidden={menuOpen} />}
      </SectionProvider>
      <AudioController toggleRef={audioToggleRef} onPlaybackChange={updatePlayback} holdRef={audioHoldRef} />
    </>
  );
}
