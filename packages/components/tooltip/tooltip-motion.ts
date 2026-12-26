/* How a tooltip grows out of its button, and leaves. For use inside this folder only. */

import { motionTime } from "../../motion/components/page-settings.ts";
import type { Edge } from "./place.ts";

const motion = (element: Element) => {
  const style = getComputedStyle(element);
  const read = (name: string) => style.getPropertyValue(`--motion-${name}`).trim();
  const time = (name: string) => motionTime(element, name);
  return { read, time, style };
};

export const stop = (bubble: Element) => {
  for (const animation of bubble.getAnimations?.() ?? []) animation.cancel();
};

/** Where the button is, seen from each side. */
const FROM: Record<Edge, [x: number, y: number]> = { top: [0, 1], bottom: [0, -1], left: [1, 0], right: [-1, 0] };

/** Fades in while it grows and moves away from its button. With reduced motion the tokens leave only the fade. */
export function growIn(bubble: HTMLElement, edge: Edge) {
  if (!bubble.animate) return;
  const { read, time, style } = motion(bubble);
  const [x, y] = FROM[edge];
  const way = read("distance-enter");
  // If it was just leaving, it turns back from where it is.
  const start = bubble.getAnimations().length > 0
    ? { opacity: style.opacity, transform: style.transform }
    : { opacity: 0, transform: `translate(calc(${x} * ${way}), calc(${y} * ${way})) scale(${read("scale-enter")})` };
  stop(bubble);
  bubble.animate([start, { opacity: 1, transform: "none" }], { duration: time("feedback"), easing: read("ease-enter") });
}

/** Back towards its button. */
export function shrinkOut(bubble: HTMLElement, done: () => void) {
  if (!bubble.animate) return done();
  const { read, time } = motion(bubble);
  // It stays unseen until `done` has taken it away.
  const leave = bubble.animate(
    { opacity: 0, transform: `scale(${read("scale-enter")})` },
    { duration: time("feedback-exit"), easing: read("ease-exit"), fill: "forwards" },
  );
  leave.onfinish = () => {
    done();
    stop(bubble);
  };
}
