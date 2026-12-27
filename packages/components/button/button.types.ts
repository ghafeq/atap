import type { Status } from "../shared/status.ts";
import type { ComponentPropsWithRef, ReactNode } from "react";
import type { IconName } from "../icon/icon.tsx";
import type { LogoArt } from "../icon/logo.tsx";

export type ButtonSize = "small" | "medium" | "large";
export type ButtonShape = "default" | "pill";
/**
 * `subtle` is for a button that is not the main thing where it stands, such as the cross of a dialog. `outline` has a grey edge.
 * `inherit` takes the colour of the text around it, for a coloured surface.
 * `shimmer` is `secondary` with a soft rainbow that crosses it. For one button on a page that people should notice.
 */
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "ghost" | "subtle" | "outline" | "inherit" | "shimmer" | "danger";
export type IconButtonVariant = Exclude<ButtonVariant, "danger">;

/** No `style`, because raw values would come in that way. The states have their own props. */
type ElementProps<E extends "button" | "a"> = Omit<
  ComponentPropsWithRef<E>,
  "children" | "style" | "aria-disabled" | "aria-pressed" | "aria-busy"
>;

interface Shared {
  /** Default: `medium`. `large` is for the main step of a page, `small` for tight places. */
  size?: ButtonSize;
  /** `pill` has round ends, and makes an IconButton a circle. Default: the corners of the brand. */
  shape?: ButtonShape;
  /** To place the button. Never to change its look. */
  className?: string;
}

interface Label {
  /** The words. Start with a verb, in sentence case. */
  children: ReactNode;
  /** Before the words: what the button does, such as `upload`. */
  leadingIcon?: IconName;
  /** A small, decorative logo before the words, such as the card that pays. `null`: not known yet. Its place opens when it comes. */
  logo?: LogoArt | null;
  /** After the words: where it leads, such as `next` or `expand`. */
  trailingIcon?: IconName;
  /**
   * Fills the width on a phone. From the medium screen on, it is as wide as its words.
   * Only for the main button on Sign-in, Question and Checkout.
   */
  fullWidthOnPhone?: boolean;
}

interface Work {
  /**
   * Work is going on. The button keeps its focus and ignores presses.
   * Pass `false`, not nothing, before the work starts, so that screen readers hear it start.
   */
  loading?: boolean;
  /** Cannot be used at all. Tab skips it, so say near it why. */
  disabled?: boolean;
}

interface Result {
  /**
   * How the work ended. Leave it out again when there is something new to do,
   * such as after the next change in the form. Do not use a timer.
   */
  status?: Status;
  /** The words then, such as "Saved" or "Not saved". They are also announced. Default: "Done", "Check this" or "Failed". */
  statusLabel?: string;
}

/** Only a ghost button can stay on. */
type Pressable<V extends ButtonVariant> =
  | {
      /** Default: `secondary`. */
      variant?: Exclude<V, "ghost">;
      pressed?: never;
    }
  | {
      variant: "ghost";
      /** On or off. Keep the words the same. Leave it out if the button is not a switch. */
      pressed?: boolean;
    };

export type ButtonProps = ElementProps<"button"> &
  Shared &
  Label &
  Work &
  Result &
  Pressable<ButtonVariant> & {
    /** Words to show while loading, such as "Saving". They are also announced. Default: "Loading", only announced. */
    loadingLabel?: string;
  };

/** The only icons that people understand without words. To add one, ask the owner of the design system. */
export type StandaloneIcon =
  | Extract<
      IconName,
      | "close" | "search" | "back" | "more" | "plus" | "minus" | "favourite" | "rating" | "bookmark"
      | "previous-month" | "next-month" | "calendar" | "show" | "hide" | "copy"
    >
  /** Empties a field. The only icon that is always filled. */
  | "clear";

export type IconButtonProps = Omit<ElementProps<"button">, "aria-label" | "aria-labelledby"> &
  Shared &
  Work &
  Result &
  Pressable<IconButtonVariant> & {
    icon: StandaloneIcon;
    /** The name of the button, such as "Close". */
    "aria-label": string;
    /** Announced while loading. Default: "Loading". */
    loadingLabel?: string;
  };

export type LinkButtonProps = ElementProps<"a"> &
  Shared &
  Omit<Label, "logo"> & {
    href: string;
    /** Default: `secondary`. A link goes somewhere, so it never deletes. */
    variant?: Exclude<ButtonVariant, "danger">;
  };
