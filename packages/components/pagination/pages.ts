/** A page number, or a gap where pages are left out. */
export type Slot = number | "gap-start" | "gap-end";

const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

/**
 * The numbers to show: the first, the last, and those around the current page. From eight pages on there are always
 * seven slots, so "Next" stays under the pointer while people press it. A gap never stands for a single page.
 */
export function slots(page: number, count: number): Slot[] {
  if (count <= 7) return run(1, count);
  if (page <= 4) return [...run(1, 5), "gap-end", count];
  if (page >= count - 3) return [1, "gap-start", ...run(count - 4, count)];
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", count];
}

/** How many pages there are. Never less than one. */
export const pagesFor = (total: number, pageSize: number) => Math.max(1, Math.ceil(total / pageSize));

/** The rows of one page, if the browser has them all. A page that is gone gives the last one, as Pagination does. */
export function pageOf<Row>(rows: readonly Row[], page: number, pageSize: number): Row[] {
  const at = Math.min(Math.max(1, page), pagesFor(rows.length, pageSize)) - 1;
  return rows.slice(at * pageSize, (at + 1) * pageSize);
}
