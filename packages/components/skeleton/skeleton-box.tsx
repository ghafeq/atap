import type { ComponentPropsWithRef } from "react";
import { rem } from "./rem.ts";
import "./skeleton.css";

export type SkeletonProps = Omit<ComponentPropsWithRef<"div">, "children" | "style">;

export interface SkeletonBoxProps extends SkeletonProps {
  /** A number is in pixels at the normal text size. Text is any CSS size, such as `var(--size-control-medium)`. Default: the full width. */
  width?: number | string;
  /** The same. Default: 16. */
  height?: number | string;
  /** The corners of the part it replaces. The names are those of the radius tokens. Default: `detail`. */
  radius?: "none" | "detail" | "button" | "field" | "container" | "dialog" | "round";
}

/** The place of something that is not text or an avatar, such as a picture, a chart or a button. Guide: skeleton.md */
export function SkeletonBox({ width, height = 16, radius = "detail", className, ...rest }: SkeletonBoxProps) {
  return (
    <div
      {...rest}
      className={`skeleton skeleton-box${className ? ` ${className}` : ""}`}
      style={{ width: rem(width), height: rem(height) }}
      data-radius={radius}
      aria-hidden="true"
    />
  );
}
