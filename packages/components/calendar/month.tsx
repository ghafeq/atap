import { type ReactNode, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Tooltip } from "../tooltip/tooltip.tsx";
import type { CalendarWords, DateRange, DateValue, DayKind, DayMark, FreeDays } from "./calendar.types.ts";
import { addDays, asDate, daysBetween, firstOfMonth, weekday } from "./dates.ts";
import { type Pace, Region, type Span } from "./region.ts";
import "../shared/bare.css";

/* One month: its days, and the shapes under and over them. Not for use outside this folder. */

/** Always six weeks, so the calendar keeps its height and nothing below it jumps. */
export const DAYS = 42;
export const gridStart = (month: DateValue, weekStart: number) => addDays(firstOfMonth(month), -((weekday(firstOfMonth(month)) - weekStart + 7) % 7));

interface LayerProps {
  className: string;
  span: Span | null;
  pace: Pace;
  children?: ReactNode;
}

/** A coloured layer, cut to the shape of some days. */
function Layer({ className, span, pace, children }: LayerProps) {
  const element = useRef<HTMLDivElement>(null);
  const region = useRef<Region>(null);
  const [from, to] = span ?? [-1, -1];
  useLayoutEffect(() => {
    if (!element.current) return;
    const first = !region.current;
    region.current ??= new Region(element.current);
    region.current.go(to > from ? [from, to] : null, first ? "none" : pace);
    // The pace belongs to the change of the days. On its own it changes nothing.
  }, [from, to]);
  useEffect(() => {
    const watch = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => region.current?.measure());
    if (element.current) watch?.observe(element.current);
    return () => {
      watch?.disconnect();
      region.current?.stop();
      region.current = null;
    };
  }, []);
  return <div ref={element} className={`calendar-layer ${className}`} aria-hidden="true">{children}</div>;
}

export interface MonthProps {
  month: DateValue;
  label: string;
  weekStart: number;
  today: DateValue;
  locale?: string;
  /** What is chosen, from the first to the last day. */
  chosen: DateRange | null;
  /** The pale shape: the range, or the one that a second press would make. */
  between: DateRange | null;
  betweenPace: Pace;
  /** The grey shape around it: free days that touch it. */
  free: DateRange | null | undefined;
  /** The solid pills: the first and the last day, or the one day. Each keeps its place in the list, so it slides to its next day. */
  ends: readonly [DateValue | null, DateValue | null];
  pace: Pace;
  isRange: boolean;
  /** The one day that Tab goes to. */
  stop: DateValue;
  off: (date: DateValue) => boolean;
  freeDays?: FreeDays;
  legend: readonly DayKind[];
  marks?: (date: DateValue) => readonly DayMark[] | undefined;
  words: CalendarWords;
  onChoose: (date: DateValue, byKeyboard: boolean) => void;
}

export function Month(props: MonthProps) {
  const { month, label, weekStart, today, locale, chosen, between, betweenPace, free, ends, pace, isRange, stop, off, freeDays, legend, marks, words, onChoose } = props;
  const start = gridStart(month, weekStart);
  const say = useMemo(() => {
    const format = (options: Intl.DateTimeFormatOptions) => {
      const formatter = new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options });
      return (date: DateValue) => formatter.format(asDate(date));
    };
    const number = new Intl.NumberFormat(locale, { useGrouping: false });
    return {
      full: format({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      long: format({ weekday: "long" }),
      short: format({ weekday: "short" }),
      narrow: format({ weekday: "narrow" }),
      number: (date: DateValue) => number.format(Number(date.slice(8))),
    };
  }, [locale]);

  const days = Array.from({ length: DAYS }, (_, index) => addDays(start, index));
  const weeks = Array.from({ length: DAYS / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
  const spanOf = (range: DateRange | null | undefined): Span | null => {
    if (!range) return null;
    const from = Math.max(daysBetween(start, range.from), 0);
    const to = Math.min(daysBetween(start, range.to ?? range.from) + 1, DAYS);
    return to > from ? [from, to] : null;
  };
  const isIn = (date: DateValue) => chosen !== null && date >= chosen.from && date <= (chosen.to ?? chosen.from);

  const marksOf = (date: DateValue) => marks?.(date) ?? [];
  const number = (date: DateValue) => {
    const kinds = legend.flatMap(({ kind }, index) => (marksOf(date).some((mark) => mark.kind === kind) ? [index + 1] : []));
    return (
      <span
        className="calendar-number"
        data-quiet={date.slice(0, 7) !== month.slice(0, 7) || Boolean(freeDays?.(date)) || undefined}
        data-today={date === today || undefined}
      >
        {say.number(date)}
        {kinds.length > 0 && <span className="calendar-dots">{kinds.map((kind) => <span key={kind} className="calendar-dot" data-kind={kind} />)}</span>}
      </span>
    );
  };
  const name = (date: DateValue) =>
    [
      say.full(date),
      date === today && words.today,
      // The tooltip only gives the name. A colour alone says nothing to someone who cannot see it.
      ...legend.flatMap(({ kind, label }) => (marksOf(date).some((mark) => mark.kind === kind) ? [label] : [])),
      isRange && date === chosen?.from && words.rangeStart,
      isRange && date === chosen?.to && words.rangeEnd,
    ].filter(Boolean).join(", ");
  const day = (date: DateValue) => {
    const text = marksOf(date).map((mark) => mark.name).join("\n");
    const button = (
      <button
        type="button"
        className="bare calendar-day press"
        data-date={date}
        data-in={isIn(date) || undefined}
        tabIndex={date === stop ? 0 : -1}
        aria-label={name(date)}
        aria-current={date === today ? "date" : undefined}
        aria-disabled={off(date) || undefined}
        onClick={(event) => !off(date) && onChoose(date, event.detail === 0)}
      >
        {number(date)}
      </button>
    );
    return text ? <Tooltip text={text}>{button}</Tooltip> : button;
  };

  return (
    <div role="grid" aria-label={label} aria-multiselectable={isRange || undefined}>
      <div role="row" className="calendar-week font-body-small">
        {weeks[0]?.map((date) => <span key={date} role="columnheader" aria-label={say.long(date)} className="calendar-weekday"><span>{say.short(date)}</span><span>{say.narrow(date)}</span></span>)}
      </div>
      <div role="rowgroup" className="calendar-weeks">
        <Layer className="calendar-free" span={spanOf(free)} pace={betweenPace} />
        <Layer className="calendar-between" span={spanOf(between)} pace={betweenPace} />
        {weeks.map((week) => (
          <div key={week[0]} role="row" className="calendar-week">
            {week.map((date) => (
              <div key={date} role="gridcell" aria-selected={isIn(date)}>{day(date)}</div>
            ))}
          </div>
        ))}
        {/* The same numbers in the other colour. So each number changes exactly where the shape passes over it. */}
        {ends.map((end, index) => (
          <Layer key={index} className="calendar-chosen" span={spanOf(end ? { from: end, to: end } : null)} pace={pace}>
            <div className="calendar-weeks">{weeks.map((week) => (
            <div key={week[0]} className="calendar-week">{week.map((date) => <span key={date} className="bare calendar-day press" data-copy={date}>{number(date)}</span>)}</div>
            ))}</div>
          </Layer>
        ))}
      </div>
    </div>
  );
}
