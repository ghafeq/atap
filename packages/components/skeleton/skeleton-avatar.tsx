import { rem } from "./rem.ts";
import type { SkeletonProps } from "./skeleton-box.tsx";
import "./skeleton.css";

export interface SkeletonAvatarProps extends SkeletonProps {
  /** Pixels at the normal text size, from the scale of Sizing. Default: 20. */
  size?: 16 | 20 | 24 | 28 | 32 | 40 | 48 | 56 | 64;
  /** For something that is not a person, such as a company. Default: false. */
  square?: boolean;
}

/** The place of an avatar. Guide: skeleton.md */
export function SkeletonAvatar({ size = 20, square = false, className, ...rest }: SkeletonAvatarProps) {
  return (
    <div
      {...rest}
      className={`skeleton skeleton-avatar${className ? ` ${className}` : ""}`}
      style={{ width: rem(size), height: rem(size) }}
      data-radius={square ? "detail" : "round"}
      aria-hidden="true"
    />
  );
}
