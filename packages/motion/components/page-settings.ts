/** Settings that TypeScript motion reads from the page. CSS motion gets them from the tokens. */

/** True for the system setting, or for `data-reduced-motion="true"` on a parent. */
export const prefersReducedMotion = (element: Element): boolean =>
  (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false) ||
  element.closest('[data-reduced-motion="true"]') !== null;

/**
 * How many times longer springs and WebGL take. For slow playback while checking motion:
 * set `--motion-time-scale` on a parent. 10 is ten times slower, 0 skips the motion.
 * Without it, they run at their normal speed.
 */
export function timeScale(element: Element): number {
  const value = getComputedStyle(element).getPropertyValue("--motion-time-scale").trim();
  const time = Number(value);
  return value !== "" && Number.isFinite(time) && time >= 0 ? time : 1;
}

/**
 * The milliseconds of a duration token right here, such as `move` or `feedback-exit`. So motion in TypeScript follows
 * reduced motion and slow playback too. 0 means: do not move. Never read or write the time in another way.
 */
export function motionTime(element: Element, name: string): number {
  const value = getComputedStyle(element).getPropertyValue(`--motion-duration-${name}`).trim();
  return Number.parseFloat(value) * (value.endsWith("ms") ? 1 : 1000) || 0;
}
