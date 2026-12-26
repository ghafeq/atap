"use client";

import type { RefObject } from "react";
import { RadioGroup } from "@kit/choice/radio-group.tsx";
import { DatePicker } from "@kit/date-picker/date-picker.tsx";
import { NumberInput } from "@kit/text-input/number-input.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { claimsLabels } from "@/data/labels.ts";
import { today } from "@/data/policy.ts";
import type { PreviousClaims } from "@/state/types.ts";
import type { AnswerFields } from "./answer-fields.ts";

const claimsOptions: { value: PreviousClaims; label: string }[] = [
  { value: "none", label: claimsLabels.none },
  { value: "some", label: claimsLabels.some },
];

export interface DetailsFieldsProps extends AnswerFields<"details"> {
  employeesRef?: RefObject<HTMLInputElement | null>;
}

export function DetailsFields({ draft, edit, resultOf, employeesRef }: DetailsFieldsProps) {
  return (
    <>
      {/* Not a NumberInput, because that writes a year as 2,023. */}
      <TextInput
        id="tradingSince"
        name="tradingSince"
        size="large"
        label="Year you started trading"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        characters={6}
        value={draft.tradingSince}
        onChange={(event) => edit({ tradingSince: event.target.value })}
        {...resultOf("tradingSince")}
      />
      <TextInput
        id="annualTurnover"
        name="annualTurnover"
        size="large"
        label="Annual turnover"
        hint="Your total sales in a year, before costs and tax."
        prefix="£"
        inputMode="decimal"
        autoComplete="off"
        characters={12}
        value={draft.annualTurnover}
        onChange={(event) => edit({ annualTurnover: event.target.value })}
        {...resultOf("annualTurnover")}
      />
      <NumberInput
        ref={employeesRef}
        id="employees"
        name="employees"
        size="large"
        label="Number of employees"
        hint="Count everyone who works for you, also part-time."
        min={1}
        // Without decimals, 2.5 becomes 3 and Alex never sees the error.
        decimals={2}
        locale="en-GB"
        decreaseLabel="Remove one employee"
        increaseLabel="Add one employee"
        value={draft.employees}
        onValueChange={(employees) => edit({ employees })}
        {...resultOf("employees")}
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
      <DatePicker
        id="coverStart"
        name="coverStart"
        size="large"
        label="Start of your cover"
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
