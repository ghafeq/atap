import type { ComponentPropsWithRef } from "react";
import type { IconName } from "../icon/icon.tsx";
import type { InnerSelect } from "../select/select.types.ts";
import type { Status } from "../shared/status.ts";

export type TextInputSize = "small" | "medium" | "large";

/** No `style`, because raw values would come in that way. `size` and `prefix` are our own. */
type ElementProps = Omit<
  ComponentPropsWithRef<"input">,
  | "children" | "style" | "size" | "prefix" | "type" | "width"
  | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-describedby"
>;

/** The words always come with the status. `undefined` is fine, so you can pass on what your form knows. */
type Result =
  | { status?: undefined; statusLabel?: undefined }
  | {
      /** `danger`: it is wrong. `warning`: it is allowed, but look again. `success`: it was checked, and it is right. */
      status: Status | undefined;
      /** What is wrong and what to do, such as "Enter an email with an @". Announced. */
      statusLabel: string | undefined;
    };

type Work =
  | { loading?: undefined; loadingLabel?: undefined }
  | {
      /** The value is being checked. People can go on typing. */
      loading: boolean;
      /** Such as "Checking the name". Announced. */
      loadingLabel: string;
    };

/** What is known about the value. Apart from the rest, because `Omit` would lose which words belong together. */
export type FieldStates = Result & Work;

/** What all our one-line fields share. */
export type FieldBase = ElementProps & {
  /** Always visible. A placeholder is not a label. */
  label: string;
  /** `overlap`: small, on the top edge. For tight places, and only for a short label. Default: `above`. */
  labelPosition?: "above" | "overlap";
  /** What people need to know before they type, such as the format. */
  hint?: string;
  /** Default: `medium`. `large` is for Sign-in, Question and Checkout, `small` for tight places. */
  size?: TextInputSize;
  /** Before the text: what the field is for, such as `search`. */
  leadingIcon?: IconName;
  /** To place the field. Never to change its look. */
  className?: string;
};

/** For fields with text that people can read. */
export interface TextProps {
  /** Fixed text before what people type, such as "https://". */
  prefix?: string;
  /** Fixed text after it, such as "km". */
  suffix?: string;
  /** A small select inside the field, before the text, such as the country code of a phone number. */
  selectBefore?: InnerSelect;
  /** The same after the text, such as the currency of an amount. */
  selectAfter?: InnerSelect;
  /** Adds a button that empties the field. This is its name, such as "Clear the search". */
  clearLabel?: string;
  /**
   * About how long the answer is. The field starts that wide and grows with the text.
   * Up to 20, so that it fits a small phone. Without it, the field fills its place.
   */
  characters?: number;
  /** Every character has the same width. Only where each one matters, such as a policy number. Not for amounts. */
  monospaced?: boolean;
}

export type TextInputProps = FieldBase &
  FieldStates &
  TextProps & {
    /** Default: `text`. For a password or a number, use PasswordInput or NumberInput. */
    type?: "text" | "email" | "search" | "tel" | "url";
    /** Adds a copy button, only with `readOnly`. This is its name, such as "Copy the policy number". */
    copyLabel?: string;
    /** Shown and announced after copying. Default: "Copied". */
    copiedLabel?: string;
    /** Shown and announced if the browser does not allow it. The text is then selected. Default: "Press Ctrl or Cmd + C". */
    copyFailedLabel?: string;
  };
