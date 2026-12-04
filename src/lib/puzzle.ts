/* ------------------------------------------------------------------ */
/* Photo puzzle                                                       */
/* ------------------------------------------------------------------ */
export const PUZZLE_SIZES = [3, 4, 5] as const;

export function shuffledTiles(size: number): number[] {
  const total = size * size;
  const tiles = Array.from({ length: total }, (_, index) => index);
  do {
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
  } while (tiles.every((tile, index) => tile === index));
  return tiles;
}

// Sliding mode: start from the finished picture and make random legal moves, so every board can be solved.
export function slideTiles(size: number): number[] {
  const total = size * size;
  const tiles = Array.from({ length: total }, (_, index) => index);
  let blank = total - 1;
  let previous = -1;
  do {
    for (let step = 0; step < size * size * 14; step++) {
      const row = Math.floor(blank / size);
      const col = blank % size;
      const options = [row > 0 ? blank - size : -1, row < size - 1 ? blank + size : -1, col > 0 ? blank - 1 : -1, col < size - 1 ? blank + 1 : -1].filter((pos) => pos >= 0 && pos !== previous);
      const target = options[Math.floor(Math.random() * options.length)];
      [tiles[blank], tiles[target]] = [tiles[target], tiles[blank]];
      previous = blank;
      blank = target;
    }
  } while (tiles.every((tile, index) => tile === index));
  return tiles;
}
