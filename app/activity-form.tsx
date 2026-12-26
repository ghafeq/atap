"use client";

import { Alert } from "@kit/alert/alert.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useAtap } from "@/state/provider.tsx";
import { useQuestion } from "./use-question.ts";

export function ActivityForm({ title }: { title: string }) {
  const { state } = useAtap();
  const { draft, edit, resultOf, pageProps } = useQuestion("activity");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="Describe it in a few words."
      notice={state.savedDataUnreadable && (
        <Alert status="warning" title="We could not read your saved answers">Please start again from here.</Alert>
      )}
    >
      <TextInput
        id="activity"
        name="activity"
        size="large"
        label="Business activity"
        hint="For example, retail bakery"
        value={draft.activity}
        onChange={(event) => edit({ activity: event.target.value })}
        {...resultOf("activity")}
      />
    </QuestionPage>
  );
}
