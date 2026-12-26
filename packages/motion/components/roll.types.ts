import type { ReactNode } from "react";

/** `up`: the new part comes from below. `down`: it comes from above. */
export type RollDirection = "up" | "down";

interface RollBaseProps {
  /**
   * Set by interaction: `up` when the value goes up, `down` when it goes down.
   * Roll reads it when the value changes.
   */
  direction: RollDirection;
  /**
   * `none` for real keyboards, frequent changes and Escape. Read only when the value changes.
   * If the old value comes back while it is still leaving, Roll turns back, even with `none`.
   * Default: `roll`.
   */
  transition?: "roll" | "none";
}

export interface RollDigitsProps extends RollBaseProps {
  variant: "digits";
  /** The formatted text to show, such as "$1,250". */
  value: string;
  /**
   * How to match old and new characters.
   * `start` for typing, `end` for totals. Default: `end`.
   */
  align?: "start" | "end";
}

export interface RollItemProps extends RollBaseProps {
  variant: "item";
  /** Names the current item. Roll turns when it changes. */
  itemKey: string;
  /** The current item, such as a flag. */
  children: ReactNode;
}

/**
 * Spec: .claude/skills/motion-design/references/specs/roll.md
 *
 * There is no "finished" callback, because motion never sets state.
 */
export type RollProps = RollDigitsProps | RollItemProps;
