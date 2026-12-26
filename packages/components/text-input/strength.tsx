"use client";

import { type CSSProperties, useId } from "react";
import { FlowWords } from "../shared/flow.tsx";
import { Announce } from "./announce.tsx";
import "../../icon/styles.css";
import "../shared/swap.css";
import "./strength.css";

export interface PasswordRule {
  /** Such as "At least 12 characters". */
  label: string;
  met: (password: string) => boolean;
}

export interface StrengthLabels {
  empty: string;
  weak: string;
  medium: string;
  strong: string;
  /** Read out after each rule. */
  met: string;
  notMet: string;
}

const ENGLISH: StrengthLabels = {
  empty: "Enter a password", weak: "Weak password", medium: "Medium password", strong: "Strong password", met: "done", notMet: "not done yet",
};

/** An empty circle that fills when the rule is met. The tick is a hole, as in the Loader. */
function RuleMark({ met }: { met: boolean }) {
  const id = useId();
  return (
    <svg className="icon strength-mark" data-met={met || undefined} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" stroke="none" />
        <path d="M8 12l2.5 2.5L16 9" stroke="black" />
      </mask>
      <circle className="strength-fill swap" cx="12" cy="12" r="10" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}

/** How strong a new password is: one part of the bar for each rule. For use inside PasswordInput only. */
export function Strength({ id, value, rules, labels = ENGLISH }: { id: string; value: string; rules: readonly PasswordRule[]; labels?: StrengthLabels }) {
  const results = rules.map((rule) => value !== "" && rule.met(value));
  const count = results.filter(Boolean).length;
  const level = value === "" ? "empty" : count === rules.length ? "strong" : count > rules.length / 2 ? "medium" : "weak";
  return (
    <div className="strength" data-level={level}>
      {/* The words below say the same. */}
      <div className="strength-bar" aria-hidden="true">
        {rules.map((rule, i) => <span key={rule.label} data-on={i < count || undefined} style={{ "--strength-part": i } as CSSProperties} />)}
      </div>
      <p className="strength-words fw-medium"><FlowWords words={labels[level]} /></p>
      <ul id={id} className="strength-rules">
        {rules.map((rule, i) => (
          <li key={rule.label} data-met={results[i] || undefined}>
            <RuleMark met={results[i] === true} />
            <span>{rule.label}<span className="visually-hidden">, {results[i] ? labels.met : labels.notMet}. </span></span>
          </li>
        ))}
      </ul>
      <Announce words={value === "" ? "" : `${labels[level]}, ${count}/${rules.length}`} />
    </div>
  );
}
