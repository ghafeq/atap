"use client";

import { useId, useLayoutEffect, useRef } from "react";
import "../shared/visually-hidden.css";
import { FONTS } from "./fonts.ts";
import type { TableProps } from "./table.types.ts";
import "./table.css";

export type { ColumnKind, TableColumn, TableProps, TableVariant } from "./table.types.ts";

/** Finds out if some columns are out of sight, and on which side. Only then the keys need a way in. */
function useSides() {
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const look = () => {
      const hides = box.scrollWidth - box.clientWidth;
      // From right to left the browser counts down from 0.
      const at = Math.abs(box.scrollLeft);
      const wide = hides > 1;
      box.toggleAttribute("data-before", wide && at > 1);
      box.toggleAttribute("data-after", wide && at < hides - 1);
      if (wide) box.tabIndex = 0;
      else box.removeAttribute("tabindex");
    };
    look();
    box.addEventListener("scroll", look, { passive: true });
    const size = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(look);
    size?.observe(box);
    if (box.firstElementChild) size?.observe(box.firstElementChild);
    return () => {
      box.removeEventListener("scroll", look);
      size?.disconnect();
    };
  }, []);
  return scroller;
}

/** Things of one kind, such as invoices, to compare and to look up. Guide: table.md */
export function Table<Row>({ caption, captionHidden, columns, rows, rowKey, variant = "default", empty = "Nothing here yet", className }: TableProps<Row>) {
  const id = useId();
  const scroller = useSides();
  const [first, ...others] = columns;
  const total = rows.length > 0 && columns.some((column) => column.footer !== undefined);
  return (
    <div className={`table font-body${className ? ` ${className}` : ""}`} data-variant={variant}>
      {/* Not a `caption`: that would move out of sight with the columns. */}
      <div id={id} className={captionHidden ? "visually-hidden" : "table-caption font-heading-small"}>{caption}</div>
      <div className="table-box">
        <div ref={scroller} className="table-scroller" role="group" aria-labelledby={id}>
          <table aria-labelledby={id}>
            <thead>
              <tr>
                {columns.map(({ id: key, header, headerHidden, kind = "text" }) => (
                  <th key={key} scope="col" className="fw-medium" data-kind={kind}>
                    {headerHidden ? <span className="visually-hidden">{header}</span> : header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && <tr><td className="table-empty" colSpan={columns.length}>{empty}</td></tr>}
              {rows.map((row) => (
                <tr key={rowKey(row)}>
                  <th scope="row" className={FONTS[first.kind ?? "text"] ?? "fw-medium"} data-kind={first.kind ?? "text"}>{first.cell(row)}</th>
                  {others.map(({ id: key, kind = "text", cell }) => <td key={key} className={FONTS[kind]} data-kind={kind}>{cell(row)}</td>)}
                </tr>
              ))}
            </tbody>
            {total && (
              <tfoot>
                <tr>
                  {/* The words of the first column are no code here. */}
                  <th scope="row" className="fw-medium" data-kind="text">{first.footer}</th>
                  {others.map(({ id: key, kind = "text", footer }) => <td key={key} className={`fw-medium ${FONTS[kind] ?? ""}`} data-kind={kind}>{footer}</td>)}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
