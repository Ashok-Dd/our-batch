"use client";

import { playSfx } from "@/lib/sfx";
import type { SectionId } from "@/data/sections/types";

const OPTIONS: { id: SectionId; letter: string }[] = [{ id: "a", letter: "A" }, { id: "b", letter: "B" }];

/** The A | B switch: choosing a section reloads the whole website with that section's people and memories. */
export function SectionToggle({ section, onChange }: { section: SectionId; onChange: (section: SectionId) => void }) {
  return (
    <div className={`section-toggle is-${section}`} role="group" aria-label="Choose your section">
      <span className="section-toggle-pill" aria-hidden="true" />
      {OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          className={section === option.id ? "on" : ""}
          aria-pressed={section === option.id}
          aria-label={`Section ${option.letter}`}
          onClick={() => { if (section !== option.id) { playSfx("flip"); onChange(option.id); } }}
        >
          {option.letter}
        </button>
      ))}
    </div>
  );
}
