/* Where a tooltip stands. For use inside this folder only. */

export type Side = "top" | "bottom" | "start" | "end";

const OTHER = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
export type Edge = keyof typeof OTHER;

interface Box { left: number; top: number; width: number; height: number }

/** On the side you asked for, or on the other one if there is no room. It never leaves the window. */
export function place(trigger: Box, bubble: { width: number; height: number }, side: Side, gap: number, rtl: boolean, view: { width: number; height: number }) {
  const at: Record<Edge, { left: number; top: number }> = {
    top: { left: trigger.left + (trigger.width - bubble.width) / 2, top: trigger.top - gap - bubble.height },
    bottom: { left: trigger.left + (trigger.width - bubble.width) / 2, top: trigger.top + trigger.height + gap },
    left: { left: trigger.left - gap - bubble.width, top: trigger.top + (trigger.height - bubble.height) / 2 },
    right: { left: trigger.left + trigger.width + gap, top: trigger.top + (trigger.height - bubble.height) / 2 },
  };
  const fits = (edge: Edge) =>
    edge === "top" ? at.top.top >= gap
    : edge === "bottom" ? at.bottom.top + bubble.height <= view.height - gap
    : edge === "left" ? at.left.left >= gap
    : at.right.left + bubble.width <= view.width - gap;
  const wish: Edge = side === "start" ? (rtl ? "right" : "left") : side === "end" ? (rtl ? "left" : "right") : side;
  // A narrow phone has no room on either side, so it goes above or below.
  const edge = [wish, OTHER[wish], "top" as const, "bottom" as const].find(fits) ?? wish;
  const keep = (value: number, size: number, room: number) => Math.max(gap, Math.min(value, room - gap - size));
  const left = keep(at[edge].left, bubble.width, view.width);
  const top = keep(at[edge].top, bubble.height, view.height);
  // The arrow points at the middle of the button, also when the tooltip had to move aside. It keeps clear of the corners.
  const point = (middle: number, start: number, size: number) => Math.max(gap + 4, Math.min(middle - start, size - gap - 4));
  const arrow = edge === "top" || edge === "bottom"
    ? point(trigger.left + trigger.width / 2, left, bubble.width)
    : point(trigger.top + trigger.height / 2, top, bubble.height);
  return { edge, left, top, arrow };
}
