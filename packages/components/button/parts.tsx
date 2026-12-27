import "../shared/status.css";
import type { MouseEvent, MouseEventHandler, ReactNode } from "react";
import type { LogoArt } from "../icon/logo.tsx";
import { LogoPlace } from "../shared/logo-place.tsx";
import { Icon, type IconName } from "../icon/icon.tsx";
import type { ButtonShape, ButtonSize, ButtonVariant } from "./button.types.ts";
import "../shared/on.css";
import "../shared/press.css";
import "./button.css";

/* What the three buttons share. Not for use outside this folder. Only two others use them: the copy button of a field, because it opens to show words, and Pagination, whose buttons keep the focus when they are off. */

interface Look {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  className?: string;
}

/** The class and the options that button.css reads. */
export const look = ({ variant = "secondary", size = "medium", shape = "default", className }: Look) => ({
  className: `button status-colors on-colors press font-body fw-medium${className ? ` ${className}` : ""}`,
  "data-variant": variant,
  "data-size": size,
  "data-shape": shape,
});

/** While loading, a press does nothing. It also must not send the form or reach a card around the button. */
export const whenReady =
  (loading: boolean, onClick?: MouseEventHandler<HTMLButtonElement>) =>
  (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

export const ButtonIcon = ({ name, size, filled }: { name: IconName; size?: ButtonSize; filled?: boolean }) => (
  <Icon name={name} size={size === "small" ? "small" : "medium"} filled={filled} />
);

interface ContentProps {
  children: ReactNode;
  size?: ButtonSize;
  leadingIcon?: IconName;
  logo?: LogoArt | null;
  trailingIcon?: IconName;
}

/** The icons and the words of a button at rest. */
export const Content = ({ children, size, leadingIcon, logo, trailingIcon }: ContentProps) => (
  <>
    {leadingIcon && <ButtonIcon name={leadingIcon} size={size} />}
    {logo !== undefined && <LogoPlace logo={logo} />}
    <span className="button-label">{children}</span>
    {trailingIcon && <ButtonIcon name={trailingIcon} size={size} />}
  </>
);
