"use client";

import { Alert } from "@kit/alert/alert.tsx";
import { ActivityFields } from "@/patterns/activity-fields.tsx";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useAtap } from "@/state/provider.tsx";
import { useQuestion } from "./use-question.ts";

export function ActivityForm({ title }: { title: string }) {
  const { state } = useAtap();
  const { fields, pageProps } = useQuestion("activity");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="Search the list and choose the closest match."
      notice={state.savedDataUnreadable && (
        <Alert status="warning" title="We could not read your saved answers">Please start again from here.</Alert>
      )}
    >
      <ActivityFields {...fields} />
    </QuestionPage>
  );
}
