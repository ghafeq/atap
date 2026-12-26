/** Everything that the pagination says by itself. */
export interface PaginationLabels {
  previous: string;
  next: string;
  /** The name of a number, for a screen reader. */
  page: (page: number) => string;
  /** In place of the numbers, where there is little room. */
  pageOf: (page: number, count: number) => string;
  /** Which rows people see. Also read aloud when it changes. */
  range: (from: number, to: number, total: number) => string;
  pageSize: string;
}

const count = (value: number) => new Intl.NumberFormat("en").format(value);

export const LABELS: PaginationLabels = {
  previous: "Previous",
  next: "Next",
  page: (page) => `Page ${count(page)}`,
  pageOf: (page, pages) => `Page ${count(page)} of ${count(pages)}`,
  range: (from, to, total) => (from === to ? `Showing ${count(from)} of ${count(total)}` : `Showing ${count(from)} to ${count(to)} of ${count(total)}`),
  pageSize: "Rows per page",
};
