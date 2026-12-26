import type { ComponentPropsWithRef } from "react";
import { Tooltip } from "../tooltip/tooltip.tsx";

type NamedButtonProps = Omit<ComponentPropsWithRef<"button">, "type" | "aria-label"> & {
  /** Read aloud, and shown in the tooltip. */
  label: string;
  /** Shorter words for the tooltip. */
  tip?: string;
  /** The field is off, so the button does nothing and needs no words. */
  off?: boolean;
};

/** For the two buttons in a field that cannot be an IconButton: copy, which opens, and the steps of a number, which are a part of its edge. */
export function NamedButton({ label, tip = label, off, ...rest }: NamedButtonProps) {
  const button = <button {...rest} type="button" aria-label={label} />;
  return off ? button : <Tooltip text={tip}>{button}</Tooltip>;
}
