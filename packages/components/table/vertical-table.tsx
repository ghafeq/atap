import type { ReactNode } from "react";
import { useId } from "react";
import "../shared/visually-hidden.css";
import { FONTS } from "./fonts.ts";
import type { ColumnKind } from "./table.types.ts";
import "./table.css";

export interface TableDetail {
  /** Different for each row. */
  id: string;
  /** What it is, such as "Due date". */
  label: string;
  /** What the value holds. It sets the font. Default: `text`. */
  kind?: Exclude<ColumnKind, "action">;
  value: ReactNode;
}

export interface VerticalTableProps {
  /** What the table shows, such as "Invoice A-2473". */
  caption: string;
  /** Only if a heading right above says the same. Screen readers still read it. */
  captionHidden?: boolean;
  details: readonly TableDetail[];
  /** To place the table. Never to change its look. */
  className?: string;
}

/** Everything about one thing, such as one invoice: names on the left, values on the right. Guide: table.md */
export function VerticalTable({ caption, captionHidden, details, className }: VerticalTableProps) {
  const id = useId();
  return (
    <div className={`table font-body${className ? ` ${className}` : ""}`} data-variant="boxed" data-vertical="">
      <div id={id} className={captionHidden ? "visually-hidden" : "table-caption font-heading-small"}>{caption}</div>
      <div className="table-box">
        {/* The roles are written out, because Safari and Chrome drop them when the name stands above its value. */}
        <table role="table" aria-labelledby={id}>
          <tbody role="rowgroup">
            {details.map(({ id: key, label, kind = "text", value }) => (
              <tr key={key} role="row">
                <th scope="row" role="rowheader" className="fw-medium">{label}</th>
                <td role="cell" className={FONTS[kind]} data-kind={kind}>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
