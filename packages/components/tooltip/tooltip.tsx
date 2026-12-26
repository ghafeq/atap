"use client";

import { cloneElement, createContext, useContext, type FocusEvent, type PointerEvent, type ReactElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { type Edge, place, type Side } from "./place.ts";
import { growIn, shrinkOut, stop } from "./tooltip-motion.ts";
import "./tooltip.css";

export interface TooltipProps {
  /** A few words. Never something that people need: on a phone nobody sees it. */
  text: string;
  /** The keys that do the same, such as "⌘K". Seen, but not read aloud. */
  shortcut?: string;
  /** Default: `top`. It takes another side if there is no room. */
  side?: Side;
  /** One Button, IconButton or link. Not a disabled one, because nobody can reach it. */
  children: ReactElement<{ "aria-label"?: string; "aria-describedby"?: string }>;
}

/** Long enough to cross the page without waking every button. */
const OPEN_AFTER = 300;
/** Time to reach the tooltip itself, or the next button. */
const CLOSE_AFTER = 150;

/** An IconButton brings its own tooltip. Inside another one, only the outer one shows. */
const Inside = createContext(false);

/** Only one is open at a time, on the whole page. */
let current: { bubble: HTMLElement; close: (how: "slowly" | "now") => void } | null = null;

/** A few words about a button, when the pointer rests on it or the keyboard reaches it. Guide: tooltip.md */
export function Tooltip(props: TooltipProps) {
  return useContext(Inside) ? props.children : <Bubble {...props} />;
}

function Bubble({ text, shortcut, side = "top", children }: TooltipProps) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);

  const put = (): Edge => {
    const box = bubble.current;
    const trigger = root.current?.firstElementChild;
    if (!box || !trigger) return "top";
    const gap = Number.parseFloat(getComputedStyle(box).scrollMarginTop) || 0;
    const { edge, left, top, arrow } = place(
      trigger.getBoundingClientRect(),
      { width: box.offsetWidth, height: box.offsetHeight },
      side, gap, getComputedStyle(trigger).direction === "rtl",
      { width: document.documentElement.clientWidth, height: window.innerHeight },
    );
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
    box.style.setProperty("--tooltip-arrow", `${arrow}px`);
    box.dataset.edge = edge;
    return edge;
  };

  const close = (how: "slowly" | "now") => {
    clearTimeout(timer.current);
    const box = bubble.current;
    if (!box || current?.bubble !== box) return;
    current = null;
    setOpen(false);
    const hide = () => {
      if (current?.bubble !== box && box.isConnected) box.hidePopover?.();
    };
    if (how === "slowly") return shrinkOut(box, hide);
    stop(box);
    hide();
  };

  const show = () => {
    clearTimeout(timer.current);
    const box = bubble.current;
    if (!box || current?.bubble === box) return;
    const last = current;
    last?.close("now");
    current = { bubble: box, close };
    if (!box.matches(":popover-open")) box.showPopover?.();
    setOpen(true);
    const edge = put();
    // Someone who goes from button to button is looking for something, so the next one is just there.
    if (last) stop(box);
    else growIn(box, edge);
  };

  // While it is open: Escape closes only this, and it stays with its button when the page moves.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close("now");
    };
    const follow = () => void put();
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  });
  // New words can have another width.
  useLayoutEffect(() => {
    if (current?.bubble === bubble.current) put();
  }, [text, shortcut, side]);
  useEffect(() => {
    const box = bubble.current;
    return () => {
      clearTimeout(timer.current);
      if (current && current.bubble === box) current = null;
    };
  }, []);

  const inBubble = (event: { target: EventTarget }) => bubble.current?.contains(event.target as Node) ?? false;
  const onEnter = (event: PointerEvent) => {
    clearTimeout(timer.current);
    // A finger has no hover. It would open the tooltip and press the button at once. A button that is off has nothing to say.
    if (event.pointerType === "touch" || root.current?.firstElementChild?.matches(":disabled") || current?.bubble === bubble.current || inBubble(event)) return;
    if (current) show();
    else timer.current = setTimeout(show, OPEN_AFTER);
  };
  const onLeave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => close("slowly"), CLOSE_AFTER);
  };
  const onFocus = (event: FocusEvent) => {
    if (event.target.matches(":focus-visible")) show();
  };

  // The name of an icon button is read already. The same words would then be read twice.
  // Words that are already in the name are not read again.
  const isName = children.props["aria-label"]?.includes(text) ?? false;
  const about = [children.props["aria-describedby"], !isName && id].filter(Boolean).join(" ") || undefined;
  return (
    <span
      ref={root}
      className="tooltip-trigger"
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerDown={(event) => inBubble(event) || close("slowly")}
      onFocus={onFocus}
      onBlur={() => close("slowly")}
    >
      <Inside value>{cloneElement(children, { "aria-describedby": about })}</Inside>
      <span ref={bubble} popover="manual" className="tooltip font-body" data-open={open || undefined} aria-hidden={isName || undefined}>
        <span className="tooltip-words">
          <span id={id} role={isName ? undefined : "tooltip"}>{text}</span>
          {shortcut && <kbd className="tooltip-keys font-body-small fw-medium" aria-hidden="true">{shortcut}</kbd>}
        </span>
        <span className="tooltip-arrow" aria-hidden="true" />
      </span>
    </span>
  );
}
