/** A day as "2026-12-25": the year, the month and the day. No time, so no time zone can shift it. */
export type DateValue = string;

/** The first and the last day. `to` is null while people still have to choose it. */
export interface DateRange {
  from: DateValue;
  to: DateValue | null;
}

/** True for a day that is free anyway: a weekend or a public holiday. */
export type FreeDays = (date: DateValue) => boolean;

/** A kind of day that gets a dot, such as "Public holiday". Its place in the list decides its colour. At most seven. */
export interface DayKind {
  kind: string;
  label: string;
}

/** What is special about a day: the kind, and its own name such as "Christmas". */
export interface DayMark {
  kind: string;
  name: string;
}

export interface CalendarWords {
  previousMonth: string;
  nextMonth: string;
  today: string;
  rangeStart: string;
  rangeEnd: string;
  /** Seen below the days of a range while nothing is chosen, and after the first day. */
  pickFirst: string;
  pickLast: string;
}

interface Shared {
  /** What the date is for, such as "Start of your cover". Read aloud as the name of the calendar. */
  label: string;
  /** The first and the last day that people can choose. */
  min?: DateValue;
  max?: DateValue;
  /** True for a day that cannot be chosen. A range can go across it, but not start or end there. */
  unavailable?: (date: DateValue) => boolean;
  /** Free days are quieter. With `range`, the choice grows to the free days that touch it. */
  freeDays?: FreeDays;
  /** The kinds of days that get a dot. They are explained below the days, in this order. */
  legend?: readonly DayKind[];
  /** What is special about a day. It gets a dot for each kind, and a tooltip with the names. */
  marks?: (date: DateValue) => readonly DayMark[] | undefined;
  /** The language of the months and days, such as "de". Default: that of the browser. */
  locale?: string;
  /** 0 is Sunday. Default: what is usual for the language. */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** The month that shows first, as any day in it. Default: that of the value, or this month. */
  defaultMonth?: DateValue;
  /** Default: today where the person is. */
  today?: DateValue;
  /** Our words, in the language of the product. Most are only read aloud. */
  words?: Partial<CalendarWords>;
  /** To place the calendar. Never to change its look. */
  className?: string;
}

interface One {
  range?: false;
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onValueChange?: (value: DateValue) => void;
}

interface FromTo {
  /** A first and a last day. */
  range: true;
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called after the first day too, with `to: null`. */
  onValueChange?: (value: DateRange) => void;
}

export type CalendarProps = Shared & (One | FromTo);
