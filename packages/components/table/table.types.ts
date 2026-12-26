import type { ReactNode } from "react";

/** How the table looks. */
export type TableVariant = "default" | "boxed" | "lines" | "striped" | "plain";

/**
 * What a column holds. It sets the font, the side and if the words may wrap:
 * `text` wraps. `number` is for amounts, at the end of the cell. `date`. `code` is for numbers that people copy, such as
 * an invoice number. `status` is for a StatusTag, so its words never break. `action` is for small buttons, at the end.
 */
export type ColumnKind = "text" | "number" | "date" | "code" | "status" | "action";

export interface TableColumn<Row> {
  /** Different for each column. */
  id: string;
  /** The heading. Always there, also for screen readers. */
  header: string;
  /** Only for a column that explains itself, such as buttons. Screen readers still read it. */
  headerHidden?: boolean;
  /** Default: `text`. */
  kind?: ColumnKind;
  /** What stands in the cell: words, or a part such as StatusTag. */
  cell: (row: Row) => ReactNode;
  /** The last row, such as "Total" in the first column and the sum in the last. */
  footer?: ReactNode;
}

export interface TableProps<Row> {
  /** What the table shows, such as "Invoices in 2026". */
  caption: string;
  /** Only if a heading right above says the same. Screen readers still read it. */
  captionHidden?: boolean;
  /** The first one names its row, so it holds what makes each row different. */
  columns: readonly [TableColumn<Row>, ...TableColumn<Row>[]];
  rows: readonly Row[];
  /** What stays the same for a row, such as its invoice number. */
  rowKey: (row: Row) => string;
  /** Default: `default`, with lines between the rows. */
  variant?: TableVariant;
  /** What people see without rows. Say what they can do. Default: "Nothing here yet". */
  empty?: ReactNode;
  /** To place the table. Never to change its look. */
  className?: string;
}
