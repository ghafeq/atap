import { type ReactNode, useId } from "react";
import type { CardProps } from "./card.types.ts";
import "../shared/bare.css";
import "./card.css";

export type { CardProps, CardVariant } from "./card.types.ts";

/** Things that belong together. With `href` or `onClick`, the whole card can be pressed. Guide: card.md */
export function Card({
  variant = "default", picture, title, headingLevel = 3, description, lead, action, children, footer, compact, className, ...rest
}: CardProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const { press, heading, as: Root = "div", ...root } = split(rest, title);
  return (
    <Root
      {...root}
      className={`card font-body${className ? ` ${className}` : ""}`}
      data-variant={variant}
      data-compact={compact || undefined}
      data-press={press}
      aria-labelledby={Root === "section" && title ? titleId : undefined}
    >
      {/* On a picture, everything uses the dark theme. The focus ring lies outside, on the page, so it keeps the theme of the page. */}
      <div className="card-frame" data-theme={variant === "picture-cover" ? "dark" : undefined}>
        {picture && <div className="card-picture">{picture}</div>}
        <div className="card-content">
          {(title || description || lead || action) && (
            <div className="card-header" data-lead={lead ? "" : undefined} data-action={action ? "" : undefined}>
              {lead && <div className="card-lead">{lead}</div>}
              <div className="card-words">
                {title && <Heading id={titleId} className="card-title font-heading-small">{heading}</Heading>}
                {description && <div className="card-description">{description}</div>}
              </div>
              {action && <div className="card-action">{action}</div>}
            </div>
          )}
          {children != null && children !== false && <div className="card-body">{children}</div>}
          {footer && <div className="card-footer">{footer}</div>}
        </div>
      </div>
    </Root>
  );
}

interface Split {
  press?: "link" | "button";
  heading?: ReactNode;
  as?: "div" | "section";
}

/**
 * Only the title is the link or the button, so a screen reader does not read the whole card as its name.
 * Its area covers the card: see card.css.
 */
function split(rest: Record<string, unknown>, title: ReactNode): Split {
  if (rest.href !== undefined) return { press: "link", heading: <a {...rest} className="bare card-press">{title}</a> };
  if (rest.onClick) return { press: "button", heading: <button {...rest} type="button" className="bare card-press">{title}</button> };
  return { ...rest, heading: title };
}
