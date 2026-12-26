import type { ReactNode } from "react";
import "./fact-list.css";

export interface Fact {
  id: string;
  label: string;
  value: ReactNode;
  /** A number that matters more than the others, such as an amount to pay. It is larger. */
  strong?: boolean;
}

export interface FactListProps {
  facts: readonly Fact[];
  /**
   * - `rows`: one fact on each line. With little room, the name stands above it. The default.
   * - `split`: the same, but always two equal columns. For a Paper, where all facts start on one line down the middle.
   * - `columns`: next to each other, each with its name above it. For two or three short facts. With little room it is `split`.
   */
  layout?: "rows" | "split" | "columns";
}

/** Facts to read, not to compare: grey names, dark facts, and no lines. This is the only place that gives a fact its look. Guide: fact-list.md */
export function FactList({ facts, layout = "rows" }: FactListProps) {
  return (
    <div className="fact-list-room">
      <dl className="fact-list" data-layout={layout}>
        {facts.map(({ id, label, value, strong }) => (
          <div key={id}>
            <dt className="font-body">{label}</dt>
            <dd className={strong ? "font-value" : "font-body fw-medium"}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
