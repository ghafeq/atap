import type { ComponentPropsWithRef, ReactNode } from "react";
import { Icon } from "../icon/icon.tsx";
import "../shared/visually-hidden.css";
import "./link.css";

export type LinkProps = Omit<ComponentPropsWithRef<"a">, "href" | "style" | "target" | "children"> & {
  href: string;
  /** Where it goes. Never "Click here". */
  children: ReactNode;
  /** `inherit`: the colour of the words around it, for a coloured surface such as an Alert. Default: `brand`. */
  tone?: "brand" | "inherit";
  /** It stands alone and not in a sentence, so it gets the full target. */
  standalone?: boolean;
  /** Opens a new tab, and says so with an icon and in words. */
  newTab?: boolean;
  /** What a screen reader hears after a link with `newTab`. Default: "(opens in a new tab)". */
  newTabLabel?: string;
  /** To place it. Never to change its look. */
  className?: string;
};

/** Words that lead somewhere else. For something that looks like a button, use LinkButton. Guide: link.md */
export function Link({
  children, tone = "brand", standalone = false, newTab = false, newTabLabel = "(opens in a new tab)", rel, className, ...rest
}: LinkProps) {
  return (
    <a
      {...rest}
      {...(newTab && { target: "_blank" })}
      rel={rel ?? (newTab ? "noopener" : undefined)}
      className={["link font-link", className].filter(Boolean).join(" ")}
      data-tone={tone}
      data-standalone={standalone || undefined}
    >
      {children}
      {newTab && <>{" "}<Icon name="external" size="small" /><span className="visually-hidden"> {newTabLabel}</span></>}
    </a>
  );
}
