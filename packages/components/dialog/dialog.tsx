"use client";

import "../shared/overlay.css";
import "../shared/status.css";
import { type ReactNode, type RefObject, useId } from "react";
import { Icon, type IconName } from "../icon/icon.tsx";
import { Body, Header, isShown } from "./parts.tsx";
import { useLayer } from "./use-layer.ts";
import "./dialog.css";

export type DialogStatus = "info" | "success" | "warning" | "danger";

const ICONS: Record<DialogStatus, IconName> = { info: "info", success: "success", warning: "warning", danger: "error" };

interface Content {
  /** What it is about. For a question, the question itself. */
  title: ReactNode;
  /** One or two sentences under the title. It is read aloud when the dialog opens. */
  description?: ReactNode;
  /** An icon in a circle above the title. Leave it out if the words are enough. */
  status?: DialogStatus;
  /** The content. If it is too long for the screen, it scrolls, and the title and the buttons stay. */
  children?: ReactNode;
  /** The buttons. The way out comes first, the main one last. */
  footer?: ReactNode;
}

export interface DialogProps extends Content {
  open: boolean;
  /** People want to leave: with Escape, the close button or a press beside the dialog. Set `open` to false. */
  onClose: () => void;
  /** `small` is for a question, `medium` for a form or text, `full` for work that needs the whole window. Default: `small`. */
  size?: "small" | "medium" | "full";
  /** People must choose one of the buttons. No close button, and a press beside it does nothing. Escape still means no. */
  mustAnswer?: boolean;
  /** Set it to `false` if people could lose what they typed. Default: `true`. */
  closeOnOutsidePress?: boolean;
  /** Gets the focus when it opens. Default: the dialog, or with `mustAnswer` the first button of the footer. */
  focusFirst?: RefObject<HTMLElement | null>;
  /** Gets the focus when it closes. Default: what had it before. */
  returnTo?: RefObject<HTMLElement | null>;
  /** The name of the close button. Default: "Close". */
  closeLabel?: string;
}

/** A question or a short task on top of the page, which waits until it closes. Guide: dialog.md */
export function Dialog({
  open, onClose, size = "small", mustAnswer = false, closeOnOutsidePress = !mustAnswer, focusFirst, returnTo, closeLabel = "Close",
  title, description, status, children, footer,
}: DialogProps) {
  const id = useId();
  const { present, shown, leave, panel, layer } = useLayer<Content>({
    open, onClose, closeOnOutsidePress, returnTo,
    content: { title, description, status, children, footer },
    first: (self) => focusFirst?.current ?? (mustAnswer ? self?.querySelector<HTMLElement>(".dialog-footer :is(button, a):not(:disabled)") : null),
  });

  if (!present) return null;
  return (
    <div {...layer} className="overlay-layer dialog-layer" data-size={size}>
      <div
        ref={panel}
        role={mustAnswer ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={shown.description ? `${id}-description` : undefined}
        tabIndex={-1}
        inert={!open}
        className="overlay dialog font-body"
      >
        <Header
          id={id}
          mark={shown.status && <span className="dialog-mark status-colors" data-status={shown.status}><Icon name={ICONS[shown.status]} size="large" /></span>}
          title={shown.title}
          description={shown.description}
          close={mustAnswer ? undefined : { label: closeLabel, onPress: leave }}
        />
        {isShown(shown.children) && <Body>{shown.children}</Body>}
        {shown.footer && <div className="dialog-footer">{shown.footer}</div>}
      </div>
    </div>
  );
}
