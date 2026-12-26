/** The math behind Track. No DOM and no state here. */

/**
 * Turns a scroll place into a position: 0 is the first item, 1 the second.
 * `stops` is the scroll place of each item. In right-to-left rows they go down.
 */
export function positionAt(scroll: number, stops: readonly number[]): number {
  const direction = (stops.at(-1) ?? 0) < (stops[0] ?? 0) ? -1 : 1;
  const place = scroll * direction;
  for (let i = 0; i < stops.length - 1; i++) {
    const from = (stops[i] ?? 0) * direction;
    const to = (stops[i + 1] ?? 0) * direction;
    if (place <= from) return i;
    if (place < to) return i + (place - from) / (to - from);
  }
  return Math.max(stops.length - 1, 0);
}
