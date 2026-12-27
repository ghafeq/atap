"use client";

import { CheckboxGroup } from "@kit/choice/checkbox-group.tsx";
import type { ChoiceOption } from "@kit/choice/choice.types.ts";
import { Stack } from "@layout/stack.tsx";
import { DatePicker } from "@kit/date-picker/date-picker.tsx";
import { coverLabels } from "@/data/labels.ts";
import { coverFacts, today } from "@/data/policy.ts";
import { formatDate, pounds } from "@/lib/format.ts";
import type { CoverId } from "@/state/types.ts";
import { AmountInput } from "./amount-input.tsx";
import type { AnswerFields } from "./answer-fields.ts";

const coverOptions: ChoiceOption<CoverId>[] = [
  {
    value: "public-liability",
    label: coverLabels["public-liability"],
    hint: "Pays if a customer or a member of the public is hurt, or their property is damaged, because of your business.",
    detail: `Up to ${pounds(coverFacts.publicLiabilityLimit)}`,
    picture: "/covers/public-liability.webp",
  },
  {
    value: "business-equipment",
    label: coverLabels["business-equipment"],
    hint: "Pays to repair or replace the equipment you use for work, such as machines, tools and tills.",
    detail: `You pay the first ${pounds(coverFacts.equipmentExcess)} of each claim`,
    picture: "/covers/business-equipment.webp",
  },
];

export function CoverFields({ draft, edit, resultOf }: AnswerFields<"cover">) {
  return (
    <>
      <Stack gap="small">
        <CheckboxGroup
          id="covers"
          name="covers"
          label="Types of cover"
          // hint="Choose at least one."
          variant="card"
          options={coverOptions}
          value={draft.covers}
          // The amount goes along unchanged, so its old error is cleared too and does not come back later.
          onChange={(covers) => edit({ covers, equipmentCover: draft.equipmentCover })}
          {...resultOf("covers")}
        />
        {/* Before people choose, not only on the quote. */}
        <p className="text-secondary">Not covered: <span className="fw-medium">{coverFacts.exclusion}</span></p>
      </Stack>
      {draft.covers.includes("business-equipment") && (
        <AmountInput
          size="large"
          id="equipmentCover"
          name="equipmentCover"
          label="Value of your equipment"
          hint="What it would cost to replace all of it. We pay up to this amount."
          value={draft.equipmentCover}
          onValueChange={(equipmentCover) => edit({ equipmentCover })}
          {...resultOf("equipmentCover")}
        />
      )}
      <DatePicker
        size="large"
        id="coverStart"
        name="coverStart"
        label="Start of your cover"
        placeholder={`e.g. ${formatDate(today)}`}
        min={today}
        today={today}
        locale="en-GB"
        value={draft.coverStart}
        onValueChange={(coverStart) => edit({ coverStart })}
        {...resultOf("coverStart")}
      />
    </>
  );
}
