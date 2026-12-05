import { aspectOf } from "@/data/gallery";
import type { GalleryItem } from "@/data/gallery";
import { seededRandom } from "@/lib/utils";

/**
 * The memory wall is one tile that repeats forever in every direction. It is packed in rows, close together:
 * the pictures come in a random order with a few small sticky notes tucked in between (not next to every picture).
 * Each row wraps around the tile edge, so the loop is seamless and nothing overlaps.
 */
const FRAME_PAD = 14;
const LABEL_H = FRAME_PAD;
const GAP = 22;

/** every frame covers about the same area, so tall pictures are narrow and wide ones broad */
const mediaWidth = (aspect: number) => Math.round(Math.min(430, Math.max(190, Math.sqrt(84000 * aspect))));

export interface MemoryRect { x: number; y: number; w: number; h: number; mediaH: number; rot: number; delay: number }

const NOTE_TEXTS = [
  "Miss you already ♥",
  "Four years, one family",
  "Bye bye, best friends!",
  "Stay in touch, promise?",
  "Thank you for every laugh",
  "The last bench, forever",
  "See you at the top!",
  "Take care, always",
  "Remember the canteen days?",
  "You made this place home",
  "Goodbye is just see you later",
  "Keep smiling, always ☺",
  "Forever {tag}",
  "Never forget us ♥",
  "So proud of us!",
  "Come back soon, okay?",
];
const NOTE_COLORS = ["#fff1a8", "#ffc9dc", "#c9f2dc", "#cfeaff", "#ffd9b0"];
const NOTE_FONTS = ["Caveat", "Kalam", "Gloria Hallelujah", "Patrick Hand", "Shadows Into Light"];

export function buildMemoryWall(items: GalleryItem[], tag: string) {
  const random = seededRandom(2027);
  type Piece = { kind: "frame"; index: number; w: number; h: number; mediaH: number } | { kind: "note"; index: number; w: number; h: number };

  const frames: Piece[] = items.map((item, index) => {
    const aspect = aspectOf(item);
    const mw = mediaWidth(aspect);
    const mh = Math.round(mw / aspect);
    return { kind: "frame", index, w: mw + FRAME_PAD * 2, h: mh + FRAME_PAD + LABEL_H, mediaH: mh };
  });
  // a few small notes, spread evenly between the pictures (about one for every three of them)
  const noteCount = Math.max(2, Math.round(items.length / 3));
  const notePieces: Piece[] = Array.from({ length: noteCount }, (_, index) => { const size = 128 + Math.round(random() * 18); return { kind: "note", index, w: size, h: size }; });
  const after = new Map<number, Piece>(notePieces.map((note, k) => [Math.max(0, Math.floor(((k + 1) * frames.length) / (noteCount + 1)) - 1), note]));

  // a random order of the pictures with the notes tucked in
  const shuffled = [...frames].sort(() => random() - 0.5);
  const sequence: Piece[] = shuffled.flatMap((frame, i) => (after.has(i) ? [frame, after.get(i)!] : [frame]));

  // the tile is a little wider than tall, with room for about four or five pieces per row
  const area = sequence.reduce((total, piece) => total + (piece.w + GAP) * (piece.h + GAP), 0);
  const tileW = Math.max(1000, Math.round(Math.sqrt(area * 1.25)));

  const rows: Piece[][] = [];
  let row: Piece[] = [];
  let used = 0;
  for (const piece of sequence) {
    if (row.length && used + piece.w + (row.length + 1) * GAP > tileW) { rows.push(row); row = []; used = 0; }
    row.push(piece);
    used += piece.w;
  }
  if (row.length) rows.push(row);

  const rects: MemoryRect[] = new Array(items.length);
  const notes: { x: number; y: number; size: number; rot: number; text: string; color: string; font: string; delay: number }[] = [];
  let top = 40;
  let order = 0;
  for (const line of rows) {
    const tallest = Math.max(...line.map((piece) => piece.h));
    const rowH = tallest + 34;
    const width = line.reduce((total, piece) => total + piece.w, 0);
    const gap = Math.min((tileW - width) / line.length, GAP * 3);
    const shift = random() * tileW; // each row starts somewhere else, so the columns never line up
    let x = shift;
    for (const piece of line) {
      const px = Math.round(x % tileW);
      const py = Math.round(top + 10 + random() * (rowH - piece.h - 14));
      const rot = Math.round((random() - 0.5) * 140) / 10;
      const delay = 100 + order++ * 45;
      if (piece.kind === "frame") rects[piece.index] = { x: px, y: py, w: piece.w, h: piece.h, mediaH: piece.mediaH, rot, delay };
      else notes.push({ x: px, y: py, size: piece.w, rot, text: NOTE_TEXTS[piece.index % NOTE_TEXTS.length].replace("{tag}", tag), color: NOTE_COLORS[piece.index % NOTE_COLORS.length], font: NOTE_FONTS[Math.floor(random() * NOTE_FONTS.length)], delay });
      x += piece.w + gap;
    }
    top += rowH;
  }
  const tileH = Math.round(top + 10);

  // little floating doodles for depth (they repeat with the tile too)
  const glyphs = ["✦", "★", "♥", "✧", "✿"];
  const decor = Array.from({ length: Math.max(10, Math.round((tileW * tileH) / 260000)) }, (_, i) => ({
    glyph: glyphs[i % glyphs.length],
    x: Math.round(random() * tileW),
    y: Math.round(random() * tileH),
    size: 18 + Math.round(random() * 26),
    delay: -random() * 8,
    duration: 5 + random() * 5,
  }));
  return { rects, notes, decor, width: tileW, height: tileH };
}
