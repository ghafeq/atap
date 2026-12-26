import { Box, type Gap, type PartProps, type Tag } from "./box.tsx";

export interface StackOptions {
  /** The space between the children. Default: `medium`. */
  gap?: Gap;
}
export type StackProps<E extends Tag = "div"> = PartProps<E, StackOptions>;

/** Puts its children under each other, with one gap. */
export function Stack<E extends Tag = "div">(props: StackProps<E>) {
  const { gap = "medium", ...rest } = props;
  return <Box {...rest} part="layout-stack" data-gap={gap} />;
}
