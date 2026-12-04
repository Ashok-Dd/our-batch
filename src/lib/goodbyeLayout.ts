// "MISS U", drawn as strokes (units are 5 wide by 6 tall); the photos are spaced evenly along them like beads.
type Pt = [number, number];

const letterStrokes: Record<string, { width: number; strokes: Pt[][] }> = {
  M: { width: 5, strokes: [[[0, 6], [0, 0], [2.5, 3.4], [5, 0], [5, 6]]] },
  I: { width: 3, strokes: [[[0, 0], [3, 0]], [[1.5, 0], [1.5, 6]], [[0, 6], [3, 6]]] },
  S: { width: 5, strokes: [[[5, 1.2], [4, 0], [1, 0], [0, 1.2], [0, 2.2], [1.2, 3], [3.8, 3], [5, 3.8], [5, 4.8], [4, 6], [1, 6], [0, 4.8]]] },
  U: { width: 5, strokes: [[[0, 0], [0, 4.8], [1.2, 6], [3.8, 6], [5, 4.8], [5, 0]]] },
};

const strokeLength = (points: Pt[]) => points.slice(1).reduce((sum, point, i) => sum + Math.hypot(point[0] - points[i][0], point[1] - points[i][1]), 0);

function pointAlong(points: Pt[], distance: number): Pt {
  let left = distance;
  for (let i = 0; i < points.length - 1; i++) {
    const length = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    if (left <= length || i === points.length - 2) {
      const t = length ? Math.min(1, left / length) : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t];
    }
    left -= length;
  }
  return points[0];
}

// total stroke length of M + I + S + S + U, in letter units
const WORD_LENGTH = ["M", "I", "S", "S", "U"].reduce((sum, ch) => sum + letterStrokes[ch].strokes.reduce((inner, stroke) => inner + strokeLength(stroke), 0), 0);

export function buildGoodbyeLayout(width: number, height: number, count: number) {
  // "MISS U": one row on wide screens, two rows ("MISS" over "U") on narrow ones
  const narrow = width < 700;
  const rowsOfLetters = narrow ? ["MISS", "U"] : ["MISS U"];
  const rowWidthOf = (text: string, letterGap: number, spaceGap: number) => [...text].reduce((total, ch, i) => total + (ch === " " ? spaceGap : letterStrokes[ch].width + (i < text.length - 1 && text[i + 1] !== " " ? letterGap : 0)), 0);

  // 1) size the photos as before…
  const baseLetterGap = narrow ? 2 : 2.8;
  const baseSpaceGap = 5.8;
  const baseRowGap = 3.4;
  const baseWidth = Math.max(...rowsOfLetters.map((text) => rowWidthOf(text, baseLetterGap, baseSpaceGap)));
  const baseHeight = rowsOfLetters.length * 6 + (rowsOfLetters.length - 1) * baseRowGap;
  const baseUnit = Math.min((width * 0.88) / baseWidth, (height * 0.35) / baseHeight);
  const size = Math.max(14, Math.min(70, baseUnit * (WORD_LENGTH / count) * (narrow ? 0.95 : 0.74)));
  // 2) …then pack them almost shoulder to shoulder, which shrinks the letters (the gaps between letters keep their size on screen)
  const unit = (size * (narrow ? 1.02 : 1.08) * count) / WORD_LENGTH;
  const shrink = unit / baseUnit;
  const letterGap = baseLetterGap / shrink;
  const spaceGap = baseSpaceGap / shrink;
  const rowGap = baseRowGap / shrink;
  const rowWidth = (text: string) => rowWidthOf(text, letterGap, spaceGap);
  const totalHeight = rowsOfLetters.length * 6 + (rowsOfLetters.length - 1) * rowGap;
  const blockTop = height * 0.3 - (totalHeight * unit) / 2;

  type Placed = { stroke: Pt[]; ox: number; oy: number; length: number };
  const placed: Placed[] = [];
  rowsOfLetters.forEach((text, rowIndex) => {
    let x = (width - rowWidth(text) * unit) / 2;
    const y = blockTop + rowIndex * (6 + rowGap) * unit;
    [...text].forEach((ch, i) => {
      if (ch === " ") { x += spaceGap * unit; return; }
      letterStrokes[ch].strokes.forEach((stroke) => placed.push({ stroke, ox: x, oy: y, length: strokeLength(stroke) }));
      x += (letterStrokes[ch].width + (i < text.length - 1 && text[i + 1] !== " " ? letterGap : 0)) * unit;
    });
  });

  // share the photos out along the strokes in proportion to their length (largest remainder, so none are left over)
  const total = placed.reduce((sum, item) => sum + item.length, 0);
  const exact = placed.map((item) => (item.length / total) * count);
  const counts = exact.map(Math.floor);
  let spare = count - counts.reduce((sum, value) => sum + value, 0);
  exact.map((value, i) => ({ i, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest).forEach(({ i }) => { if (spare-- > 0) counts[i]++; });
  const targets: Pt[] = [];
  placed.forEach((item, i) => {
    const m = counts[i];
    for (let k = 0; k < m; k++) {
      const [px, py] = pointAlong(item.stroke, m === 1 ? item.length / 2 : (item.length * k) / (m - 1));
      targets.push([item.ox + px * unit, item.oy + py * unit]);
    }
  });
  return { width, height, targets, size };
}
