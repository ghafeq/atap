"use client";

import { type MouseEvent, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Calendar } from "../calendar/calendar.tsx";
import type { DateRange, DateValue } from "../calendar/calendar.types.ts";
import { todayHere } from "../calendar/dates.ts";
import { placeList } from "../select/place-list.ts";
import type { CalendarOptions } from "./date-picker.types.ts";
import "../shared/overlay.css";
import "../shared/popup.css";
import "./date-picker.css";

/* The calendar that opens from a field. DatePicker and DateInput share it. For use inside this folder only. */

/** Where people pressed, from the top left of the field. Nothing: they used the keyboard. */
interface Point { x: number; y: number }

const fieldOf = (trigger: HTMLElement | null) => trigger?.closest<HTMLElement>(".text-input-box") ?? null;

export function usePopup(trigger: RefObject<HTMLButtonElement | null>) {
  /** `run` counts how often it opened. Each time it starts at the month of the value. */
  const [state, setState] = useState<{ open: boolean; run: number; point?: Point }>({ open: false, run: 0 });
  const show = (point?: Point) => setState((now) => ({ open: true, run: now.run + 1, point }));
  const close = (still = false, focus = true) => {
    setState((now) => ({ ...now, open: false, point: still ? undefined : now.point ?? { x: 0, y: 0 } }));
    if (focus) trigger.current?.focus({ preventScroll: true });
  };
  const onClick = (event: MouseEvent<HTMLElement>) => {
    const byKeyboard = event.detail === 0;
    if (state.open) return close(byKeyboard);
    const field = fieldOf(event.currentTarget)?.getBoundingClientRect();
    show(byKeyboard || !field ? undefined : { x: event.clientX - field.left, y: event.clientY - field.top });
  };
  return { ...state, trigger, show, close, onClick };
}

interface PopupProps extends CalendarOptions {
  popup: ReturnType<typeof usePopup>;
  id: string;
  label: string;
  range?: boolean;
  value: DateRange | null;
  /** Called with `to: null` after the first day of a range. */
  onChoose: (value: DateRange, byKeyboard: boolean) => void;
}

export function CalendarPopup({ popup, id, label, range, value, onChoose, defaultMonth, ...options }: PopupProps) {
  const { open, run, point, trigger, close } = popup;
  const box = useRef<HTMLDivElement>(null);
  /** Whether the last thing people did in it was with a key. */
  const byKeyboard = useRef(false);

  const put = () => {
    const field = fieldOf(trigger.current);
    const self = box.current;
    if (!field || !self) return;
    self.style.maxHeight = "";
    const around = field.getBoundingClientRect();
    const gap = Number.parseFloat(getComputedStyle(self).scrollMarginTop) || 0;
    const rtl = getComputedStyle(self).direction === "rtl";
    const size = { width: self.offsetWidth, height: self.offsetHeight };
    const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
    const place = placeList(around, size, gap, rtl, view);
    // Under the place that was pressed, but not past the ends of its field.
    const wish = point && around.width > size.width
      ? Math.min(Math.max(around.left + point.x - size.width / 2, around.left), around.right - size.width)
      : place.left;
    const left = Math.max(gap, Math.min(wish, view.width - gap - size.width));
    self.style.maxHeight = `${place.room}px`;
    self.style.left = `${left}px`;
    self.style.top = `${place.top}px`;
    // It grows out of the exact point, also if that lies outside of it.
    self.style.transformOrigin = point ? `${around.left + point.x - left}px ${around.top + point.y - place.top}px` : "";
    self.dataset.up = String(place.up);
  };

  useLayoutEffect(() => {
    const self = box.current;
    if (!self) return;
    if (!open) {
      if (self.matches(":popover-open")) self.hidePopover();
      return;
    }
    self.showPopover?.();
    put();
    self.querySelector<HTMLElement>('.calendar-day[tabindex="0"]')?.focus({ preventScroll: true });
  }, [open, run]);

  useEffect(() => {
    if (!open) return;
    const isOutside = (event: Event) => {
      const target = event.target as Node;
      return !box.current?.contains(target) && !trigger.current?.contains(target);
    };
    const onPress = (event: Event) => { if (isOutside(event)) close(false, false); };
    // Tab goes on to the next part of the page, and nothing stays open behind it.
    const onFocus = (event: Event) => { if (isOutside(event)) close(true, false); };
    const onKey = (event: KeyboardEvent) => {
      byKeyboard.current = true;
      if (event.key !== "Escape" || event.defaultPrevented || isOutside(event)) return;
      // One press closes one thing: a dialog around it stays open.
      event.preventDefault();
      event.stopPropagation();
      close(true);
    };
    const onPointer = () => { byKeyboard.current = false; };
    const follow = (event: Event) => { if (event.target !== box.current) put(); };
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  });

  const today = options.today ?? todayHere();
  const { min, max } = options;
  // A month with days that can be chosen.
  const first = value?.from ?? defaultMonth ?? (min && min > today ? min : max && max < today ? max : today);
  const shared = { ...options, label, defaultMonth: first };
  const one = (day: DateValue) => onChoose({ from: day, to: day }, byKeyboard.current);
  return (
    <div ref={box} id={id} popover="manual" role="dialog" aria-label={label} className="overlay popup date-popup font-body" data-still={!point || undefined}>
      {run > 0 && (range
        ? <Calendar key={run} {...shared} range value={value} onValueChange={(next) => onChoose(next, byKeyboard.current)} />
        : <Calendar key={run} {...shared} value={value?.from ?? null} onValueChange={one} />)}
    </div>
  );
}
