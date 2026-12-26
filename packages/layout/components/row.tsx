import { Box, type Gap, type PartProps, type Tag } from "./box.tsx";

export interface RowOptions {
  /** The space between the children, also between lines. Default: `small`. Use `medium` for buttons. */
  gap?: Exclude<Gap, "xlarge" | "section">;
  /** Default: `start`. */
  justify?: "start" | "between" | "end";
  /** Default: `center`. Use `baseline` for texts of different sizes. */
  align?: "center" | "top" | "baseline";
}
export type RowProps<E extends Tag = "div"> = PartProps<E, RowOptions>;

/** Puts its children next to each other. It always wraps when there is no room. */
export function Row<E extends Tag = "div">(props: RowProps<E>) {
  const { gap = "small", justify = "start", align = "center", ...rest } = props;
  return <Box {...rest} part="layout-row" data-gap={gap} data-justify={justify} data-align={align} />;
}
