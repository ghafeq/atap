"use client";

import { type ReactNode, useId } from "react";
import { Stack } from "@layout/stack.tsx";
import { ErrorSummary } from "./error-summary.tsx";
import { JourneyPage } from "./journey-page.tsx";

export interface QuestionPageProps {
  /** The question. It is the `h1`. */
  title: string;
  description: string;
  /** How many answers are wrong. */
  errorCount: number;
  /** Leave it out on the first page. */
  onBack?: () => void;
  onContinue: () => void;
  /** An Alert about the whole page. It stands above the form. */
  notice?: ReactNode;
  /** The fields. */
  children: ReactNode;
}

/** One question, or one small group of questions. Guide: docs/design-language/layout/page-layouts.md#question */
export function QuestionPage({ errorCount, onContinue, notice, children, ...page }: QuestionPageProps) {
  const form = useId();
  return (
    <JourneyPage {...page} action={{ label: "Continue", form }}>
      <ErrorSummary count={errorCount} />
      {notice}
      <form
        id={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onContinue();
        }}
      >
        <Stack gap="large">{children}</Stack>
      </form>
    </JourneyPage>
  );
}
