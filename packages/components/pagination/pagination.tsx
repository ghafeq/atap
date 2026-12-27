"use client";

import { Content, look, whenReady } from "../button/parts.tsx";
import { Icon } from "../icon/icon.tsx";
import { Select } from "../select/select.tsx";
import { LABELS, type PaginationLabels } from "./labels.ts";
import { pagesFor, slots } from "./pages.ts";
import "../shared/bare.css";
import "../shared/visually-hidden.css";
import "./pagination.css";

export type { PaginationLabels } from "./labels.ts";
export { pageOf } from "./pages.ts";

/** How people choose a page. Where there is little room, `numbers` becomes `compact` by itself. */
export type PaginationVariant = "numbers" | "compact";

interface Sizes {
  /** Lets people choose how many rows they see, such as `[10, 25, 50]`. `pageSize` must be one of them. */
  pageSizes: readonly number[];
  /** Gives the new size, and the page that still has the first row people saw. Set both. */
  onPageSizeChange: (pageSize: number, page: number) => void;
}

export type PaginationProps = {
  /** What it belongs to, for a screen reader, such as "Pages of invoices". */
  label: string;
  /** The current page. The first one is 1. */
  page: number;
  onPageChange: (page: number) => void;
  /** How many rows there are on all pages together. */
  total: number;
  /** How many rows a page has. Default: 10. */
  pageSize?: number;
  /** Default: `numbers`. */
  variant?: PaginationVariant;
  /** Shows "Showing 11 to 20 of 96". Without it, only screen readers get it. */
  rangeShown?: boolean;
  /** Other words, or another language. */
  labels?: Partial<PaginationLabels>;
  /** To place it. Never to change its look. */
  className?: string;
} & (Sizes | { [K in keyof Sizes]?: never });

/** Takes people through a long list, one page at a time. Guide: pagination.md */
export function Pagination({ label, page: wanted, onPageChange, total, pageSize = 10, pageSizes, onPageSizeChange, variant = "numbers", rangeShown = false, labels, className }: PaginationProps) {
  if (total < 1) return null;
  const words = { ...LABELS, ...labels };
  const count = pagesFor(total, pageSize);
  const page = Math.min(Math.max(1, wanted), count);
  const sizesShown = pageSizes !== undefined && total > Math.min(...pageSizes);
  if (count === 1 && !sizesShown && !rangeShown) return null;
  const first = (page - 1) * pageSize + 1;

  // At the end it keeps the focus and does nothing. `disabled` would throw the focus off the page.
  const step = (to: number) => {
    const off = to < 1 || to > count;
    return { ...look({ variant: "subtle" }), type: "button" as const, "aria-disabled": off || undefined, "data-off": off ? "" : undefined, onClick: whenReady(off, () => onPageChange(to)) };
  };

  return (
    <div className={`pagination font-body${className ? ` ${className}` : ""}`} data-variant={variant} data-ends={rangeShown || sizesShown || undefined}>
      <div className="pagination-bar">
        <div className="pagination-about">
          {sizesShown && (
            <Select
              className="pagination-size"
              label={words.pageSize}
              options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
              value={String(pageSize)}
              onValueChange={(value) => {
                const size = Number(value);
                if (size !== pageSize) onPageSizeChange(size, Math.ceil(first / size));
              }}
            />
          )}
          <span role="status" className={rangeShown ? "pagination-range font-numeric" : "visually-hidden"}>{words.range(first, Math.min(total, page * pageSize), total)}</span>
        </div>
        {count > 1 && (
          <nav className="pagination-pages" aria-label={label}>
            <button {...step(page - 1)}><span className="button-content"><Content leadingIcon="previous-month">{words.previous}</Content></span></button>
            {variant === "numbers" && (
              <ol role="list" className="bare pagination-numbers">
                {slots(page, count).map((slot) => (
                  <li key={slot} aria-hidden={typeof slot === "string" || undefined}>
                    {typeof slot === "string" ? <span className="pagination-gap"><Icon name="more" /></span> : (
                      <button
                        // Quiet, because the table is the main thing. An edge shows where people are.
                        {...look({ variant: slot === page ? "outline" : "subtle" })}
                        type="button"
                        aria-label={words.page(slot)}
                        aria-current={slot === page ? "page" : undefined}
                        onClick={() => { if (slot !== page) onPageChange(slot); }}
                      >
                        <span className="font-numeric">{slot}</span>
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            )}
            <span className="pagination-place font-numeric">{words.pageOf(page, count)}</span>
            <button {...step(page + 1)}><span className="button-content"><Content trailingIcon="next-month">{words.next}</Content></span></button>
          </nav>
        )}
      </div>
    </div>
  );
}
