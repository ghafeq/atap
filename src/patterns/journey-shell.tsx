"use client";

import type { ReactNode } from "react";
import "@kit/shared/visually-hidden.css";
import { focusField } from "./focus-field.ts";
import "./journey-shell.css";

export interface JourneyShellProps {
  /** Such as the Demo controls. Below the steps on a large screen, else at the end of the line of the logo. */
  action?: ReactNode;
  /** ProgressSteps with `layout="side"`. */
  steps?: ReactNode;
  /** The page, made with JourneyPage. */
  children: ReactNode;
}

/**
 * The frame of every page: the logo and the steps on the shell, and one container that holds the page.
 * Every page has an element with the id `content`. Guide: docs/design-language/layout/page-layouts.md#journey
 */
export function JourneyShell({ action, steps, children }: JourneyShellProps) {
  return (
    <div className="journey-shell">
      <a
        className="skip-link no-print visually-hidden-until-focus font-link"
        href="#content"
        onClick={(event) => {
          // A new "#content" address would break the browser Back button, because the router does not know it.
          event.preventDefault();
          focusField("content");
        }}
      >
        Skip to content
      </a>
      <header className="journey-side">
        {/* It is also the browser tab icon. */}
        <img className="journey-logo" src="/icon.svg" alt="Atap" />
        <div className="journey-action">{action}</div>
        <div className="journey-steps no-print">{steps}</div>
      </header>
      <div className="journey-workspace">{children}</div>
    </div>
  );
}
