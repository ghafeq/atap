/* The shape around chosen days, as one outline. Days count from the first one in the grid, 7 in each row. */

/** A stretch of days in one row. `row` can lie between two rows while it moves. */
export interface Bar {
  row: number;
  from: number;
  to: number;
}

export interface Grid {
  width: number;
  rowHeight: number;
  /** From the top of one row to the top of the next. */
  pitch: number;
  radius: number;
}

/** One bar in each week. The end is not in it: day 3 alone is from 3 to 4. */
export function barsOf(from: number, to: number): Bar[] {
  const bars: Bar[] = [];
  for (let row = Math.floor(from / 7); row * 7 < to; row++) {
    const bar = { row, from: Math.max(from - row * 7, 0), to: Math.min(to - row * 7, 7) };
    if (bar.to - bar.from > 0.001) bars.push(bar);
  }
  return bars;
}

type Point = [x: number, y: number];
const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
const round = (value: number) => Math.round(value * 100) / 100;

/** The outline of bars that lie under each other and touch. */
function corners(bars: { left: number; right: number; top: number; bottom: number }[]): Point[] {
  const right: Point[] = [];
  const left: Point[] = [];
  bars.forEach((bar, index) => {
    const above = bars[index - 1];
    if (!above) {
      right.push([bar.right, bar.top]);
      left.push([bar.left, bar.top]);
      return;
    }
    // The space between two rows belongs to the shape only where both rows have it.
    if (!near(above.right, bar.right)) {
      const y = bar.right > above.right ? bar.top : above.bottom;
      right.push([above.right, y], [bar.right, y]);
    }
    if (!near(above.left, bar.left)) {
      const y = bar.left < above.left ? bar.top : above.bottom;
      left.push([above.left, y], [bar.left, y]);
    }
  });
  const last = bars[bars.length - 1];
  if (last) {
    right.push([last.right, last.bottom]);
    left.push([last.left, last.bottom]);
  }
  return [...right, ...left.reverse()];
}

/** Every corner gets the radius, also the ones that go inwards. Less where an edge is too short for it. */
function rounded(points: Point[], radius: number) {
  const size = points.length;
  return points.map((point, index) => {
    const before = points[(index + size - 1) % size]!;
    const after = points[(index + 1) % size]!;
    const toBefore = Math.hypot(before[0] - point[0], before[1] - point[1]);
    const toAfter = Math.hypot(after[0] - point[0], after[1] - point[1]);
    const r = Math.min(radius, toBefore / 2, toAfter / 2);
    const on = (other: Point, length: number) =>
      `${round(point[0] + ((other[0] - point[0]) * r) / (length || 1))} ${round(point[1] + ((other[1] - point[1]) * r) / (length || 1))}`;
    const turn = (point[0] - before[0]) * (after[1] - point[1]) - (point[1] - before[1]) * (after[0] - point[0]);
    return `${index ? "L" : "M"}${on(before, toBefore)}A${round(r)} ${round(r)} 0 0 ${turn > 0 ? 1 : 0} ${on(after, toAfter)}`;
  }).join("") + "Z";
}

/** The path for `clip-path`. `scale` makes the shape smaller around its middle, for the moment it appears. */
export function outline(bars: Bar[], { width, rowHeight, pitch, radius }: Grid, scale = 1): string {
  const column = width / 7;
  const boxes = bars.map((bar) => {
    const x = ((1 - scale) * (bar.to - bar.from) * column) / 2;
    const y = ((1 - scale) * rowHeight) / 2;
    const top = bar.row * pitch;
    return { left: bar.from * column + x, right: bar.to * column - x, top: top + y, bottom: top + rowHeight - y };
  });
  // Saturday to Monday, in a week that starts on Monday: two parts that do not touch.
  const parts: (typeof boxes)[] = [];
  for (const box of boxes) {
    const part = parts[parts.length - 1];
    const above = part?.[part.length - 1];
    if (part && above && box.left < above.right - 0.01 && above.left < box.right - 0.01) part.push(box);
    else parts.push([box]);
  }
  return parts.map((part) => rounded(corners(part), radius)).join("");
}
