import type { ComponentPropsWithRef } from "react";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";

/** No `style`, because raw values would come in that way. No `maxLength`, because it cuts off pasted text without a word: use `limit`. */
type ElementProps = Omit<
  ComponentPropsWithRef<"textarea">,
  | "children" | "style" | "cols" | "maxLength" | "value" | "defaultValue"
  | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-describedby"
>;

export type TextAreaProps = ElementProps &
  Pick<FieldBase, "label" | "hint" | "size" | "leadingIcon" | "className"> &
  FieldStates & {
    /** `overlap`: small, on the top edge. `inset`: small, inside, above the text. Both only for a short label. Default: `above`. */
    labelPosition?: "above" | "overlap" | "inset";
    value?: string;
    defaultValue?: string;
    /** How many lines it starts with. At least 3, so people see that a longer answer is welcome. Default: 3. */
    rows?: number;
    /** `auto`: it grows with the text. `drag`: people pull its corner. `none`: it keeps its height, and the text scrolls. Default: `auto`. */
    resize?: "auto" | "drag" | "none";
    /** With `auto`: how many lines it grows to before the text scrolls. Default: 10. */
    maxRows?: number;
    /** The most characters. More can be typed or pasted, but the field is then wrong, and says by how many. */
    limit?: number;
    /** The words of the count. `left` is below 0 when there are too many. Default: "12 characters left" and "12 characters too many". */
    limitLabel?: (left: number) => string;
  };
