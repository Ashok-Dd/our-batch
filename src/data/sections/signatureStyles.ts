import type { RosterEntry } from "@/data/sections/types";
import { seededRandom } from "@/lib/utils";
import type { Student } from "@/types/student";

/* Pen styles for the signature wall: every name gets its own handwriting, ink and slant (the same every visit). */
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

export const flourishes = [
  "M2 14 C 25 3, 55 19, 98 6",
  "M3 11 C 30 19, 62 1, 97 12 S 66 18 38 15",
  "M2 8 C 40 19, 70 2, 98 10",
];

export function signatureNameStyles(roster: RosterEntry[], studentByRoll: Map<string, Student>) {
  return roster.map((entry, index) => {
    const random = seededRandom(index * 97 + 13);
    const font = penFonts[Math.floor(random() * penFonts.length)];
    return {
      name: entry.signature,
      font,
      ink: penInks[Math.floor(random() * penInks.length)],
      rotate: (random() - 0.5) * 12,
      shiftX: (random() - 0.5) * 12,
      shiftY: (random() - 0.5) * 10,
      scale: 0.88 + random() * 0.18,
      flourish: random() < 0.28 ? Math.floor(random() * flourishes.length) : -1,
      mark: random() < 0.22 ? ["#ffe566", "#ffb3cc", "#a8f0d0", "#b8e6ff"][Math.floor(random() * 4)] : null,
      student: studentByRoll.get(entry.rollNumber),
    };
  });
}
