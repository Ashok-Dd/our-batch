import { students } from "@/data/students";
import type { Student } from "@/types/student";
import { mainName, signatureNames } from "@/data/names";
import { byRoll } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* The classroom: a draggable canvas with four columns of benches     */
/* ------------------------------------------------------------------ */
export const BENCH_W = 340;

export const BENCH_H = 164;

const BENCH_GAP = 62;

export const BENCH_PITCH = BENCH_H + BENCH_GAP;

export const COLS_TOP = 330;

export const COL_LEFTS = [150, 590, 1030, 1470];

export const WORLD_W = 1960;

export const WORLD_H = COLS_TOP + 6 * BENCH_PITCH + 90;

const girlsList = students.filter((student) => student.gender === "girl").sort(byRoll);

const boysList = students.filter((student) => student.gender === "boy").sort(byRoll);

const chunkThree = (list: Student[]) => {
  const out: Student[][] = [];
  for (let i = 0; i < list.length; i += 3) out.push(list.slice(i, i + 3));
  return out;
};

export const classCols = [
  { key: "g1", title: "Beauties", sub: "Column 1", tone: "#ff5d8f", benches: chunkThree(girlsList.slice(0, 15)) },
  { key: "g2", title: "Beauties", sub: "Column 2", tone: "#ff5d8f", benches: chunkThree(girlsList.slice(15)) },
  { key: "b1", title: "Heroes", sub: "Column 3", tone: "#4cc9f0", benches: chunkThree(boysList.slice(0, 18)) },
  { key: "b2", title: "Heroes", sub: "Column 4", tone: "#4cc9f0", benches: chunkThree(boysList.slice(18)) },
];

export const seatOrder: Student[] = classCols.flatMap((col) => col.benches.flat());

// Desk tags use the short main name from the signature list (it covers classmates whose profile still reads "Student 05xx").
export const deskName = (student: Student) => {
  const full = signatureNames[Number(student.rollNumber.slice(-4)) - 501];
  const label = full ? mainName(full) : student.name.trim().split(/\s+/)[0];
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export const seatMeta = new Map<string, { col: number; bench: number; seat: number }>();
classCols.forEach((col, colIndex) => col.benches.forEach((bench, benchIndex) => bench.forEach((student, seatIndex) => seatMeta.set(student.id, { col: colIndex, bench: benchIndex, seat: seatIndex }))));

// Sir calls roll numbers 1 to 73 in order; the few classmates without a photo yet answer from the HUD instead of a seat.
export const studentByRoll = new Map(students.map((student) => [student.rollNumber, student]));

export const rollList = Array.from({ length: 73 }, (_, i) => {
  const rollNumber = `23B91A05${String(i + 1).padStart(2, "0")}`;
  return { rollNumber, student: studentByRoll.get(rollNumber) };
});
