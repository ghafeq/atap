"use client";

import { type ReactNode, useId } from "react";
import { Stack } from "@layout/stack.tsx";
import { ErrorSummary, type SummaryError } from "./error-summary.tsx";
import { JourneyPage } from "./journey-page.tsx";

export interface QuestionPageProps {
  /** The question. It is the `h1`. */
  title: string;
  description: string;
  errors: readonly SummaryError[];
  /** Leave it out on the first page. */
  onBack?: () => void;
  onContinue: () => void;
  /** An Alert about the whole page. It stands above the form. */
  notice?: ReactNode;
  /** The fields. */
  children: ReactNode;
}

/** One question, or one small group of questions. Guide: docs/design-language/layout/page-layouts.md#question */
export function QuestionPage({ errors, onContinue, notice, children, ...page }: QuestionPageProps) {
  const form = useId();
  return (
    <JourneyPage {...page} action={{ label: "Continue", form }}>
      <ErrorSummary errors={errors} />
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
