"use client";

import type { ButtonProps } from "./button.types.ts";
import { ButtonIcon, Content, look, whenReady } from "./parts.tsx";
import { STATUS_WORDS, textOf, WorkContent, WorkStatus } from "./work.tsx";

export type { ButtonProps, ButtonShape, ButtonSize, ButtonVariant } from "./button.types.ts";

/** Does something on this page. To go to another page, use LinkButton. Guide: button.md */
export function Button({
  variant,
  size,
  shape,
  className,
  children,
  leadingIcon,
  logo,
  trailingIcon,
  fullWidthOnPhone,
  loading,
  loadingLabel,
  status,
  statusLabel = status && STATUS_WORDS[status],
  pressed,
  onClick,
  type = "button",
  ...rest
}: ButtonProps) {
  const words = textOf(children);
  const hasIcon = leadingIcon !== undefined || trailingIcon !== undefined;
  return (
    <>
      <button
        {...rest}
        {...look({ variant, size, shape, className })}
        type={type}
        data-status={loading ? undefined : status}
        data-full-width={fullWidthOnPhone || undefined}
        aria-pressed={pressed}
        aria-disabled={loading || undefined}
        onClick={whenReady(loading === true, onClick)}
      >
        <WorkContent
          {...{ size, loading, status }}
          restWords={words}
          // Without words or an icon to replace, only the spinner is seen.
          loadingWords={loadingLabel ?? (hasIcon ? words : undefined)}
          statusWords={statusLabel}
          trailing={leadingIcon && trailingIcon && loadingLabel === undefined && <ButtonIcon name={trailingIcon} size={size} />}
          atEnd={!leadingIcon && trailingIcon !== undefined}
        >
          <Content {...{ size, leadingIcon, logo, trailingIcon }}>{children}</Content>
        </WorkContent>
      </button>
      <WorkStatus {...{ loading, status }} statusLabel={statusLabel ?? ""} label={loadingLabel} />
    </>
  );
}
