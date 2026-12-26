"use client";

import { type PointerEvent, type ReactNode, type RefObject, useEffect, useId, useRef } from "react";
import { Body, Header, isShown } from "../dialog/parts.tsx";
import { useLayer } from "../dialog/use-layer.ts";
import "../shared/overlay.css";
import "../dialog/dialog.css";
import { Drag } from "./drag.ts";
import "./drawer.css";

interface Content {
  /** What it is about. */
  title: ReactNode;
  /** One or two sentences under the title. It is read aloud when the drawer opens. */
  description?: ReactNode;
  /** The content. If it is too long, it scrolls, and the title and the buttons stay. */
  children?: ReactNode;
  /** The buttons. The way out comes first, the main one last. */
  footer?: ReactNode;
}

export interface DrawerProps extends Content {
  open: boolean;
  /** People want to leave: with Escape, the close button, a press beside the drawer or a drag. Set `open` to false. If it stays true, the drawer slides back. */
  onClose: () => void;
  /** The edge it comes from. `end` is right in English, and left in Arabic. Default: `end`. */
  side?: "end" | "start" | "bottom";
  /** How wide it is at a side: `small` is 400px, `medium` 576px. At the bottom it is always `medium`. Default: `small`. */
  size?: "small" | "medium";
  /** Set it to `false` if people could lose what they typed. Default: `true`. */
  closeOnOutsidePress?: boolean;
  /** Gets the focus when it opens. Default: the drawer. */
  focusFirst?: RefObject<HTMLElement | null>;
  /** Gets the focus when it closes. Default: what had it before. */
  returnTo?: RefObject<HTMLElement | null>;
  /** The name of the close button. Default: "Close". */
  closeLabel?: string;
}

/** A panel from the edge of the screen, for a task that belongs to the page behind it. Guide: drawer.md */
export function Drawer({
  open, onClose, side = "end", size = "small", closeOnOutsidePress = true, focusFirst, returnTo, closeLabel = "Close",
  title, description, children, footer,
}: DrawerProps) {
  const id = useId();
  const backdrop = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const now = useRef({ open, onClose });
  now.current = { open, onClose };

  const { present, shown, leave, panel, layer } = useLayer<Content>({
    open, onClose, closeOnOutsidePress, returnTo,
    content: { title, description, children, footer },
    first: () => focusFirst?.current,
    leaving: () => drag.current?.leaving(),
  });

  useEffect(() => {
    if (!present) return;
    drag.current = new Drag({
      panel: panel.current!,
      backdrop: backdrop.current!,
      isOpen: () => now.current.open,
      onClose: () => now.current.onClose(),
    });
    return () => {
      drag.current?.stop();
      drag.current = null;
    };
  }, [present, panel]);

  const onPress = (event: PointerEvent<HTMLDivElement>) => {
    const { target, pointerType, button, isPrimary, clientX, clientY, timeStamp, pointerId } = event;
    if (!isPrimary || button !== 0 || !(target instanceof Element) || target.closest("button, a, input")) return;
    // A mouse selects the words of the title. It drags at the handle.
    if (pointerType === "mouse" && !target.closest(".drawer-handle")) return;
    event.currentTarget.setPointerCapture?.(pointerId);
    drag.current?.press(clientX, clientY, timeStamp);
  };

  if (!present) return null;
  return (
    <div {...layer} className="overlay-layer drawer-layer" data-side={side} data-size={size} data-open={open || undefined}>
      <div ref={backdrop} className="drawer-backdrop" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={shown.description ? `${id}-description` : undefined}
        tabIndex={-1}
        inert={!open}
        className="overlay drawer font-body"
      >
        <div
          className="drawer-top"
          onPointerDown={onPress}
          onPointerMove={(event) => drag.current?.move(event.clientX, event.clientY, event.timeStamp)}
          onPointerUp={(event) => drag.current?.release(event.timeStamp)}
          onPointerCancel={(event) => drag.current?.release(event.timeStamp, true)}
        >
          {side === "bottom" && <div className="drawer-handle" aria-hidden="true" onMouseDown={(event) => event.preventDefault()} />}
          <Header id={id} title={shown.title} description={shown.description} close={{ label: closeLabel, onPress: leave }} />
        </div>
        {isShown(shown.children) && <Body>{shown.children}</Body>}
        {shown.footer && <div className="dialog-footer">{shown.footer}</div>}
      </div>
    </div>
  );
}
