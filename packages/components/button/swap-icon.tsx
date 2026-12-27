"use client";

import { useState } from "react";
import { CutOut } from "../icon/cut-out.tsx";
import { Icon } from "../icon/icon.tsx";
import type { ButtonSize, StandaloneIcon } from "./button.types.ts";

type Name = StandaloneIcon | "check";

/** Lucide's `circle-x`, filled. */
function ClearIcon({ small }: { small: boolean }) {
  return (
    <svg className={small ? "icon icon-small" : "icon"} viewBox="0 0 24 24" aria-hidden="true">
      <CutOut shape={<circle cx="12" cy="12" r="10" />} hole={<path d="m15 9-6 6M9 9l6 6" />} />
    </svg>
  );
}

/** The icon of an icon button. A new icon fades in while the old one fades out, in the same place. Not for use outside our components. */
export function SwapIcon({ name, size, filled }: { name: Name; size?: ButtonSize; filled?: boolean }) {
  // Icons that were shown stay, unseen, so they can fade.
  const [seen, setSeen] = useState([name]);
  if (!seen.includes(name)) setSeen([...seen, name]);
  const small = size === "small";
  return (
    <span className="button-swap">
      {seen.map((icon, index) => (
        <span key={icon} data-off={icon !== name || undefined} data-arrives={index > 0 || undefined}>
          {icon === "clear" ? <ClearIcon small={small} /> : <Icon name={icon} size={small ? "small" : "medium"} filled={filled && icon === name} />}
        </span>
      ))}
    </span>
  );
}
