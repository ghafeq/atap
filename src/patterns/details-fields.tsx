"use client";

import type { RefObject } from "react";
import { RadioGroup } from "@kit/choice/radio-group.tsx";
import { DatePicker } from "@kit/date-picker/date-picker.tsx";
import { NumberInput } from "@kit/text-input/number-input.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { claimsLabels } from "@/data/labels.ts";
import { today } from "@/data/policy.ts";
import { formatDate } from "@/lib/format.ts";
import type { PreviousClaims } from "@/state/types.ts";
import { AmountInput } from "./amount-input.tsx";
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
        size="large"
        id="tradingSince"
        name="tradingSince"
        label="Year you started trading"
        placeholder="e.g. 2023"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        characters={10}
        value={draft.tradingSince}
        onChange={(event) => edit({ tradingSince: event.target.value })}
        {...resultOf("tradingSince")}
      />
      <AmountInput
        size="large"
        id="annualTurnover"
        name="annualTurnover"
        label="Annual turnover"
        hint="Your total sales in a year, before costs and tax."
        characters={12}
        value={draft.annualTurnover}
        onValueChange={(annualTurnover) => edit({ annualTurnover })}
        {...resultOf("annualTurnover")}
      />
      <NumberInput
        size="large"
        ref={employeesRef}
        id="employees"
        name="employees"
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
