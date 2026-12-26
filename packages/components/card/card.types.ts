import type { ComponentPropsWithRef, ReactNode } from "react";

export type CardVariant = "default" | "filled" | "brand" | "outline" | "picture-top" | "picture-bottom" | "picture-side" | "picture-cover";

type Look =
  | {
      /** How the card looks. Default: `default`, white with a soft shadow. */
      variant?: "default" | "filled" | "brand" | "outline";
      picture?: undefined;
    }
  | {
      /** Where the picture stands. `picture-side` goes to the top if there is little room. */
      variant: "picture-top" | "picture-bottom" | "picture-side" | "picture-cover";
      /** An `img`. Give it an empty `alt` if the words say the same. */
      picture: ReactNode;
    };

type Parts = {
  /** Less space and no shadow, as a Choice Card. For several cards in one column, such as a summary. */
  compact?: boolean;
  /** The heading. If the card can be pressed, it is also its name, so it says what a press does. */
  title?: ReactNode;
  /** The level of the heading, so that it fits the page. Default: 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** One or two lines under the title. */
  description?: ReactNode;
  /** Something small before the title, such as the photo of a person. */
  lead?: ReactNode;
  /** Small controls in the top corner, such as an IconButton. Their names say which card they belong to. */
  action?: ReactNode;
  /** The content: words, a list, fields, tabs. */
  children?: ReactNode;
  /** Buttons or small facts at the bottom. */
  footer?: ReactNode;
  /** To place the card. Never to change its look. */
  className?: string;
};

/** No `style`, because raw values would come in that way. The rest goes to what people press, or else to the box. */
type Rest<E extends "div" | "a" | "button"> = Omit<
  ComponentPropsWithRef<E>,
  keyof Parts | "variant" | "type" | "picture" | "style" | "href" | "onClick" | "aria-label" | "aria-labelledby"
>;

type Press =
  | (Rest<"div"> & {
      /** `section` for a card that stands alone. Screen readers then list it by its title. */
      as?: "div" | "section";
      href?: undefined;
      onClick?: undefined;
    })
  | (Rest<"a"> & {
      title: ReactNode;
      /** The whole card goes to this page. */
      href: string;
      onClick?: ComponentPropsWithRef<"a">["onClick"];
      as?: undefined;
    })
  | (Rest<"button"> & {
      title: ReactNode;
      /** The whole card does something on this page. */
      onClick: ComponentPropsWithRef<"button">["onClick"];
      href?: undefined;
      as?: undefined;
    });

export type CardProps = Look & Parts & Press;
