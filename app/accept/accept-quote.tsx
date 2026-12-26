"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@kit/button/button.tsx";
import { Checkbox } from "@kit/choice/checkbox.tsx";
import { Container } from "@layout/container.tsx";
import { Row } from "@layout/row.tsx";
import { Stack } from "@layout/stack.tsx";
import { payments } from "@/data/policy.ts";
import { employeeCount, pounds } from "@/lib/format.ts";
import { CoverTable } from "@/patterns/cover-table.tsx";
import { focusField } from "@/patterns/focus-field.ts";
import { PageMain } from "@/patterns/page-main.tsx";
import { PaymentTable } from "@/patterns/payment-table.tsx";
import { useAtap } from "@/state/provider.tsx";

export function AcceptQuote({ title }: { title: string }) {
  const { state, isPaymentOpen, totalPrice, actions } = useAtap();
  const { quote } = state;
  const router = useRouter();
  const id = useId();

  /** Only what the box shows. It starts ticked when Alex accepted this exact quote before. */
  const [ticked, setTicked] = useState(isPaymentOpen);
  const [hasError, setHasError] = useState(false);

  // The route guard moves Alex. These two are there together.
  if (!quote || totalPrice === null) return null;

  const accept = () => {
    if (!ticked) {
      // On the page before the focus moves, so a screen reader reads the box together with its error.
      flushSync(() => setHasError(true));
      focusField("accept");
      return;
    }
    actions.accept();
    router.push("/payment");
  };

  return (
    <Container width="reading" align="center">
      <PageMain
        title={title}
        description="Read the price and the cover one more time. You pay on the next page."
        onBack={() => router.push("/quote")}
      >
        <Stack gap="section">
          <Stack as="section" aria-labelledby={`${id}-payments`} gap="small">
            <h2 id={`${id}-payments`} className="font-heading-medium">Your payments</h2>
            <PaymentTable quote={quote} total={totalPrice} />
          </Stack>

          <Stack as="section" aria-labelledby={`${id}-cover`} gap="small">
            <h2 id={`${id}-cover`} className="font-heading-medium">Your cover</h2>
            <CoverTable ratedAnswers={quote.ratedAnswers} />
          </Stack>

          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              accept();
            }}
          >
            <Stack gap="large">
              <Checkbox
                id="accept"
                name="accept"
                label={`I accept this quote: ${pounds(quote.monthlyPrice)} a month for ${employeeCount(quote.ratedAnswers.employees)}, ${payments.count} payments, ${pounds(totalPrice)} in total.`}
                hint="If you change an answer later, we ask you to accept again."
                checked={ticked}
                onChange={(event) => {
                  setTicked(event.target.checked);
                  if (event.target.checked) setHasError(false);
                }}
                {...(hasError && { status: "danger", statusLabel: "Tick the box to accept this quote" })}
              />
              <Row gap="medium">
                <Button type="submit" variant="primary" size="large" fullWidthOnPhone>Accept and go to payment</Button>
                <Button size="large" fullWidthOnPhone onClick={() => router.push("/quote")}>Edit my answers</Button>
              </Row>
            </Stack>
          </form>
        </Stack>
      </PageMain>
    </Container>
  );
}
