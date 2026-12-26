import { type PointerEvent, type RefObject, useRef } from "react";

/** After this many pixels it is a swipe, not a tap. */
const STARTS = 8;
/** How far it must go: a part of its width. */
const FAR = 0.4;
/** Or how fast, in pixels for each millisecond. */
const FAST = 0.5;

/** A finger pushes the toast aside, to either side. The close button does the same with a tap. */
export function useSwipe(box: RefObject<HTMLElement | null>, onAway: () => void) {
  const from = useRef<{ x: number; at: number; on: boolean } | null>(null);
  const put = (x: number) => box.current?.style.setProperty("--toast-aside", `${x}px`);
  const end = (event: PointerEvent, cancelled: boolean) => {
    const start = from.current;
    from.current = null;
    const element = box.current;
    if (!start?.on || !element) return;
    delete element.dataset.held;
    // It was a swipe, so the pile must not take it for a tap.
    event.stopPropagation();
    const way = event.clientX - start.x;
    const speed = way / Math.max(event.timeStamp - start.at, 1);
    const away = !cancelled && (Math.abs(way) > element.offsetWidth * FAR || Math.abs(speed) > FAST);
    // From where the finger left it: out on that side, or back.
    put(away ? Math.sign(way) * element.offsetWidth : 0);
    if (!away) return;
    element.dataset.swiped = "";
    onAway();
  };
  return {
    onPointerDown: (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.isPrimary) from.current = { x: event.clientX, at: event.timeStamp, on: false };
    },
    onPointerMove: (event: PointerEvent) => {
      const start = from.current;
      const element = box.current;
      if (!start || !element) return;
      const way = event.clientX - start.x;
      if (!start.on) {
        if (Math.abs(way) < STARTS) return;
        start.on = true;
        element.dataset.held = "";
        element.setPointerCapture?.(event.pointerId);
      }
      put(way);
    },
    onPointerUp: (event: PointerEvent) => end(event, false),
    onPointerCancel: (event: PointerEvent) => end(event, true),
  };
}
