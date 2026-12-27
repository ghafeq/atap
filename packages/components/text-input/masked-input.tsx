"use client";

import type { LogoArt } from "../icon/logo.tsx";
import { MaskedField } from "./masked-field.tsx";
import type { FieldBase, FieldStates, TextProps } from "./text-input.types.ts";

export type MaskedInputProps = Omit<FieldBase, "value" | "defaultValue" | "maxLength"> &
  FieldStates &
  TextProps & {
    /**
     * `0` is a digit, `A` a letter, `*` either. Everything else is put in for people, such as "00/00/0000".
     * No fixed letters or digits in it: "+1" belongs in `prefix`.
     * A function gets the text of the field and gives its mask, when the first signs decide the form, such as for a card number.
     */
    mask: string | ((text: string) => string);
    /** A small, decorative logo before the text, such as the brand of a card. Say in words what it shows. `null`: not known yet. */
    logo?: LogoArt | null;
    /** What people typed, without the fixed signs. */
    value?: string;
    defaultValue?: string;
    /** `complete` is true when every place is filled. */
    onValueChange?: (value: string, complete: boolean) => void;
    /** As long as the mask, such as "DD/MM/YYYY": what is not typed yet stays visible. Or an example, such as "e.g. 12/30", which goes away. */
    placeholder?: string;
  };

/** Text with a fixed form, such as a policy or a card number. For a date, use DateInput. Guide: text-input.md */
export const MaskedInput = (props: MaskedInputProps) => <MaskedField {...props} />;
