import type { CSSProperties } from "react";
import { Box, type PartProps, type Tag } from "./box.tsx";

type UpTo4 = 1 | 2 | 3 | 4;
type UpTo8 = UpTo4 | 5 | 6 | 7 | 8;
type UpTo12 = UpTo8 | 9 | 10 | 11 | 12;

/**
 * How many columns an item takes. A page has 4 columns on base, 8 on medium and 12 on large.
 * One number counts on every screen, so it is at most 4.
 */
export type Span = UpTo4 | { base?: UpTo4; medium?: UpTo8; large?: UpTo12 };

export interface GridOptions {
  /**
   * - `columns`: the columns of the page. The default. Not for use inside a narrow part, because it follows the screen.
   * - `cards`: as many as fit. The children need no Grid.Item.
   * - `fields`: short fields that share a row when they have the room, such as an expiry date and a security code.
   */
  type?: "columns" | "cards" | "fields";
}
export type GridProps<E extends Tag = "div"> = PartProps<E, GridOptions>;

function GridRoot<E extends Tag = "div">(props: GridProps<E>) {
  const { type = "columns", ...rest } = props;
  return <Box {...rest} part="layout-grid" data-type={type} />;
}

export interface GridItemOptions {
  /** A screen that is left out uses the smaller one's. Without any, the item takes the full width. */
  span?: Span;
}
export type GridItemProps<E extends Tag = "div"> = PartProps<E, GridItemOptions>;

function GridItem<E extends Tag = "div">(props: GridItemProps<E>) {
  const { span = {}, ...rest } = props;
  const wanted = typeof span === "number" ? { base: span } : span;
  const base = wanted.base;
  const medium = wanted.medium ?? base;
  const large = wanted.large ?? medium;
  const style = {
    "--layout-span-base": place(base),
    "--layout-span-medium": place(medium),
    "--layout-span-large": place(large),
  } as CSSProperties;
  return <Box {...rest} part="layout-grid-item" style={style} />;
}
const place = (span?: number) => (span ? `span ${span}` : "1 / -1");

/** Puts its children in columns. */
export const Grid = Object.assign(GridRoot, { Item: GridItem });
