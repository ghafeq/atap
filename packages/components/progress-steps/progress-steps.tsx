"use client";

import { type ComponentPropsWithRef, type CSSProperties, type ReactNode, useState } from "react";
import "../../icon/styles.css";
import "../shared/bare.css";
import "../shared/draw.css";
import "../shared/marker.css";
import "../shared/press.css";
import "../shared/visually-hidden.css";
import "./progress-steps.css";

export type Step = {
  /** Short, such as "Travellers". Give each step another name. */
  name: string;
  /** A few more words under the name. */
  description?: string;
  /** People cannot go back to it, such as after a payment. */
  disabled?: boolean;
} & (
  | { status?: undefined; statusLabel?: undefined }
  | {
      /** `danger`: something in it must be corrected. `skipped`: it was not needed. */
      status: "danger" | "skipped";
      /** Such as "Check the dates" or "Skipped". It stands in the place of the description. */
      statusLabel: string;
    }
);

export type ProgressStepsProps = Omit<ComponentPropsWithRef<"nav">, "children" | "style" | "onSelect" | "aria-label"> & {
  /** What the steps lead to, such as "Buy a policy". Only screen readers read it. */
  "aria-label": string;
  steps: readonly Step[];
  /** The step people are at. The first is 0. As many as there are steps: all of them are done. */
  current: number;
  /**
   * - `row`: next to each other. The default.
   * - `side`: under each other on a large screen, for a narrow column beside the page. Below that, a row.
   */
  layout?: "row" | "side";
  /** Makes the steps before this one buttons, to go back to. */
  onSelect?: (index: number) => void;
  /** Read after the name of a step that is done. Default: "Done". */
  doneLabel?: string;
  /** Shown with little room. Default: "Step 2 of 4". */
  countLabel?: (step: number, total: number) => string;
  /** Shown with little room or beside the page, when every step is done. Default: "All steps are done". */
  finishedLabel?: string;
  /** Under `finishedLabel`, beside the page. Such as "6 of 6 steps". */
  finishedDescription?: string;
  /** To place it. Never to change its look. */
  className?: string;
};

/** Where people are in a task with a fixed order. Guide: progress-steps.md */
export function ProgressSteps({
  steps, current, onSelect, doneLabel = "Done", countLabel = (step, total) => `Step ${step} of ${total}`,
  finishedLabel = "All steps are done", finishedDescription, layout = "row", className, ...rest
}: ProgressStepsProps) {
  // Only a change moves. A page that opens at step 3 just shows step 3.
  const [move, setMove] = useState({ now: current, from: current });
  if (move.now !== current) setMove({ now: current, from: move.now });
  const way = move.now === move.from ? undefined : move.now > move.from ? "forward" : "back";
  const at = steps[current];
  /** Beside the page, a journey that is over is one line. A step with a problem keeps the list. */
  const folds = layout === "side" && steps.length > 0 && current >= steps.length && steps.every(({ status }) => status !== "danger");
  const about = (step: Step) => step.statusLabel ?? step.description;

  return (
    <nav {...rest} className={`steps font-body${className ? ` ${className}` : ""}`} data-layout={layout} data-way={way} data-many={steps.length > 4 || undefined} data-folds={folds || undefined}>
      <ol role="list" className="bare steps-list">
        {steps.map((step, index) => {
          const state = step.status ?? (index < current ? "done" : index === current ? "current" : "next");
          const opens = onSelect && index < current && !step.disabled && !folds;
          const words = about(step);
          const inside = (
            <>
              <span className="steps-name fw-medium">{step.name}{state === "done" && <span className="visually-hidden">, {doneLabel}</span>}</span>
              {words && <span className="steps-about font-body-small"><span className="visually-hidden">, </span>{words}</span>}
            </>
          );
          return (
            <li
              key={step.name}
              className="steps-item"
              // How many places it stands below the first one, where the steps fold together.
              style={{ "--steps-to-first": -index } as CSSProperties}
              data-state={state}
              data-passed={index < current || undefined}
              data-here={index === current || undefined}
              data-just={(way === "forward" && index >= move.from && index < current) || undefined}
              aria-current={index === current ? "step" : undefined}
            >
              {/* The circle stays the same element when a step becomes a button, or its tick could not draw itself. */}
              <span className={`steps-step${opens ? " press-row" : ""}`}>
                <span className="press-part"><Marker number={index + 1} tone={state === "done" ? "soft" : index === current ? "solid" : undefined} /></span>
                {opens
                  ? <button type="button" className="bare steps-words" onClick={() => onSelect(index)}>{inside}</button>
                  : <span className="bare steps-words">{inside}</span>}
              </span>
              {index < steps.length - 1 && <span className="steps-line" />}
            </li>
          );
        })}
      </ol>
      {/* The list is still there for screen readers. */}
      {folds && (
        <p className="steps-finished" aria-hidden="true">
          <span className="marker steps-marker" data-tone="solid">
            <svg className="icon icon-small" viewBox="0 0 24 24"><path d="M4 12l5 5L20 6" /></svg>
          </span>
          <span className="bare steps-words">
            <span className="fw-medium">{finishedLabel}</span>
            {finishedDescription && <span className="steps-about font-body-small">{finishedDescription}</span>}
          </span>
        </p>
      )}
      {/* With little room, only this step has words. The list still has all of them for screen readers. */}
      <p className="steps-now" aria-hidden="true" data-state={at?.status}>
        <Swap on={current}>
          {at ? <><span className="steps-count">{countLabel(current + 1, steps.length)}</span><span className="fw-medium">{at.name}</span></> : <span className="fw-medium">{finishedLabel}</span>}
          {at && about(at) && <span className="steps-about font-body-small">{about(at)}</span>}
        </Swap>
      </p>
    </nav>
  );
}

/** New words fade in. The first ones do not. */
function Swap({ on, children }: { on: number; children: ReactNode }) {
  const [first] = useState(on);
  const [moved, setMoved] = useState(false);
  if (!moved && on !== first) setMoved(true);
  return <span key={on} className="steps-swap" data-arrives={moved || undefined}>{children}</span>;
}

/** All signs are always there, so each one can fade or draw, and can turn back halfway. */
function Marker({ number, tone }: { number: number; tone: "solid" | "soft" | undefined }) {
  return (
    <span className="marker steps-marker fw-medium font-numeric" data-tone={tone} aria-hidden="true">
      <span className="steps-number">{number}</span>
      <svg className="icon icon-small steps-tick" viewBox="0 0 24 24"><path className="draw" d="M4 12l5 5L20 6" pathLength="1" /></svg>
      <svg className="icon icon-small steps-danger" viewBox="0 0 24 24"><path d="M12 5v8M12 18h.01" /></svg>
      <svg className="icon icon-small steps-skipped" viewBox="0 0 24 24"><path d="M5 12h14" /></svg>
    </span>
  );
}
