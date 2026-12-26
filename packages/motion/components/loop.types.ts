import type { ReactNode } from "react";

/** Spec: .claude/skills/motion-design/references/specs/loop.md */
export interface LoopProps {
  /**
   * True only while work goes on. Set by interaction.
   * Loop reads it and never changes it.
   */
  active: boolean;
  /**
   * The user paused the motion. Set by interaction, which must offer a pause
   * for any loop that starts by itself and lasts more than five seconds.
   * Default: false.
   */
  paused?: boolean;
  /**
   * Three colors that flow into each other. Any CSS color works, also
   * `var(--token)`, and they follow the theme. They are never see-through.
   * A color the browser cannot read becomes gray.
   */
  colors: readonly [string, string, string];
  /** Something on top that stays still, such as an icon. */
  children?: ReactNode;
  /** For the size and shape, such as the width and the corner radius. */
  className?: string;
}
