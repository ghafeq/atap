"use client";

import type { ReactNode } from "react";
import { Button } from "@kit/button/button.tsx";
import { Stack } from "@layout/stack.tsx";
import type { PageId } from "@/state/types.ts";
import { ErrorSummary, type SummaryError } from "./error-summary.tsx";
import { QuestionFrame } from "./question-frame.tsx";

export interface QuestionPageProps {
  page: PageId;
  /** The question. It is the `h1`. */
  title: string;
  description: string;
  errors: readonly SummaryError[];
  /** Leave it out on the first page. */
  onBack?: () => void;
  /** A step that Alex has passed. */
  onSelectStep: (page: PageId) => void;
  onContinue: () => void;
  /** An Alert about the whole page. It stands above the form. */
  notice?: ReactNode;
  /** The fields. */
  children: ReactNode;
}

/** One question, or one small group of questions. Guide: docs/design-language/layout/page-layouts.md#question */
export function QuestionPage({ page, errors, onContinue, notice, children, ...frame }: QuestionPageProps) {
  return (
    <QuestionFrame {...frame} step={page}>
      <ErrorSummary errors={errors} />
      {notice}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onContinue();
        }}
      >
        <Stack gap="large">
          {children}
          <Button type="submit" variant="primary" size="large" fullWidthOnPhone>Continue</Button>
        </Stack>
      </form>
    </QuestionFrame>
  );
}
