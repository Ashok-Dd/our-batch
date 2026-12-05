import { buildDoodles } from "@/components/signature/signatureData";
import { signatureNameStyles } from "@/data/sections/signatureStyles";
import { buildHuntWords } from "@/lib/huntBoard";
import { sectionA } from "@/data/sections/a";
import { sectionB } from "@/data/sections/b";
import type { SectionDef, SectionId } from "@/data/sections/types";
import { toonColors } from "@/lib/theme";
import { byRoll } from "@/lib/utils";
import type { Student } from "@/types/student";

/* ------------------------------------------------------------------ */
/* Turns a section's raw data into everything the screens need.        */
/* The layout numbers below are shared by all sections.                */
/* ------------------------------------------------------------------ */
export const BENCH_W = 340;
export const BENCH_H = 164;
export const BENCH_PITCH = BENCH_H + 62;
export const COLS_TOP = 330;
export const COL_LEFTS = [150, 590, 1030, 1470];
export const WORLD_W = 1960;

/** A cartoon portrait (the first letter on a candy colour), used until a real photo is added. */
function avatar(name: string, index: number) {
  const color = toonColors[index % toonColors.length];
  const letter = (name.trim()[0] ?? "?").toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${color}"/><circle cx="60" cy="48" r="22" fill="#fff6e3" opacity=".55"/><path d="M16 120c2-30 22-44 44-44s42 14 44 44z" fill="#fff6e3" opacity=".55"/><text x="60" y="76" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="800" font-size="58" fill="#1b1035">${letter}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const chunkThree = (list: Student[]) => {
  const out: Student[][] = [];
  for (let i = 0; i < list.length; i += 3) out.push(list.slice(i, i + 3));
  return out;
};

/** Half of a group's benches go in the first column, the rest in the second. */
const splitAt = (count: number) => Math.ceil(Math.ceil(count / 3) / 2) * 3;

function build(def: SectionDef) {
  const students: Student[] = def.students.map((student, i) => ({ ...student, image: student.image ?? avatar(student.name, i), hasPhoto: Boolean(student.image) }));
  // Only classmates with a photo sit on the benches; the others are marked absent in class (they still appear in Our People).
  const seated = students.filter((student) => student.hasPhoto);
  const girls = seated.filter((student) => student.gender === "girl").sort(byRoll);
  const boys = seated.filter((student) => student.gender === "boy").sort(byRoll);
  const girlsSplit = splitAt(girls.length);
  const boysSplit = splitAt(boys.length);

  const classCols = [
    { key: "g1", title: "Beauties", sub: "Column 1", tone: "#ff5d8f", benches: chunkThree(girls.slice(0, girlsSplit)) },
    { key: "g2", title: "Beauties", sub: "Column 2", tone: "#ff5d8f", benches: chunkThree(girls.slice(girlsSplit)) },
    { key: "b1", title: "Heroes", sub: "Column 3", tone: "#4cc9f0", benches: chunkThree(boys.slice(0, boysSplit)) },
    { key: "b2", title: "Heroes", sub: "Column 4", tone: "#4cc9f0", benches: chunkThree(boys.slice(boysSplit)) },
  ];
  const seatOrder = classCols.flatMap((col) => col.benches.flat());
  const seatMeta = new Map<string, { col: number; bench: number; seat: number }>();
  classCols.forEach((col, colIndex) => col.benches.forEach((bench, benchIndex) => bench.forEach((student, seatIndex) => seatMeta.set(student.id, { col: colIndex, bench: benchIndex, seat: seatIndex }))));

  const studentByRoll = new Map(students.map((student) => [student.rollNumber, student]));
  const seatedByRoll = new Map(seated.map((student) => [student.rollNumber, student]));
  const rollList = def.rollNumbers.map((rollNumber) => ({ rollNumber, student: seatedByRoll.get(rollNumber) }));

  const deskByRoll = new Map(def.roster.map((entry) => [entry.rollNumber, entry.desk]));
  const deskName = (student: Student) => {
    const label = deskByRoll.get(student.rollNumber) ?? student.name.trim().split(/\s+/)[0];
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  const maxBenches = Math.max(...classCols.map((col) => col.benches.length));
  return {
    id: def.id,
    letter: def.letter,
    /** "CSE — A" */
    title: `CSE — ${def.letter}`,
    students,
    classCols,
    seatOrder,
    seatMeta,
    studentByRoll,
    rollList,
    deskName,
    gallery: def.gallery,
    worldHeight: COLS_TOP + maxBenches * BENCH_PITCH + 90,
    huntWords: buildHuntWords(def.roster.map((entry) => entry.desk)),
    doodles: buildDoodles(`CSE-${def.letter}`),
    signatures: signatureNameStyles(def.roster, studentByRoll),
  };
}

export type SectionData = ReturnType<typeof build>;

const defs: Record<SectionId, SectionDef> = { a: sectionA, b: sectionB };
const cache = new Map<SectionId, SectionData>();

export function getSection(id: SectionId): SectionData {
  let data = cache.get(id);
  if (!data) { data = build(defs[id]); cache.set(id, data); }
  return data;
}
