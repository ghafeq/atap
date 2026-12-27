"use client";

import type { RefObject } from "react";
import { RadioGroup } from "@kit/choice/radio-group.tsx";
import { NumberInput } from "@kit/text-input/number-input.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { claimsLabels } from "@/data/labels.ts";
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
        value={draft.tradingSince}
        onChange={(event) => edit({ tradingSince: event.target.value })}
        {...resultOf("tradingSince")}
      />
      <NumberInput
        size="large"
        ref={employeesRef}
        id="employees"
        name="employees"
        label="Number of employees"
        hint="Count everyone who works for you, including part-time staff."
        min={1}
        buttons="end"
        // Without decimals, 2.5 becomes 3 and Alex never sees the error.
        decimals={2}
        locale="en-GB"
        decreaseLabel="Remove one employee"
        increaseLabel="Add one employee"
        decreaseTip="Remove"
        increaseTip="Add"
        value={draft.employees}
        onValueChange={(employees) => edit({ employees })}
        {...resultOf("employees")}
      />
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
