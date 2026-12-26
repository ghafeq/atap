/* Where an open list stands. Select and DatePicker use it. Not for use outside our components. */

interface Box { left: number; top: number; width: number; height: number }

/**
 * Under the field, or above it if there is more room. It never leaves the window: a long list scrolls.
 * `side`: it is open already, so it stays above (`true`) or under.
 */
export function placeList(field: Box, list: { width: number; height: number }, gap: number, atRight: boolean, view: { width: number; height: number }, side?: boolean) {
  const bottom = field.top + field.height;
  const under = view.height - bottom - 2 * gap;
  const over = field.top - 2 * gap;
  const up = side ?? (under < list.height && over > under);
  const room = Math.max(0, up ? over : under);
  const height = Math.min(list.height, room);
  const wish = atRight ? field.left + field.width - list.width : field.left;
  return {
    up, room,
    left: Math.max(gap, Math.min(wish, view.width - gap - list.width)),
    top: up ? field.top - gap - height : bottom + gap,
  };
}
