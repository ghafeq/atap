"use client";

import { isValidElement, type ReactElement, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { motionTime } from "../../motion/components/page-settings.ts";
import type { AlertProps } from "./alert.tsx";
import "./alert.css";

export interface AlertSlotProps {
  /** One Alert, or nothing. Keep the slot itself on the page. */
  children: ReactElement<AlertProps> | false | null | undefined;
}

/**
 * The place where an alert can appear. It announces the alert, and the page makes room for it smoothly.
 * An alert that is there from the start is not news, so it does neither.
 */
export function AlertSlot({ children }: AlertSlotProps) {
  const root = useRef<HTMLDivElement>(null);
  const now = isValidElement<AlertProps>(children) ? children : null;
  // The alert that leaves stays until it is gone from sight.
  const [last, setLast] = useState(now);
  if (now && now !== last) setLast(now);
  const shown = now ?? last;
  const open = now !== null;
  const wasOpen = useRef(open);

  useLayoutEffect(() => {
    const slot = root.current;
    if (!slot || wasOpen.current === open) return;
    wasOpen.current = open;
    // Its close button had the focus. The next Tab goes on from here.
    if (!open && slot.contains(document.activeElement)) slot.focus({ preventScroll: true });
    if (!slot.animate) return open ? undefined : setLast(null);

    const style = getComputedStyle(slot);
    const running = slot.getAnimations();
    // If it was on its way, it turns back from where it is.
    const from = running.length > 0
      ? { height: style.height, marginBlockEnd: style.marginBlockEnd, opacity: style.opacity }
      : null;
    for (const animation of running) animation.cancel();
    const gap = slot.parentElement ? Number.parseFloat(getComputedStyle(slot.parentElement).rowGap) || 0 : 0;
    const closed = { height: "0px", marginBlockEnd: `${-gap}px`, opacity: 0 };
    const full = { height: `${slot.offsetHeight}px`, marginBlockEnd: "0px", opacity: 1 };

    slot.dataset.moves = "";
    const easing = style.getPropertyValue("--motion-ease-enter").trim() || "ease-out";
    const [start, end] = open ? [from ?? closed, full] : [from ?? full, closed];
    const room = slot.animate(
      [{ height: start.height, marginBlockEnd: start.marginBlockEnd }, { height: end.height, marginBlockEnd: end.marginBlockEnd }],
      { duration: motionTime(slot, "move"), easing, fill: "forwards" },
    );
    const fade = slot.animate(
      { opacity: [start.opacity, end.opacity] },
      { duration: motionTime(slot, open ? "popup" : "feedback-exit"), easing, fill: "forwards" },
    );
    let stale = false;
    Promise.all([room.finished, fade.finished]).then(() => {
      if (stale) return;
      delete slot.dataset.moves;
      if (!open) setLast(null);
      // After React has taken the alert away, so that it is not seen again.
      requestAnimationFrame(() => {
        room.cancel();
        fade.cancel();
      });
    }, () => {});
    return () => {
      stale = true;
    };
  }, [open]);

  const urgent = shown?.props.status === "danger";
  const content: ReactNode = shown && <div inert={!open}>{shown}</div>;
  return (
    <div ref={root} className="alert-slot" tabIndex={-1} data-empty={!shown || undefined}>
      <div role="status">{!urgent && content}</div>
      <div role="alert">{urgent && content}</div>
    </div>
  );
}
