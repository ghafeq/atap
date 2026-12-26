"use client";

import { type ReactNode, useId } from "react";
import { type TableDetail, VerticalTable } from "@kit/table/vertical-table.tsx";
import "./paper.css";

export interface PaperProps {
  /** What it is: "Quote" or "Receipt". */
  title: string;
  /** A StatusTag, only when something is wrong with it, such as "Out of date". */
  tag?: ReactNode;
  /** The one amount that matters most. */
  amountLabel: string;
  amount: ReactNode;
  /** Groups of facts. Each is a VerticalTable with its own small heading. Put the total last. */
  groups: readonly { title: string; details: readonly TableDetail[] }[];
  /** One sentence at the end. */
  note?: ReactNode;
}

/** A document that looks like paper: square corners, and nothing on it to press. */
export function Paper({ title, tag, amountLabel, amount, groups, note }: PaperProps) {
  const id = useId();
  return (
    <section className="paper" aria-labelledby={id}>
      <div className="paper-head">
        <span className="font-heading-small" aria-hidden="true">Atap</span>
        {tag}
        <h2 id={id} className="font-heading-small paper-title">{title}</h2>
      </div>
      <div>
        <p className="paper-quiet">{amountLabel}</p>
        <p className="font-value-large">{amount}</p>
      </div>
      {groups.map((group) => (
        <div key={group.title}>
          <h3 className="paper-group font-body fw-medium">{group.title}</h3>
          <VerticalTable caption={group.title} captionHidden details={group.details} />
        </div>
      ))}
      {note && <p className="paper-quiet font-body-small">{note}</p>}
    </section>
  );
}
