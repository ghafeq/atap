import type { ReactNode } from "react";

/** A place in the frame. 0 is the left or top edge, 1 the right or bottom. */
export interface RevealOrigin {
  readonly x: number;
  readonly y: number;
}

interface RevealBaseProps {
  /** The new scene. */
  children: ReactNode;
  /** Set by interaction. Reveal reads it and never changes it. */
  revealed: boolean;
  /**
   * `none` starts no motion. Use it for keyboard shortcuts and Escape.
   * If Reveal is already moving, it still turns back smoothly.
   * Default: `reveal`.
   */
  transition?: "reveal" | "none";
  /** For layout only, such as the size of the frame. */
  className?: string;
}

/** CSS only. */
export interface RevealWipeProps extends RevealBaseProps {
  variant: "wipe";
  /** The scene that is there first. */
  from: ReactNode;
  /**
   * Where the circle starts. Default: the center. A new one counts from the
   * next time the circle is at rest.
   */
  origin?: RevealOrigin;
}

/** WebGL2, with a CSS fallback. */
export interface RevealDustProps extends RevealBaseProps {
  variant: "dust";
  /**
   * Address of the picture that breaks up. It is not a ReactNode, because
   * WebGL cannot draw page elements. Another site must allow it with CORS.
   */
  src: string;
  /** Text for screen readers. Use "" if the picture is only decoration. */
  alt: string;
}

/**
 * Spec: .claude/skills/motion-design/references/specs/reveal.md
 *
 * There is no "finished" callback, because motion never sets state.
 */
export type RevealProps = RevealWipeProps | RevealDustProps;
