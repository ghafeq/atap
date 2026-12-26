"use client";

import { CheckboxGroup } from "@kit/choice/checkbox-group.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { coverLabels } from "@/data/labels.ts";
import { coverFacts } from "@/data/policy.ts";
import { pounds } from "@/lib/format.ts";
import { QuestionPage } from "@/patterns/question-page.tsx";
import type { CoverId } from "@/state/types.ts";
import { useQuestion } from "../use-question.ts";

const coverOptions: { value: CoverId; label: string; hint: string }[] = [
  {
    value: "public-liability",
    label: coverLabels["public-liability"],
    hint: `Pays if a customer or a member of the public is hurt, or their property is damaged, because of your business. Up to ${pounds(coverFacts.publicLiabilityLimit)}.`,
  },
  {
    value: "business-equipment",
    label: coverLabels["business-equipment"],
    hint: `Pays to repair or replace the equipment you use for work. You pay the first ${pounds(coverFacts.equipmentExcess)} of each claim.`,
  },
];

export function CoverForm({ title }: { title: string }) {
  const { draft, edit, resultOf, pageProps } = useQuestion("cover");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="Choose what you need. You see the price before you buy."
    >
      <CheckboxGroup
        id="covers"
        name="covers"
        label="Types of cover"
        hint="Choose at least one."
        options={coverOptions}
        value={draft.covers}
        // The amount goes along unchanged, so its old error is cleared too and does not come back later.
        onChange={(covers) => edit({ covers, equipmentCover: draft.equipmentCover })}
        {...resultOf("covers")}
      />
      {draft.covers.includes("business-equipment") && (
        <TextInput
          id="equipmentCover"
          name="equipmentCover"
          size="large"
          label="Value of your equipment"
          hint="What it costs to replace all of it."
          prefix="£"
          inputMode="decimal"
          autoComplete="off"
          characters={12}
          value={draft.equipmentCover}
          onChange={(event) => edit({ equipmentCover: event.target.value })}
          {...resultOf("equipmentCover")}
        />
      )}
    </QuestionPage>
  );
}
