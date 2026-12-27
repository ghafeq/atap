import type { CSSProperties } from "react";
import "./logo.css";

/** A drawing in a file of `<symbol>`s. Make it once, outside the component. */
export interface LogoArt {
  /** Such as "/payment/logos.svg#visa". */
  href: string;
  /** Its width, if its height is 1. */
  ratio: number;
}

/** The logo of another company, without a box around it. It is decorative, so the words beside it must say the same. */
export const Logo = ({ logo }: { logo: LogoArt }) => (
  <svg className="logo" style={{ "--logo-ratio": logo.ratio } as CSSProperties} aria-hidden="true">
    <use href={logo.href} />
  </svg>
);
