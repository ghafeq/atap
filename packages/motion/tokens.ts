/**
 * Motion tokens. Keep in step with tokens.css: `npm test` fails if they differ.
 * The raw scale is in tokens.css. Every value here must be on it.
 * Reasons and sources: .claude/skills/motion-design/references/rules.md
 */

type CubicBezier = readonly [x1: number, y1: number, x2: number, y2: number];

export interface Spring {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
}

/** Milliseconds. */
export const duration = {
  none: 0,
  /** Press, tooltip, icon change, Skeleton to content. */
  feedback: 120,
  popup: 180,
  move: 240,
  panel: 280,
  /** A pressed control comes back, with a bounce. It works all the time. */
  bounce: 460,
  /** One turn of the Loader. */
  spin: 800,
  /** One round of a Skeleton group that moves. */
  wait: 1600,
  /** One full round of Loop. Nobody waits for it, so it may be long. */
  loop: 12000,
  feedbackExit: 100,
  popupExit: 140,
  panelExit: 220,
} as const satisfies Record<string, number>;

export const ease = {
  enter: [0.23, 1, 0.32, 1],
  exit: [0.23, 1, 0.32, 1],
  move: [0.77, 0, 0.175, 1],
  /** The same speed all the time. Only for the Loader, Skeleton and Loop. */
  steady: [0, 0, 1, 1],
} as const satisfies Record<string, CubicBezier>;

export const scale = {
  /** Pressed: a button with words. All three give about 3px at each side. */
  press: 0.94,
  /** Pressed: a square button with only an icon. */
  pressSmall: 0.86,
  /** Pressed: a button as wide as a phone. */
  pressWide: 0.98,
  enter: 0.95,
  pop: 0.6,
  /** The words under the pointer, such as in Tabs. */
  near: 1.08,
  /** The same, for an icon without words. */
  nearIcon: 1.32,
} as const satisfies Record<string, number>;

/** Pixels. */
export const distance = {
  enter: 8,
  exit: 4,
} as const satisfies Record<string, number>;

/** Pixels. */
export const blur = {
  swap: 2,
  exit: 4,
} as const satisfies Record<string, number>;

/** Milliseconds. */
export const stagger = {
  step: 40,
  max: 160,
} as const satisfies Record<string, number>;

/** The values that change when the user asks for reduced motion. */
export const reducedMotion = {
  duration: { move: 0, bounce: 0, spin: 0, wait: 0, loop: 0 },
  scale: { press: 1, pressSmall: 1, pressWide: 1, enter: 1, pop: 1, near: 1, nearIcon: 1 },
  distance: { enter: 0, exit: 0 },
  blur: { swap: 0, exit: 0 },
  stagger: { step: 0, max: 0 },
} as const satisfies {
  duration: Partial<Record<DurationToken, number>>;
  scale: Record<keyof typeof scale, number>;
  distance: Record<keyof typeof distance, number>;
  blur: Record<keyof typeof blur, number>;
  stagger: Record<keyof typeof stagger, number>;
};

/** TypeScript only, except `bounce`: CSS has no spring type. */
export const spring = {
  /** An object comes to rest after a state change. No overshoot. */
  settle: { stiffness: 200, damping: 28, mass: 1 },
  /** An object is let go after a flick. Start it at the finger's velocity. */
  flick: { stiffness: 300, damping: 26, mass: 1 },
  /** A pressed control is let go. It goes 40% too far, then settles. In CSS: `--motion-ease-bounce`. */
  bounce: { stiffness: 650, damping: 14.3, mass: 1 },
} as const satisfies Record<string, Spring>;

/** A spring that overshoots, as a CSS `linear()` curve that ends after `ms`. */
export function springCurve({ stiffness, damping, mass }: Spring, ms: number, steps = 23): string {
  const decay = damping / (2 * mass);
  const turn = Math.sqrt(stiffness / mass - decay ** 2);
  const at = (t: number) => 1 - Math.exp(-decay * t) * (Math.cos(turn * t) + (decay / turn) * Math.sin(turn * t));
  const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : Number(at((i / steps) * (ms / 1000)).toFixed(3))));
  return `linear(${points.join(", ")})`;
}

/** Speed that covers 99% of the way to the target in `ms`. */
const speedFor = (ms: number): number => Math.log(100) / (ms / 1000);

/**
 * TypeScript only. How fast a WebGL uniform follows its target, per second.
 * Each frame, with `dt` in seconds:
 *   value += (target - value) * (1 - Math.exp(-speed * dt))
 * This gives the same motion at 60 Hz and 120 Hz.
 * Reduced motion: set moving uniforms straight to their target.
 */
export const webglSpeed = {
  feedback: speedFor(duration.feedback),
  popup: speedFor(duration.popup),
  move: speedFor(duration.move),
  panel: speedFor(duration.panel),
} as const satisfies Record<string, number>;

/**
 * TypeScript only. Pixels. For the dust in Reveal.
 * `grain`: the side of one square grain. `drift`: the farthest a grain can travel.
 */
export const dust = {
  grain: 4,
  drift: 96,
} as const satisfies Record<string, number>;

export type DurationToken = keyof typeof duration;
export type EaseToken = keyof typeof ease;
export type SpringToken = keyof typeof spring;
export type WebglSpeedToken = keyof typeof webglSpeed;
