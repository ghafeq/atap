"use client";

import { RadioGroup } from "@kit/choice/radio-group.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { claimsLabels } from "@/data/labels.ts";
import type { PreviousClaims } from "@/state/types.ts";
import { AmountInput } from "./amount-input.tsx";
import type { AnswerFields } from "./answer-fields.ts";
import { EmployeesField } from "./employees-field.tsx";

const claimsOptions: { value: PreviousClaims; label: string }[] = [
  { value: "none", label: claimsLabels.none },
  { value: "some", label: claimsLabels.some },
];

export function DetailsFields({ draft, edit, resultOf }: AnswerFields<"details">) {
  return (
    <>
      {/* Not a NumberInput, because that writes a year as 2,023. */}
      <TextInput
        size="large"
        id="tradingSince"
        name="tradingSince"
        label="Year you started trading"
        placeholder="e.g. 2023"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        value={draft.tradingSince}
        onChange={(event) => edit({ tradingSince: event.target.value })}
        {...resultOf("tradingSince")}
      />
      <EmployeesField draft={draft} edit={edit} resultOf={resultOf} />
      <AmountInput
        size="large"
        id="annualTurnover"
        name="annualTurnover"
        label="Annual turnover"
        hint="Your total sales in a year, before costs and tax."
        value={draft.annualTurnover}
        onValueChange={(annualTurnover) => edit({ annualTurnover })}
        {...resultOf("annualTurnover")}
      />
      <RadioGroup
        id="previousClaims"
        name="previousClaims"
        label="Have you made an insurance claim for this business before?"
        direction="row"
        options={claimsOptions}
        value={draft.previousClaims}
        onChange={(previousClaims) => edit({ previousClaims })}
        {...resultOf("previousClaims")}
      />
    </>
  );
}
