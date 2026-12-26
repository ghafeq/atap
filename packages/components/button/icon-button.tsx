"use client";

import { canFill } from "../icon/icon.tsx";
import { Tooltip } from "../tooltip/tooltip.tsx";
import type { IconButtonProps } from "./button.types.ts";
import { look, whenReady } from "./parts.tsx";
import { SwapIcon } from "./swap-icon.tsx";
import { STATUS_WORDS, WorkContent, WorkStatus } from "./work.tsx";

export type { IconButtonProps, StandaloneIcon } from "./button.types.ts";

/** A square button with only an icon. It always has a name, and shows it in a tooltip. Guide: button.md */
export function IconButton({
  variant,
  size,
  shape,
  className,
  icon,
  loading,
  loadingLabel,
  status,
  statusLabel = status && STATUS_WORDS[status],
  pressed,
  onClick,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <>
      <Tooltip text={rest["aria-label"]}>
        <button
          {...rest}
          {...look({ variant, size, shape, className })}
          type={type}
          data-status={loading ? undefined : status}
          data-icon-only=""
          // A heart, star or bookmark shows that it is on by its filled shape.
          data-fills={(icon !== "clear" && canFill(icon)) || undefined}
          aria-pressed={pressed}
          aria-disabled={loading || undefined}
          onClick={whenReady(loading === true, onClick)}
        >
          <WorkContent {...{ size, loading, status }}>
            <SwapIcon name={icon} size={size} filled={pressed} />
          </WorkContent>
        </button>
      </Tooltip>
      <WorkStatus {...{ loading, status }} statusLabel={statusLabel ?? ""} label={loadingLabel} />
    </>
  );
}
