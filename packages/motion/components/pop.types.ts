import type { ReactNode } from "react";

/**
 * How the items arrive and leave.
 * - `stagger`: one after another. For a first, rare entrance.
 * - `together`: all at once.
 * - `none`: no motion, in or out. For keyboard shortcuts and frequent actions.
 *
 * This is how the items start from rest. If they are still moving, they turn
 * back together from where they are, whatever this says.
 */
export type PopTransition = "stagger" | "together" | "none";

interface PopBaseProps {
  /** The items. Each child is one item. Keep them mounted while hidden. */
  children: ReactNode;
  /** Set by interaction. Pop reads it and never changes it. */
  shown: boolean;
  /** Default: `stagger`. */
  transition?: PopTransition;
  /** For layout only, such as the gap or wrapping of the row. */
  className?: string;
}

interface PopInPlaceProps extends PopBaseProps {
  /** Items grow where they are. This is the default. */
  layout?: "in-place";
  itemGap?: never;
}

interface PopSpreadProps extends PopBaseProps {
  /** Items travel out from the center of a single row. */
  layout: "spread";
  /** Pixels between the centers of two neighbors at rest. */
  itemGap: number;
}

/**
 * Spec: .claude/skills/motion-design/references/specs/pop.md
 *
 * There is no "finished" callback, because motion never sets state.
 */
export type PopProps = PopInPlaceProps | PopSpreadProps;
