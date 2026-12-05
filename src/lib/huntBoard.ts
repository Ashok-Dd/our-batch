type HuntWord = { label: string; word: string };

export type HuntBoard = { size: number; grid: string[][]; starts: Record<string, { r: number; c: number }> };

export type HuntLine = { r: number; c: number; dr: number; dc: number; k: number };

export type FoundLine = HuntLine & { label: string; color: string };

/** The words of a section's name hunt: each short name once, letters only. */
export function buildHuntWords(deskNames: string[]): HuntWord[] {
  const seen = new Set<string>();
  const words: HuntWord[] = [];
  for (const label of deskNames) {
    const word = label.toUpperCase().replace(/[^A-Z]/g, "");
    if (!word || seen.has(word)) continue;
    seen.add(word);
    words.push({ label, word });
  }
  return words;
}

const HUNT_DIRECTIONS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] as const;

function tryBuildHuntBoard(size: number, words: HuntWord[]): HuntBoard | null {
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(""));
  const starts: HuntBoard["starts"] = {};
  for (const { label, word } of words) {
    let best: { r: number; c: number; dr: number; dc: number; score: number } | null = null;
    for (const [dr, dc] of HUNT_DIRECTIONS) {
      for (let r = 0; r < size; r++) {
        const endR = r + dr * (word.length - 1);
        if (endR < 0 || endR >= size) continue;
        for (let c = 0; c < size; c++) {
          const endC = c + dc * (word.length - 1);
          if (endC < 0 || endC >= size) continue;
          let overlaps = 0;
          let fits = true;
          for (let i = 0; i < word.length; i++) {
            const cell = grid[r + dr * i][c + dc * i];
            if (!cell) continue;
            if (cell !== word[i]) { fits = false; break; }
            overlaps++;
          }
          if (!fits || overlaps === word.length) continue;
          const score = overlaps * 2 + Math.random() * 2.2;
          if (!best || score > best.score) best = { r, c, dr, dc, score };
        }
      }
    }
    if (!best) return null;
    for (let i = 0; i < word.length; i++) grid[best.r + best.dr * i][best.c + best.dc * i] = word[i];
    starts[label] = { r: best.r, c: best.c };
  }
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return { size, grid, starts };
}

export function buildHuntBoard(huntWords: HuntWord[]): HuntBoard {
  const words = [...huntWords].sort((a, b) => b.word.length - a.word.length);
  const letters = words.reduce((total, entry) => total + entry.word.length, 0);
  for (let size = Math.max(words[0].word.length, Math.ceil(Math.sqrt(letters * 0.85))); size < 60; size++) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const board = tryBuildHuntBoard(size, words);
      if (board) return board;
    }
  }
  throw new Error("Could not build the name hunt board");
}
