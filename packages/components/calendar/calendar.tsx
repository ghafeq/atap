"use client";

import { type KeyboardEvent, type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { IconButton } from "../button/icon-button.tsx";
import { FlowWords } from "../shared/flow.tsx";
import type { CalendarProps, CalendarWords, DateRange, DateValue } from "./calendar.types.ts";
import { addDays, addMonths, asDate, daysBetween, firstOfMonth, stretch, todayHere, weekday, weekStartOf } from "./dates.ts";
import { DAYS, gridStart, Month } from "./month.tsx";
import type { Pace } from "./region.ts";
import { motionTime } from "../../motion/components/page-settings.ts";
import "../shared/bare.css";
import "../shared/arrive.css";
import "../shared/press.css";
import "../shared/visually-hidden.css";
import "./calendar.css";

export type { CalendarProps, CalendarWords, DateRange, DateValue, DayKind, DayMark, FreeDays } from "./calendar.types.ts";
export { stretch, type Stretch } from "./dates.ts";

const WORDS: CalendarWords = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  today: "today",
  rangeStart: "first day",
  rangeEnd: "last day",
  pickFirst: "Pick the first day",
  pickLast: "Pick the last day",
};

const inOrder = (a: DateValue, b: DateValue) => (a <= b ? { from: a, to: b } : { from: b, to: a });
const dayAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>("[data-date]")?.dataset.date : undefined);

interface View {
  month: DateValue;
  /** The month that is leaving, and which way: 1 is to a later month. */
  before?: DateValue;
  way: 1 | -1;
}

/** A quick click is over before the day got small, so the press alone would not show. Then it bounces from its small size. */
function bounce(day: Element | null | undefined) {
  if (!day?.animate) return;
  const style = getComputedStyle(day);
  const small = Number(style.getPropertyValue("--motion-scale-press-small")) || 1;
  const now = style.scale === "none" ? 1 : Number.parseFloat(style.scale);
  if (now < (1 + small) / 2) return;
  const duration = motionTime(day, "bounce");
  if (duration) day.animate({ scale: [small, 1] }, { duration, easing: style.getPropertyValue("--motion-ease-bounce").trim() || "ease-out" });
}

/** Choose a day, or a first and a last day. Guide: calendar.md */
export function Calendar(props: CalendarProps) {
  const { label, range, min, max, unavailable, freeDays, legend = [], marks, locale, defaultMonth, className } = props;
  const words = { ...WORDS, ...props.words };
  const today = useMemo(() => props.today ?? todayHere(), [props.today]);
  const weekStart = useMemo(() => props.weekStart ?? weekStartOf(locale), [props.weekStart, locale]);

  const [own, setOwn] = useState<DateValue | DateRange | null>(props.defaultValue ?? null);
  const value = props.value === undefined ? own : props.value;
  const saved: DateRange | null = typeof value === "string" ? { from: value, to: value } : value;
  const [draft, setDraft] = useState<DateRange | null>(null);
  const chosen = draft ?? saved;
  const picking = Boolean(range && saved && saved.to === null && !draft);

  const [view, setView] = useState<View>(() => ({ month: firstOfMonth(defaultMonth ?? saved?.from ?? today), way: 1 }));
  const [day, setDay] = useState<DateValue | null>(null);
  const [over, setOver] = useState<DateValue | null>(null);
  const [pace, setPace] = useState<Pace>("move");
  /** The second press was on an earlier day. Then the first pill stays where it is, and becomes the last day. */
  const [flipped, setFlipped] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const takeFocus = useRef(false);
  const dragged = useRef(false);
  const endDrag = useRef<() => void>(undefined);

  const start = gridStart(view.month, weekStart);
  const shows = (date: DateValue | null | undefined): date is DateValue => Boolean(date && date >= start && date < addDays(start, DAYS));
  const stop = [day, chosen?.from, today].find(shows) ?? view.month;
  const off = (date: DateValue) => Boolean((min && date < min) || (max && date > max) || unavailable?.(date));

  const showMonth = (month: DateValue, still: boolean) => {
    const next = firstOfMonth(month);
    if (next === view.month) return;
    setView({ month: next, before: still ? undefined : view.month, way: next > view.month ? 1 : -1 });
  };

  /* The leaving month goes away when its motion ends, or at once if nothing moves. */
  useEffect(() => {
    if (!view.before) return;
    const leaving = root.current?.querySelector(".calendar-month[data-leaves]");
    const done = () => setView((now) => (now === view ? { ...now, before: undefined } : now));
    const running = leaving?.getAnimations?.() ?? [];
    void Promise.allSettled(running.map((animation) => animation.finished)).then(done);
  }, [view]);

  useEffect(() => {
    if (!takeFocus.current) return;
    takeFocus.current = false;
    root.current?.querySelector<HTMLElement>(`.calendar-month:not([data-leaves]) [data-date="${day}"]`)?.focus();
  }, [day, view]);

  useEffect(() => () => endDrag.current?.(), []);

  const save = (next: DateValue | DateRange) => {
    if (props.value === undefined) setOwn(next);
    if (props.range) props.onValueChange?.(next as DateRange);
    else props.onValueChange?.(next as DateValue);
  };

  const choose = (date: DateValue, byKeyboard: boolean) => {
    // The click that ends a drag chooses nothing. Enter or a screen reader never ends a drag.
    if (dragged.current && !byKeyboard) return;
    setPace(byKeyboard ? "none" : "move");
    setDay(date);
    setOver(null);
    setFlipped(Boolean(picking && saved && date < saved.from));
    if (!range) save(date);
    else save(picking && saved ? inOrder(saved.from, date) : { from: date, to: null });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const from = dayAt(event.target);
    if (!from || event.altKey || event.ctrlKey || event.metaKey) return;
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const inWeek = (weekday(from) - weekStart + 7) % 7;
    const months = event.shiftKey ? 12 : 1;
    const to: Record<string, () => DateValue> = {
      ArrowRight: () => addDays(from, forward),
      ArrowLeft: () => addDays(from, -forward),
      ArrowDown: () => addDays(from, 7),
      ArrowUp: () => addDays(from, -7),
      Home: () => addDays(from, -inWeek),
      End: () => addDays(from, 6 - inWeek),
      PageDown: () => addMonths(from, months),
      PageUp: () => addMonths(from, -months),
    };
    let next = to[event.key]?.();
    if (!next) return;
    event.preventDefault();
    if (min && next < min) next = min;
    if (max && next > max) next = max;
    takeFocus.current = true;
    setPace("none");
    setDay(next);
    if (picking) setOver(next);
    showMonth(next, true);
  };

  /** A drag makes a range with the mouse, or moves the one that is there. Two presses do the same. */
  const onPointerDown = (event: ReactPointerEvent) => {
    dragged.current = false;
    const first = dayAt(event.target);
    // The first and the last day lie below their copies in the other colour. So those copies have to bounce too.
    const copies = [...(root.current?.querySelectorAll<HTMLElement>(`.calendar-month:not([data-leaves]) [data-copy="${first}"]`) ?? [])];
    const letGo = (up?: Event) => {
      for (const copy of copies) delete copy.dataset.pressed;
      for (const type of ["pointerup", "pointercancel"]) removeEventListener(type, letGo);
      if (up?.type === "pointerup" && dayAt(up.target) === first) [root.current?.querySelector(`.calendar-month:not([data-leaves]) [data-date="${first}"]`), ...copies].forEach(bounce);
    };
    if (first && !off(first) && event.button === 0) {
      for (const copy of copies) copy.dataset.pressed = "";
      for (const type of ["pointerup", "pointercancel"]) addEventListener(type, letGo);
    }
    if (!range || !first || event.button !== 0 || !event.isPrimary) return;
    const [from, to] = [saved?.from, saved?.to];
    const whole: { from: DateValue; to: DateValue } | null = from && to && first >= from && first <= to ? { from, to } : null;
    // A finger that starts elsewhere scrolls the page.
    if (!whole && (event.pointerType === "touch" || off(first))) return;
    let last = first;
    let next: DateRange | null = null;
    const move = (now: PointerEvent) => {
      const date = dayAt(document.elementFromPoint(now.clientX, now.clientY));
      if (!date || date === last || !root.current?.contains(document.elementFromPoint(now.clientX, now.clientY))) return;
      last = date;
      dragged.current = true;
      letGo();
      const by = daysBetween(first, date);
      const made = whole ? { from: addDays(whole.from, by), to: addDays(whole.to, by) } : inOrder(first, date);
      if (off(made.from) || off(made.to)) return;
      next = made;
      if (!whole) setFlipped(date < first);
      setPace("move");
      setOver(null);
      setDraft(made);
    };
    const end = (event_?: Event) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
      removeEventListener("keydown", escape, true);
      endDrag.current = undefined;
      setDraft(null);
      if (event_?.type !== "pointerup" || !next) return;
      setDay(next.from);
      save(next);
    };
    const escape = (key: globalThis.KeyboardEvent) => {
      if (key.key !== "Escape" || !dragged.current) return;
      key.stopPropagation();
      key.preventDefault();
      end();
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    addEventListener("keydown", escape, true);
    endDrag.current = end;
  };

  const title = useMemo(() => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }), [locale]);
  const preview = picking && saved && over && !off(over) ? inOrder(saved.from, over) : null;
  const between = range ? (preview ?? chosen) : null;
  const free = freeDays && between && (chosen?.to && !draft ? stretch(chosen, freeDays) : between);
  const pills = [chosen?.from ?? null, range && chosen?.to && chosen.to !== chosen.from ? chosen.to : null] as const;
  const ends = flipped && pills[1] ? ([pills[1], pills[0]] as const) : pills;

  const summary = useMemo(() => {
    const days = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
    const count = new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" });
    return (now: DateRange | null) =>
      !now ? words.pickFirst : !now.to ? words.pickLast : `${days.formatRange(asDate(now.from), asDate(now.to))} · ${count.format(daysBetween(now.from, now.to) + 1)}`;
  }, [locale, words.pickFirst, words.pickLast]);

  const turn = (by: 1 | -1) => {
    const month = addMonths(view.month, by);
    const name = by > 0 ? words.nextMonth : words.previousMonth;
    const isLast = (shown: DateValue) => (by > 0 ? Boolean(max && addMonths(shown, 1) > max) : Boolean(min && shown <= min));
    const nothing = isLast(view.month);
    const go = (byKeyboard: boolean) => {
      showMonth(month, byKeyboard);
      if (!byKeyboard || !isLast(month)) return;
      // The button is off now, so the focus goes to the days.
      takeFocus.current = true;
      setDay(by > 0 ? month : min && min > month ? min : month);
    };
    return (
      <IconButton
        variant="ghost"
        shape="pill"
        icon={by > 0 ? "next-month" : "previous-month"}
        aria-label={name}
        disabled={nothing}
        onClick={(event) => go(event.detail === 0)}
      />
    );
  };

  const shared = {
    weekStart, today, locale, chosen, between, free, ends, pace, betweenPace: preview && pace === "move" ? "follow" as const : pace,
    isRange: Boolean(range), stop, off, freeDays, legend, marks, words, onChoose: choose,
  };
  const months = view.before ? [view.before, view.month] : [view.month];
  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      className={`calendar font-body${className ? ` ${className}` : ""}`}
      data-range={range || undefined}
      data-dragging={draft ? "" : undefined}
    >
      <div className="calendar-head">
        <span className="calendar-title font-heading-small" aria-live="polite"><FlowWords words={title.format(asDate(view.month))} /></span>
        {turn(-1)}
        {turn(1)}
      </div>
      <div
        className="calendar-months"
        data-way={view.way}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerOver={(event) => {
          const date = picking && event.pointerType !== "touch" ? dayAt(event.target) : undefined;
          if (date) { setPace("move"); setOver(date); }
        }}
        onPointerLeave={() => setOver(null)}
      >
        {months.map((month) => (
          <div key={month} className="calendar-month arrive" data-leaves={month !== view.month || undefined} data-arrives={(view.before && month === view.month) || undefined} inert={month !== view.month}>
            <Month {...shared} month={month} label={title.format(asDate(month))} />
          </div>
        ))}
      </div>
      {range && (
        <>
          <p className="calendar-summary font-body-small font-numeric" aria-hidden="true"><bdi>{summary(between)}</bdi></p>
          {/* Only what is settled. Not every day under the pointer. */}
          <span role="status" className="visually-hidden">{summary(saved)}</span>
        </>
      )}
      {legend.length > 0 && (
        <ul role="list" className="bare calendar-legend font-body-small">
          {legend.map(({ kind, label }, index) => <li key={kind}><span className="calendar-dot" data-kind={index + 1} />{label}</li>)}
        </ul>
      )}
    </div>
  );
}
