import type { Spring } from "../tokens.ts";

/** The math behind Move. No DOM and no state here. Lengths are pixels. */

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface SpringState {
  readonly position: number;
  readonly velocity: number;
}

/** One millisecond steps, so the motion is the same at 60 Hz and 120 Hz. */
const STEP = 0.001;
/** After a long stall there is nothing left to see, so stop counting. */
const LONGEST_STALL = 1;

export function stepSpring(
  state: SpringState,
  target: number,
  seconds: number,
  { stiffness, damping, mass }: Spring,
): SpringState {
  let { position, velocity } = state;
  let left = Math.min(Math.max(seconds, 0), LONGEST_STALL);
  while (left > 0) {
    const dt = Math.min(STEP, left);
    velocity += ((stiffness * (target - position) - damping * velocity) / mass) * dt;
    position += velocity * dt;
    left -= dt;
  }
  return { position, velocity };
}

const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;

export interface SurfaceFrame {
  /** Screen position of the surface's own top left corner, before the crop. */
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  /** Cropped from the left and from the right, before scaling. */
  readonly cropX: number;
  /** Cropped from the bottom, before scaling. */
  readonly cropY: number;
  readonly radius: number;
  /** Width on screen, after the crop. */
  readonly width: number;
}

/**
 * The surface at `progress`: 0 is the card, 1 is the full screen.
 * It scales evenly and covers the box, so nothing is ever stretched.
 */
export function surfaceAt(
  progress: number,
  card: Box,
  cardRadius: number,
  screen: { readonly width: number; readonly height: number },
): SurfaceFrame {
  const width = Math.max(mix(card.width, screen.width, progress), 1);
  const height = Math.max(mix(card.height, screen.height, progress), 1);
  const scale = Math.max(width / screen.width, height / screen.height);
  const cropX = Math.max((screen.width - width / scale) / 2, 0);
  return {
    x: mix(card.x, 0, progress) - cropX * scale,
    y: mix(card.y, 0, progress),
    scale,
    cropX,
    cropY: Math.max(screen.height - height / scale, 0),
    radius: Math.max(mix(cardRadius, 0, progress), 0) / scale,
    width,
  };
}

/** The top corner where reading starts, and the height. */
export interface Anchor {
  readonly x: number;
  readonly y: number;
  readonly height: number;
}

/**
 * A shared part inside the moving surface. It undoes the surface's own scale,
 * so it goes straight from its place on the card to its place in the detail.
 * Size follows height: a title's box is often wider than its text.
 */
export function sharedAt(progress: number, inCard: Anchor, inDetail: Anchor, surface: SurfaceFrame) {
  return {
    x: (mix(inCard.x, inDetail.x, progress) - surface.x) / surface.scale - inDetail.x,
    y: (mix(inCard.y, inDetail.y, progress) - surface.y) / surface.scale - inDetail.y,
    scale: Math.max(mix(inCard.height, inDetail.height, progress), 0) / inDetail.height / surface.scale,
  };
}
