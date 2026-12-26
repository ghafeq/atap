"use client";

import { Alert } from "@kit/alert/alert.tsx";
import { Select, type SelectOptions } from "@kit/select/select.tsx";
import { activityGroups, isActivity } from "@/data/activities.ts";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useAtap } from "@/state/provider.tsx";
import { useQuestion } from "./use-question.ts";

const options: SelectOptions = activityGroups.map(({ sector, activities }) => ({
  label: sector,
  options: activities.map((activity) => ({ value: activity, label: activity })),
}));

export function ActivityForm({ title }: { title: string }) {
  const { state } = useAtap();
  const { draft, edit, resultOf, pageProps } = useQuestion("activity");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="Search the list and choose the closest match."
      notice={state.savedDataUnreadable && (
        <Alert status="warning" title="We could not read your saved answers">Please start again from here.</Alert>
      )}
    >
      <Select
        id="activity"
        name="activity"
        size="large"
        label="Business activity"
        hint="For example, retail bakery"
        options={options}
        searchLabel="Search business activities"
        emptyLabel="Nothing found. Try another word, or search for “other”."
        placeholder="Choose an activity"
        value={isActivity(draft.activity) ? draft.activity : null}
        onValueChange={(activity) => edit({ activity })}
        {...resultOf("activity")}
      />
    </QuestionPage>
  );
}
