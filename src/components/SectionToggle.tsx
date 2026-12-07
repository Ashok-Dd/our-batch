"use client";

import { playSfx } from "@/lib/sfx";
import type { SectionId } from "@/data/sections/types";

const OPTIONS: { id: SectionId; letter: string }[] = [{ id: "a", letter: "A" }, { id: "b", letter: "B" }];

/** The A | B switch: choosing a section reloads the whole website with that section's people and memories. */
export function SectionToggle({ section, onChange, hidden = false }: { section: SectionId; onChange: (section: SectionId) => void; hidden?: boolean }) {
  return (
    <div className={`section-toggle is-${section} ${hidden ? "is-hidden" : ""}`} role="group" aria-label="Choose your section" aria-hidden={hidden || undefined}>
      <span className="section-toggle-pill" aria-hidden="true" />
      {OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          className={section === option.id ? "on" : ""}
          aria-pressed={section === option.id}
          tabIndex={hidden ? -1 : 0}
          aria-label={`Section ${option.letter}`}
          onClick={() => { if (section !== option.id) { playSfx("flip"); onChange(option.id); } }}
        >
          {option.letter}
        </button>
      ))}
    </div>
  );
}
