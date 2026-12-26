import { rem } from "./rem.ts";
import type { SkeletonProps } from "./skeleton-box.tsx";
import "./skeleton.css";

/** Our text styles, without `font-`. */
export type SkeletonTextSize =
  | "heading-xlarge" | "heading-large" | "heading-medium" | "heading-small"
  | "body-large" | "body" | "body-small"
  | "value-large" | "value";

export interface SkeletonTextProps extends SkeletonProps {
  /** The style of the text it replaces. Default: `body`. */
  size?: SkeletonTextSize;
  /** How many lines the text will have. With more than one, the last is shorter. Default: 1. */
  lines?: number;
  /** As in SkeletonBox. Default: the full width. */
  maxWidth?: number | string;
}

/** The place of text. It is exactly as high as the text, so nothing jumps. Guide: skeleton.md */
export function SkeletonText({ size = "body", lines = 1, maxWidth, className, ...rest }: SkeletonTextProps) {
  return (
    <div
      {...rest}
      className={`skeleton-text font-${size}${className ? ` ${className}` : ""}`}
      style={{ maxWidth: rem(maxWidth) }}
      aria-hidden="true"
    >
      {Array.from({ length: lines }, (_, line) => <span key={line} className="skeleton skeleton-line" />)}
    </div>
  );
}
