"use client";

import type { ReactNode } from "react";
import { Button } from "@kit/button/button.tsx";
import { ProgressSteps } from "@kit/progress-steps/progress-steps.tsx";
import { Container } from "@layout/container.tsx";
import { Stack } from "@layout/stack.tsx";
import type { PageId } from "@/state/types.ts";
import { ErrorSummary, type SummaryError } from "./error-summary.tsx";
import "./question-page.css";

const steps: readonly { page: PageId; name: string }[] = [
  { page: "activity", name: "Activity" },
  { page: "business", name: "Business" },
  { page: "cover", name: "Cover" },
  { page: "details", name: "Details" },
];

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
export function QuestionPage({
  page, title, description, errors, onBack, onSelectStep, onContinue, notice, children,
}: QuestionPageProps) {
  return (
    <Container width="reading" align="center" className="question-page">
      <Stack gap="xlarge">
        <ProgressSteps
          aria-label="Get a quote"
          steps={steps}
          current={steps.findIndex((step) => step.page === page)}
          onSelect={(index) => {
            const step = steps[index];
            if (step) onSelectStep(step.page);
          }}
        />
        <Stack as="main" id="content" tabIndex={-1} gap="large">
          {onBack && <Button className="question-page-back" variant="ghost" leadingIcon="back" onClick={onBack}>Back</Button>}
          <Stack gap="small">
            <h1 className="font-heading-large" tabIndex={-1}>{title}</h1>
            <p>{description}</p>
          </Stack>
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
        </Stack>
      </Stack>
    </Container>
  );
}
