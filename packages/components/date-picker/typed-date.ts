import type { DateValue } from "../calendar/calendar.types.ts";

/* A date as people type it, in the order of their language. For use inside this folder only. */

type Part = "day" | "month" | "year";
const SIZE: Record<Part, number> = { day: 2, month: 2, year: 4 };

export interface DateForm {
  order: Part[];
  /** For the masked field, such as "00/00/0000". */
  mask: string;
  /** What is still open, such as "DD/MM/YYYY". */
  placeholder: string;
}

/** The first letter of "day", "month" and "year" in a language: D, M and Y, or T, M and J in German. */
function letters(locale?: string): Record<Part, string> {
  const known = { day: "D", month: "M", year: "Y" };
  try {
    const names = new Intl.DisplayNames(locale ? [locale] : [], { type: "dateTimeField" });
    const own = (["day", "month", "year"] as const).map((part) => [part, names.of(part)?.[0]?.toLocaleUpperCase(locale) ?? ""] as const);
    // The field runs from left to right, so other scripts would get mixed up.
    return own.every(([, letter]) => /[\p{Script=Latin}\p{Script=Han}]/u.test(letter)) ? (Object.fromEntries(own) as Record<Part, string>) : known;
  } catch {
    return known;
  }
}

export function formOf(locale?: string): DateForm {
  const format = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric", calendar: "gregory", numberingSystem: "latn", timeZone: "UTC" });
  const letter = letters(locale);
  const order: Part[] = [];
  let mask = "";
  let placeholder = "";
  let between = "";
  for (const { type, value } of format.formatToParts(Date.UTC(2026, 11, 25))) {
    if (type === "day" || type === "month" || type === "year") {
      // Only what stands between two parts. Nobody types what follows the last one.
      if (order.length) { mask += between; placeholder += between; }
      order.push(type);
      mask += "0".repeat(SIZE[type]);
      placeholder += letter[type].repeat(SIZE[type]);
      between = "";
    } else between += value.replace(/[\u200e\u200f\u061c]/g, "");
  }
  return { order, mask, placeholder };
}

/** The digits of a day, in the order of the language. */
export const digitsOf = (date: DateValue | null | undefined, { order }: DateForm) => {
  if (!date) return "";
  const [year = "", month = "", day = ""] = date.split("-");
  return order.map((part) => ({ year, month, day })[part]).join("");
};

/** The day, or nothing if it is not whole or does not exist, such as 31 February. */
export function dayOf(digits: string, { order }: DateForm): DateValue | null {
  if (digits.length !== 8) return null;
  const found = { day: "", month: "", year: "" };
  let at = 0;
  for (const part of order) { found[part] = digits.slice(at, at + SIZE[part]); at += SIZE[part]; }
  const date = `${found.year}-${found.month}-${found.day}`;
  const time = Date.parse(`${date}T00:00:00Z`);
  // Some browsers turn 31 February into 3 March.
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === date ? date : null;
}

/** People type "5/" for the fifth. Then the zero comes by itself. */
export function padded(digits: string, { order }: DateForm): string {
  let at = 0;
  for (const part of order) {
    if (SIZE[part] === 2 && digits.length === at + 1 && digits[at] !== "0") return `${digits.slice(0, at)}0${digits[at]}`;
    at += SIZE[part];
  }
  return digits;
}

/** The digits of a pasted date: "2026-12-25", or "5/3/2026" in the order of the language. */
export function pasted(text: string, form: DateForm): string | null {
  const parts = text.trim().match(/\d+/g) ?? [];
  if (parts.length !== 3 || /[a-z]/i.test(text)) return null;
  const order: Part[] = parts[0]?.length === 4 ? ["year", "month", "day"] : form.order;
  const found = Object.fromEntries(order.map((part, index) => [part, (parts[index] ?? "").padStart(2, "0")])) as Record<Part, string>;
  if (found.year.length !== 4 || found.month.length !== 2 || found.day.length !== 2) return null;
  return digitsOf(`${found.year}-${found.month}-${found.day}`, form);
}
