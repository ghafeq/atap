import type { ComponentPropsWithRef } from "react";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";
import type { CodeCharacters } from "./code.ts";

export type OtpInputProps = Pick<ComponentPropsWithRef<"input">, "id" | "name" | "form" | "ref" | "required" | "disabled" | "autoFocus" | "onFocus" | "onBlur"> &
  Pick<FieldBase, "label" | "hint" | "className"> &
  FieldStates & {
    /** How many characters the code has. Default: 6. */
    length?: 4 | 5 | 6 | 7 | 8;
    /** Puts a line after every so many characters, as the code is written in the message. */
    group?: 2 | 3 | 4;
    /** Default: `digits`. Letters always become capitals. */
    characters?: CodeCharacters;
    /** Default: `large`, because the code is most often the only field on the page. */
    size?: FieldBase["size"];
    value?: string;
    defaultValue?: string;
    /** Only the characters, without spaces or lines. */
    onValueChange?: (value: string) => void;
    /** The last place was filled. Check the code now, so nobody has to press a button. */
    onComplete?: (value: string) => void;
  };
