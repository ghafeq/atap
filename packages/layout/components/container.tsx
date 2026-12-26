import { Box, type PartProps, type Tag } from "./box.tsx";

export interface ContainerOptions {
  /**
   * - `page`: up to the page width. The default.
   * - `reading`: up to the reading width, for forms, questions and long text.
   * - `full`: no limit, for Workspace.
   */
  width?: "page" | "reading" | "full";
  /** Only for `reading`. `start` lines up with the page. `center` is for Question pages. Default: `start`. */
  align?: "start" | "center";
}
export type ContainerProps<E extends Tag = "div"> = PartProps<E, ContainerOptions>;

/** Sets the width and the page margins. Inside another Container it adds no second margin. */
export function Container<E extends Tag = "div">(props: ContainerProps<E>) {
  const { width = "page", align = "start", ...rest } = props;
  return <Box {...rest} part="layout-container" data-width={width} data-align={align} />;
}
