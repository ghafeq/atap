import type { ReactNode } from "react";

/** Spec: .claude/skills/motion-design/references/specs/move.md */
export interface MoveProps {
  /** Set by interaction. Move reads it and never changes it. */
  open: boolean;
  /** What shows in the page while closed. Its slot keeps its size while open. */
  card: ReactNode;
  /** What fills the screen while open. */
  detail: ReactNode;
  /**
   * `none` starts no motion. Use it for keyboard shortcuts and Escape.
   * If Move is already moving, it still turns back smoothly.
   * Default: `move`.
   */
  transition?: "move" | "none";
}

/**
 * Wraps a part that looks the same in the card and the detail, such as a
 * picture or title. It travels with the surface and never fades.
 */
export interface MoveSharedProps {
  /** Use the same name once in the card and once in the detail. */
  name: string;
  children: ReactNode;
}
