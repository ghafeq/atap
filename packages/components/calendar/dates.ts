import type { DateRange, DateValue, FreeDays } from "./calendar.types.ts";

/* Days without a time or a time zone. They are counted in UTC, so a change to summer time never skips a day. */

const DAY = 86_400_000;
const count = (date: DateValue) => Date.parse(`${date}T00:00:00Z`) / DAY;
const fromCount = (days: number) => new Date(days * DAY).toISOString().slice(0, 10);

export const asDate = (date: DateValue) => new Date(count(date) * DAY);
export const addDays = (date: DateValue, days: number): DateValue => fromCount(count(date) + days);
/** How many days `to` lies after `from`. */
export const daysBetween = (from: DateValue, to: DateValue) => count(to) - count(from);
/** 0 is Sunday. */
export const weekday = (date: DateValue) => asDate(date).getUTCDay();
export const firstOfMonth = (date: DateValue): DateValue => `${date.slice(0, 8)}01`;

/** The same day in another month, or the last day if that month is shorter. */
export function addMonths(date: DateValue, months: number): DateValue {
  const first = asDate(firstOfMonth(date));
  first.setUTCMonth(first.getUTCMonth() + months);
  const start = first.toISOString().slice(0, 10);
  first.setUTCMonth(first.getUTCMonth() + 1);
  const length = first.getTime() / DAY - count(start);
  return addDays(start, Math.min(Number(date.slice(8)), length) - 1);
}

/** Today where the person is. */
export function todayHere(): DateValue {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
}

/** The first day of the week in a language: 0 is Sunday. Monday if the browser does not know. */
export function weekStartOf(locale?: string) {
  const of = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  return ((of.getWeekInfo?.() ?? of.weekInfo)?.firstDay ?? 1) % 7;
}

export interface Stretch {
  from: DateValue;
  to: DateValue;
  /** All days, the free ones too. */
  days: number;
  /** Only the days that are not free. */
  spent: number;
}

/** The chosen days, with the free days that touch them: four days of leave can be ten days off. */
export function stretch({ from, to }: DateRange, freeDays: FreeDays): Stretch {
  const end = to ?? from;
  let spent = 0;
  for (let day = from; day <= end; day = addDays(day, 1)) if (!freeDays(day)) spent++;
  const reach = (day: DateValue, step: number) => {
    for (let tries = 0; spent > 0 && tries < 366 && freeDays(addDays(day, step)); tries++) day = addDays(day, step);
    return day;
  };
  const all = { from: reach(from, -1), to: reach(end, 1) };
  return { ...all, days: daysBetween(all.from, all.to) + 1, spent };
}
