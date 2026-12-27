"use client";

import { type CSSProperties, useState } from "react";
import { Logo, type LogoArt } from "../icon/logo.tsx";
import "./fold.css";
import "./logo-place.css";

/* For use inside other components: MaskedInput and Button. */

/** `null`: no logo yet. The logo is decorative, so the words must say the same. */
export function LogoPlace({ logo }: { logo: LogoArt | null }) {
  // The last one stays while its place closes.
  const [last, setLast] = useState(logo);
  if (logo && logo !== last) setLast(logo);
  return (
    <span className="logo-place fold-side" data-open={logo ? true : undefined} style={last ? ({ "--logo-ratio": last.ratio } as CSSProperties) : undefined}>
      {last && <Logo logo={last} />}
    </span>
  );
}
