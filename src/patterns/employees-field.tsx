import type { Ref } from "react";
import { NumberInput } from "@kit/text-input/number-input.tsx";
import type { AnswerFields } from "./answer-fields.ts";

export interface EmployeesFieldProps extends AnswerFields<"details"> {
  ref?: Ref<HTMLInputElement>;
}

/** One of the details. It stands alone when Alex only corrects the number. */
export function EmployeesField({ ref, draft, edit, resultOf }: EmployeesFieldProps) {
  return (
    <NumberInput
      size="large"
      ref={ref}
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
  );
}
