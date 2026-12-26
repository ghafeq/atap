"use client";

import type { ReactNode } from "react";
import { ProgressSteps } from "@kit/progress-steps/progress-steps.tsx";
import { Container } from "@layout/container.tsx";
import { Stack } from "@layout/stack.tsx";
import type { PageId } from "@/state/types.ts";
import { PageMain } from "./page-main.tsx";

const steps: readonly { page: PageId; name: string }[] = [
  { page: "activity", name: "Activity" },
  { page: "business", name: "Business" },
  { page: "cover", name: "Cover" },
  { page: "details", name: "Details" },
];

export interface QuestionFrameProps {
  /** The step that Alex is at. "finished": all steps are done. */
  step: PageId | "finished";
  /** It is the `h1`. */
  title: string;
  description: string;
  /** Leave it out on the first page. */
  onBack?: () => void;
  /** A step that Alex has passed. */
  onSelectStep: (page: PageId) => void;
  /** What stands below the description. */
  children: ReactNode;
}

/** The steps above PageMain. The question pages and Check answers share it. */
export function QuestionFrame({ step, title, description, onBack, onSelectStep, children }: QuestionFrameProps) {
  return (
    <Container width="reading" align="center">
      <Stack gap="xlarge">
        <ProgressSteps
          aria-label="Get a quote"
          steps={steps}
          current={step === "finished" ? steps.length : steps.findIndex(({ page }) => page === step)}
          finishedLabel="All questions are answered"
          onSelect={(index) => {
            const selected = steps[index];
            if (selected) onSelectStep(selected.page);
          }}
        />
        <PageMain title={title} description={description} onBack={onBack}>{children}</PageMain>
      </Stack>
    </Container>
  );
}
