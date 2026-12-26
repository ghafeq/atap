import type { ReactNode } from "react";

interface SequenceBaseProps {
  /**
   * Set by interaction, only when the work is really finished.
   * Sequence reads it and never changes it.
   */
  done: boolean;
  /**
   * `none` for Escape, and for a page that loads already finished.
   * Midway, Sequence still turns back from where it is. At rest, `none` is instant.
   * Default: `sequence`.
   */
  transition?: "sequence" | "none";
  /** For layout only, such as the gap between the parts. */
  className?: string;
}

export interface SequenceSuccessProps extends SequenceBaseProps {
  variant: "success";
  /**
   * The badge shape without its tick. Sequence draws the tick on top.
   * Set the tick color with the CSS variable `--sequence-tick`.
   */
  badge: ReactNode;
  message: ReactNode;
  /**
   * One light sweep across the badge, for rare moments. Default: false.
   * It is cropped to a circle. For another shape, set `--sequence-badge-radius`.
   * Set its color with `--sequence-light`.
   */
  sweep?: boolean;
}

export interface SequenceRevealProps extends SequenceBaseProps {
  variant: "reveal";
  /** Stays on screen the whole time and moves to its new place. */
  object: ReactNode;
  /** Text shown while waiting. */
  waiting: ReactNode;
  /** Appears when `done` is true. */
  details: ReactNode;
}

/**
 * Spec: .claude/skills/motion-design/references/specs/sequence.md
 *
 * There is no "finished" callback, because motion never sets state.
 */
export type SequenceProps = SequenceSuccessProps | SequenceRevealProps;
