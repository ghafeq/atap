"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { MoveEngine } from "./move-engine.ts";
import type { MoveProps, MoveSharedProps } from "./move.types.ts";
import "./move.css";

export type { MoveProps, MoveSharedProps } from "./move.types.ts";

/** Shows that a card and the full screen it opens are one object. */
export function Move({ open, card, detail, transition = "move" }: MoveProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [engine] = useState(() => new MoveEngine());
  const drawnOpen = useRef(open);

  // The detail stays on the page until the surface is back at the card.
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const showing = open || present;

  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (showing && surface && !isPopoverOpen(surface)) surface.showPopover?.();
  }, [showing]);

  useLayoutEffect(() => {
    if (drawnOpen.current === open) return;
    drawnOpen.current = open;
    const slot = slotRef.current;
    const cardBox = cardRef.current;
    const surface = surfaceRef.current;
    const detailBox = detailRef.current;
    const copy = copyRef.current;
    if (!slot || !cardBox || !surface || !detailBox || !copy) return;
    engine.change(
      { slot, card: cardBox, surface, detail: detailBox, copy },
      open,
      transition !== "none",
      () => setPresent(false),
    );
    // Only `open` starts motion. `transition` is read at that moment.
  }, [open]);

  useLayoutEffect(() => () => engine.stop(), [engine]);

  return (
    <div ref={slotRef} className="motion-move">
      <div
        ref={cardRef}
        className="motion-move-card"
        data-state={open ? "away" : showing ? "returning" : undefined}
        inert={open}
      >
        {card}
      </div>
      {showing && (
        <div ref={surfaceRef} className="motion-move-surface" popover="manual" inert={!open}>
          <div ref={detailRef} className="motion-move-detail">
            {detail}
          </div>
          <div ref={copyRef} className="motion-move-copy" aria-hidden="true" inert />
        </div>
      )}
    </div>
  );
}

/** Marks a part that looks the same in the card and in the detail. */
export function MoveShared({ name, children }: MoveSharedProps) {
  return (
    <div className="motion-move-shared" data-move-shared={name}>
      {children}
    </div>
  );
}

function isPopoverOpen(element: HTMLElement): boolean {
  try {
    return element.matches(":popover-open");
  } catch {
    return false; // The browser does not know popovers.
  }
}
