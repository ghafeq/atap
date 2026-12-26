import type { LinkButtonProps } from "./button.types.ts";
import { Content, look } from "./parts.tsx";

export type { LinkButtonProps } from "./button.types.ts";

/** Looks like a button and goes to another page. It has no loading or disabled state. Guide: button.md */
export function LinkButton({
  variant,
  size,
  shape,
  className,
  children,
  leadingIcon,
  trailingIcon,
  fullWidthOnPhone,
  ...rest
}: LinkButtonProps) {
  return (
    <a {...rest} {...look({ variant, size, shape, className })} data-full-width={fullWidthOnPhone || undefined}>
      <span className="button-content">
        <Content {...{ size, leadingIcon, trailingIcon }}>{children}</Content>
      </span>
    </a>
  );
}
