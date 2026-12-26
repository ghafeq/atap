import type { ReactNode, Ref } from "react";

/** Spec: .claude/skills/motion-design/references/specs/track.md */
export interface TrackProps {
  /** The items in the row. Each child is one item. */
  children: ReactNode;
  /** Set by interaction. Track reads it and never changes it. */
  selectedIndex: number;
  /**
   * The scrolling element. Interaction listens to its `scrollend` event, reads
   * `restingIndex(scroller)`, and then sets `selectedIndex`.
   */
  scrollerRef?: Ref<HTMLDivElement>;
  /**
   * Parts that move with the row, such as a timeline marker.
   * Their CSS can read `--track-position`: 0 is the first item, 1 the second.
   */
  linked?: ReactNode;
  /** Size of items that are not selected. Default: 1, which means no growth. */
  unselectedScale?: number;
  /**
   * `none` for arrow keys and Escape. The row then jumps.
   * On its way back to where it came from, it still turns around smoothly.
   * Default: `track`.
   */
  transition?: "track" | "none";
  /** For layout only. Set the gap between items with `--track-gap`. */
  className?: string;
}
