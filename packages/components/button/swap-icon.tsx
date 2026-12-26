"use client";

import { useId, useState } from "react";
import { Icon } from "../icon/icon.tsx";
import type { ButtonSize, StandaloneIcon } from "./button.types.ts";

type Name = StandaloneIcon | "check";

/** Lucide's `circle-x`, filled. The cross is a hole, as in the marks of the Loader, so it works on every colour. */
function ClearIcon({ small }: { small: boolean }) {
  const id = useId();
  return (
    <svg className={small ? "icon icon-small" : "icon"} viewBox="0 0 24 24" aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" stroke="none" />
        <path d="m15 9-6 6M9 9l6 6" stroke="black" />
      </mask>
      <circle cx="12" cy="12" r="10" fill="currentColor" mask={`url(#${id})`} />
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
