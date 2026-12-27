"use client";

import { Alert } from "@kit/alert/alert.tsx";
import { Stack } from "@layout/stack.tsx";
import { ActivityFields } from "@/patterns/activity-fields.tsx";
import { DetailsFields } from "@/patterns/details-fields.tsx";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useAtap } from "@/state/provider.tsx";
import { useAnswerForm } from "./use-answer-form.ts";
import { useQuestionPage } from "./use-question.ts";

/** Two groups of answers that read as one list: no heading between them, so nothing seems to start again. */
export function ActivityForm({ title }: { title: string }) {
  const { state } = useAtap();
  const activity = useAnswerForm("activity");
  const details = useAnswerForm("details");
  return (
    <QuestionPage
      {...useQuestionPage("/", [activity, details])}
      title={title}
      description="Three pages of questions, then your price. You do not need an account."
      notice={state.savedDataUnreadable && (
        <Alert status="warning" title="We could not read your saved answers">Please start again from here.</Alert>
      )}
    >
      <ActivityFields {...activity} />
      {/* Edit on Details leads to this id. */}
      <Stack id="details" gap="large">
        <DetailsFields {...details} />
      </Stack>
    </QuestionPage>
  );
}
