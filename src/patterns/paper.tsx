"use client";

import { type ReactNode, useId } from "react";
import { type Fact, FactList } from "@kit/fact-list/fact-list.tsx";
import { Row } from "@layout/row.tsx";
import "./paper.css";

export interface PaperProps {
  /** What it is: "Quote from Atap" or "Receipt from Atap". */
  title: string;
  /** The quiet line below the title, such as the reference. */
  subtitle: string;
  /** A StatusTag, only when something is wrong with it, such as "Out of date". */
  tag?: ReactNode;
  /** Two short blocks side by side, such as who it is for and when. */
  blocks: readonly [Fact, Fact];
  /** Groups of facts, with a line between them. */
  groups: readonly (readonly Fact[])[];
  /** The one amount that matters most. It ends the last group. */
  total: Fact;
  /** One sentence at the end, beside the logo. */
  note: ReactNode;
}

/**
 * A document that looks like paper: square corners, thin lines from edge to edge, and nothing on it to press.
 * Every fact starts on one line down the middle.
 */
export function Paper({ title, subtitle, tag, blocks, groups, total, note }: PaperProps) {
  const id = useId();
  return (
    <section className="paper font-body" aria-labelledby={id}>
      <Row gap="medium" justify="between" className="paper-part">
        <div>
          <h2 id={id} className="font-body fw-medium">{title}</h2>
          <p className="text-secondary">{subtitle}</p>
        </div>
        {tag}
      </Row>
      <div className="paper-part">
        <FactList layout="columns" facts={blocks} />
      </div>
      {groups.map((facts, index) => (
        <div key={index} className="paper-part">
          <FactList layout="split" facts={index === groups.length - 1 ? [...facts, { ...total, strong: true }] : facts} />
        </div>
      ))}
      <Row gap="medium" justify="between" className="paper-part paper-foot">
        <img className="paper-logo" src="/icon.svg" alt="" />
        <p className="font-body-small text-secondary">{note}</p>
      </Row>
    </section>
  );
}
