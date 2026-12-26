const whole = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

/** Writes an amount in pence as pounds. Pence show only when there are some: £82, but £82.50. */
export function pounds(pence: number): string {
  return (pence % 100 === 0 ? whole : exact).format(pence / 100);
}

const amount = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

/** Writes an amount in pence for a field that already shows the £ sign: 15,000. */
export function poundsForField(pence: number): string {
  return amount.format(pence / 100);
}

/** Puts the commas in typed pounds: 180000 becomes 180,000. Text that is not an amount stays as it is. */
export function groupPounds(text: string): string {
  const typed = /^(\d+)(\.\d*)?$/.exec(text.replaceAll(",", ""));
  return typed ? `${typed[1]?.replace(/\B(?=(?:\d{3})+$)/g, ",")}${typed[2] ?? ""}` : text;
}

/** Reads typed pounds as pence. It accepts 15000, 15,000 and 15,000.50. Anything else gives `null`. */
export function parsePounds(text: string): number | null {
  const typed = /^(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!typed) return null;
  const [, whole = "", part = ""] = typed;
  const pence = Number(whole.replaceAll(",", "") + part.padEnd(2, "0"));
  return Number.isSafeInteger(pence) ? pence : null;
}

// The text has no time, so UTC keeps the same day everywhere.
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Writes "2026-12-07" as 7 December 2026. */
export function formatDate(date: string): string {
  return day.format(new Date(`${date}T00:00:00Z`));
}

/** Writes a number of employees with its word: 1 employee, 4 employees. */
export function employeeCount(count: number): string {
  return `${count.toLocaleString("en-GB")} ${count === 1 ? "employee" : "employees"}`;
}
