import "../shared/status.css";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { IconButton } from "../button/icon-button.tsx";
import { Icon, type IconName } from "../icon/icon.tsx";
import type { Status } from "../shared/status.ts";
import "../shared/visually-hidden.css";
import "./alert.css";

export type AlertStatus = "neutral" | "info" | Status;
export type AlertVariant = "soft" | "outline" | "solid" | "accent" | "boxed" | "gradient" | "badge" | "panel";

/** The line icons. The filled ones say how work ended, and an alert is not a result. */
const ICONS: Record<AlertStatus, IconName> = { neutral: "info", info: "info", success: "success", warning: "warning", danger: "error" };
const WORDS: Record<AlertStatus, string> = { neutral: "", info: "Information", success: "Success", warning: "Warning", danger: "Error" };

/** Here only the icon has the colour of the status. The buttons of the others take the colour of the alert, so no second colour competes with it. */
const GREY: ReadonlySet<AlertVariant> = new Set(["boxed", "badge", "panel"]);

type Dismiss =
  | { onDismiss?: undefined; dismissLabel?: undefined }
  | {
      /** Shows a close button. Take the alert away when it is called. */
      onDismiss: () => void;
      /** The name of the close button. Default: "Dismiss". */
      dismissLabel?: string;
    };

export type AlertProps = Omit<ComponentPropsWithRef<"div">, "children" | "style" | "title" | "role"> &
  Dismiss & {
    /** What happened, in one line. */
    title: ReactNode;
    /** What it means, and what people can do. It can hold a link, a list or a ProgressBar. */
    children?: ReactNode;
    /** Default: `info`. */
    status?: AlertStatus;
    /**
     * Default: `soft`. Use one in a product, and `solid` only for the most urgent news.
     * `badge` and `panel` put the icon on its own colour, for alerts of one line.
     */
    variant?: AlertVariant;
    /** A small picture in the place of the icon, such as the photo of a person. Give it an empty `alt` if the words name them. */
    picture?: ReactNode;
    /** One or two small buttons. */
    action?: ReactNode;
    /** What the icon says, for screen readers. Default: "Information", "Success", "Warning" or "Error". */
    statusLabel?: string;
  };

/** News that belongs to a page or a part of it, and stays until it is no longer true. Guide: alert.md */
export function Alert({
  title, children, status = "info", variant = "soft", picture, action, statusLabel = WORDS[status], onDismiss, dismissLabel = "Dismiss", className, ...rest
}: AlertProps) {
  return (
    <div {...rest} className={`alert status-colors font-body fw-medium${className ? ` ${className}` : ""}`} data-status={status} data-variant={variant}>
      <span className="alert-mark" data-picture={picture ? "" : undefined}>{picture ?? <Icon name={ICONS[status]} />}</span>
      <div className="alert-body">
        <div className="alert-words">
          <p className="alert-title">
            {statusLabel && <span className="visually-hidden">{statusLabel}: </span>}
            {title}
          </p>
          {children != null && children !== false && <div className="alert-message font-body">{children}</div>}
        </div>
        {action && <div className="alert-action" data-buttons={GREY.has(variant) ? "outline" : "inherit"}>{action}</div>}
      </div>
      {onDismiss && <IconButton className="alert-dismiss" variant="inherit" size="small" icon="close" aria-label={dismissLabel} onClick={onDismiss} />}
    </div>
  );
}
