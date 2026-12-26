import type { CalendarProps, DateRange, DateValue } from "../calendar/calendar.types.ts";

/** A range that is ready: people chose both days. */
export interface FullRange extends DateRange {
  to: DateValue;
}

/** What the calendar in the popup can do, as in Calendar. */
export type CalendarOptions = Pick<
  CalendarProps,
  "min" | "max" | "unavailable" | "freeDays" | "legend" | "marks" | "locale" | "weekStart" | "defaultMonth" | "today" | "words"
>;

export type { DateRange, DateValue };
