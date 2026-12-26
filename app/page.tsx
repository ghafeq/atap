"use client";

import { useState } from "react";
import { Button } from "@kit/button/button.tsx";
import { NumberInput } from "@kit/text-input/number-input.tsx";
import { Container } from "@layout/container.tsx";
import { Stack } from "@layout/stack.tsx";

/** Temporary. It only proves that the kit works, and the Activity page replaces it. */
export default function Page() {
  const [employees, setEmployees] = useState<number | null>(2);
  return (
    <Container as="main" width="reading" align="center">
      <Stack>
        <h1 className="font-heading-large">Atap</h1>
        <NumberInput label="Employees" decimals={2} locale="en-GB" value={employees} onValueChange={setEmployees} />
        <Button variant="primary" leadingIcon="edit">Edit</Button>
        <p>Current value: {employees === null ? "null" : employees}</p>
      </Stack>
    </Container>
  );
}
