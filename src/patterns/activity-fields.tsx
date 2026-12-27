"use client";

import { Select, type SelectOptions } from "@kit/select/select.tsx";
import { activityGroups, isActivity } from "@/data/activities.ts";
import type { AnswerFields } from "./answer-fields.ts";

const options: SelectOptions = activityGroups.map(({ sector, activities }) => ({
  label: sector,
  options: activities.map((activity) => ({ value: activity, label: activity })),
}));

export function ActivityFields({ draft, edit, resultOf }: AnswerFields<"activity">) {
  return (
    <Select
      size="large"
      id="activity"
      name="activity"
      label="What does your business do?"
      //hint="For example, retail bakery"
      options={options}
      searchLabel="Search, e.g. bakery"
      emptyLabel="Nothing found. Try another word, or search for “other”."
      placeholder="e.g. Retail bakery"
      value={isActivity(draft.activity) ? draft.activity : null}
      onValueChange={(activity) => edit({ activity })}
      {...resultOf("activity")}
    />
  );
}
