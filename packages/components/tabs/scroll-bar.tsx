"use client";

import { type PointerEvent, type RefObject, useRef } from "react";

/* The scroll bar under a row that does not fit. Not for use outside our components. */

/** A thumb is never shorter than this part of the bar, so people can still grab it. */
const SHORTEST = 0.15;

/** Shows where the row is. Call it when the row scrolls, or changes its size. */
export function showPlace(bar: HTMLElement | null, row: HTMLElement) {
  if (!bar) return;
  const hides = row.scrollWidth - row.clientWidth;
  bar.hidden = hides <= 1;
  if (bar.hidden) return;
  bar.style.setProperty("--tabs-thumb", String(Math.max(SHORTEST, row.clientWidth / row.scrollWidth)));
  bar.style.setProperty("--tabs-at", String(Math.min(1, Math.abs(row.scrollLeft) / hides)));
}

/** For the pointer only. The keys move the row already, so screen readers do not need it. */
export function ScrollBar({ bar, row }: { bar: RefObject<HTMLDivElement | null>; row: RefObject<HTMLDivElement | null> }) {
  const held = useRef<{ x: number; from: number; speed: number } | null>(null);

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget;
    const thumb = box.firstElementChild;
    if (event.button !== 0 || !row.current || !thumb) return;
    const all = box.getBoundingClientRect();
    const part = thumb.getBoundingClientRect();
    // One pixel of the thumb is this many pixels of the row.
    const speed = (row.current.scrollWidth - row.current.clientWidth) / Math.max(1, all.width - part.width);
    // Beside the thumb: it comes to the pointer, and people can drag on from there.
    if (event.clientX < part.left || event.clientX > part.right) row.current.scrollLeft += (event.clientX - part.left - part.width / 2) * speed;
    held.current = { x: event.clientX, from: row.current.scrollLeft, speed };
    box.setPointerCapture?.(event.pointerId);
    box.dataset.held = "";
  };
  const onMove = (event: PointerEvent) => {
    if (!held.current || !row.current) return;
    row.current.scrollLeft = held.current.from + (event.clientX - held.current.x) * held.current.speed;
  };
  const onLetGo = (event: PointerEvent<HTMLDivElement>) => {
    held.current = null;
    delete event.currentTarget.dataset.held;
  };
  return (
    <div
      ref={bar}
      hidden
      aria-hidden="true"
      className="tabs-scroll"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onLetGo}
      onPointerCancel={onLetGo}
      onLostPointerCapture={onLetGo}
      // Keeps the focus where it is.
      onMouseDown={(event) => event.preventDefault()}
    >
      <span className="tabs-thumb" />
    </div>
  );
}
