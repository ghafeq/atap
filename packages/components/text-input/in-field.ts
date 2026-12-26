import type { ButtonSize } from "../button/button.types.ts";

export type FieldSize = ButtonSize;

/** How an IconButton looks in a field: subtle, and one size smaller than the field. */
export const inField = (size: FieldSize = "medium", more = "") => ({
  variant: "subtle" as const,
  size: size === "large" ? ("medium" as const) : ("small" as const),
  className: `text-input-action${more && ` ${more}`}`,
});
