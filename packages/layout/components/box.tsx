import type { ComponentPropsWithRef, ElementType, JSX, ReactNode } from "react";
import "./layout.css";

/** Any HTML element, such as `section`, `ul` or `main`. */
export type Tag = Extract<keyof HTMLElementTagNameMap, keyof JSX.IntrinsicElements>;

/** Named spaces only. The values are in packages/spacing/tokens.md. */
export type Gap = "xsmall" | "small" | "medium" | "large" | "xlarge" | "section";

/**
 * The options of a part, plus everything its element accepts, such as `id` or `aria-label`.
 * No `style`, because raw values would come in that way.
 */
export type PartProps<E extends Tag, Options> = Options & {
  /** The HTML element. Default: `div`. */
  as?: E;
  children?: ReactNode;
  /** For a text style, or to place the part. Never for a gap or a margin. */
  className?: string;
} & Omit<ComponentPropsWithRef<E>, keyof Options | "as" | "children" | "className" | "style">;

interface BoxProps {
  as?: Tag;
  part: string;
  className?: string;
  [prop: string]: unknown;
}

/** What the four parts share. Not for use outside this folder. */
export function Box({ as = "div", part, className, ...rest }: BoxProps) {
  const Element = as as ElementType;
  // Safari stops calling a list a list when its bullets are removed. The role brings that back.
  const role = as === "ul" || as === "ol" ? { role: "list" } : {};
  return <Element {...role} {...rest} className={className ? `${part} ${className}` : part} />;
}
