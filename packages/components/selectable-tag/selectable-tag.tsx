import "../shared/tag-shape.css";
import type { ComponentPropsWithRef } from "react";
import "../../icon/styles.css";
import type { TagSize } from "../status-tag/status-tag.tsx";
import "../shared/draw.css";
import "../shared/fold.css";
import "../shared/on.css";
import "../shared/press.css";
import "./selectable-tag.css";

export type SelectableTagProps = Omit<ComponentPropsWithRef<"input">, "children" | "style" | "size" | "type" | "role" | "aria-label" | "aria-labelledby"> & {
  /** One or two words, such as "Travel". They stay the same when it is on. */
  children: string;
  /** Default: `medium`. The part that reacts is as high as a medium control in every size. */
  size?: TagSize;
  /** To place it. Never to change its look. */
  className?: string;
};

/** A tag that people turn on and off, such as a filter. It is a real checkbox. Guide: selectable-tag.md */
export function SelectableTag({ children, size = "medium", className, ...rest }: SelectableTagProps) {
  const large = size === "large";
  return (
    <label className={`tag-target selectable-tag press-row ${large ? "font-body" : "font-body-small"} fw-medium${className ? ` ${className}` : ""}`}>
      <input {...rest} type="checkbox" />
      <span className="tag-shape selectable-tag-face press-part on-colors" data-size={size}>
        <svg className={`icon${large ? "" : " icon-small"} selectable-tag-tick fold-side`} viewBox="0 0 24 24" aria-hidden="true">
          <path className="draw" d="M4 12 9 17 20 6" pathLength="1" />
        </svg>
        <span className="selectable-tag-words">{children}</span>
      </span>
    </label>
  );
}
