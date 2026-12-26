"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { flushSync } from "react-dom";
import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { MaskedInput } from "@kit/text-input/masked-input.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { Container } from "@layout/container.tsx";
import { Stack } from "@layout/stack.tsx";
import { payments, testCard } from "@/data/policy.ts";
import { type CardDraft, type CardError, emptyCard, testCardDraft, validateCard } from "@/lib/card.ts";
import { employeeCount, pounds } from "@/lib/format.ts";
import { ErrorSummary } from "@/patterns/error-summary.tsx";
import { focusField } from "@/patterns/focus-field.ts";
import { PageMain } from "@/patterns/page-main.tsx";
import { useAtap } from "@/state/provider.tsx";

export function PaymentForm({ title }: { title: string }) {
  const { state, isPaymentWorking, totalPrice, actions } = useAtap();
  const { answers, quote, request } = state;
  const router = useRouter();

  /** Card details stay here. They never go to the state, the storage or the service. */
  const [card, setCard] = useState(emptyCard);
  const [errors, setErrors] = useState<readonly CardError[]>([]);

  // The route guard moves Alex. These two are there together.
  if (!quote || totalPrice === null) return null;

  const hasFailed = request?.kind === "payment" && request.status === "failed";
  const price = pounds(quote.monthlyPrice);

  const edit = (change: Partial<CardDraft>) => {
    setCard((typed) => ({ ...typed, ...change }));
    setErrors((shown) => shown.filter(({ field }) => !(field in change)));
  };

  const pay = () => {
    if (isPaymentWorking) return;
    const found = validateCard(card);
    // On the page before the focus moves, so a screen reader reads the field together with its error.
    flushSync(() => setErrors(found));
    const first = found[0];
    if (!first) {
      actions.pay();
      return;
    }
    focusField(first.field);
    // The error summary still opens above the field. In the middle, the field stays in sight when that moves it down.
    document.getElementById(first.field)?.scrollIntoView({ block: "center" });
  };

  /** What all four fields share. They have no `name`, so a form can never put them in the address. */
  const fieldProps = (field: keyof CardDraft) => {
    const error = errors.find((shown) => shown.field === field);
    return {
      id: field,
      size: "large",
      autoComplete: "off",
      readOnly: isPaymentWorking,
      value: card[field],
      status: error && "danger",
      statusLabel: error?.message,
    } as const;
  };

  return (
    <Container width="reading" align="center">
      <PageMain
        title={title}
        description="Pay the first month to start your policy."
        onBack={() => router.push("/accept")}
      >
        <Card as="section" title="Due today" headingLevel={2}>
          <Stack gap="small">
            <p className="font-value-large">{price}</p>
            <p>
              For {employeeCount(quote.ratedAnswers.employees)}. Then {payments.count - 1} monthly payments of {price}. {pounds(totalPrice)} in total.
            </p>
          </Stack>
        </Card>

        <Alert
          status="info"
          title="Demo payment"
          action={
            <Button
              size="small"
              disabled={isPaymentWorking}
              onClick={() => edit(testCardDraft(answers.business?.contactName ?? ""))}
            >
              Fill in the test card
            </Button>
          }
        >
          <p>No real money is taken. Use only the test card below.</p>
          <p>Card {testCard.number}, expiry {testCard.expiry}, security code {testCard.securityCode}</p>
        </Alert>

        <form
          noValidate
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            pay();
          }}
        >
          <Stack gap="large">
            <ErrorSummary errors={errors} title={`Check ${errors.length} card details`} />
            <MaskedInput
              {...fieldProps("cardNumber")}
              label="Card number"
              mask="0000 0000 0000 0000"
              inputMode="numeric"
              monospaced
              onValueChange={(cardNumber) => edit({ cardNumber })}
            />
            <MaskedInput
              {...fieldProps("expiry")}
              label="Expiry date"
              hint={`Month and year, such as ${testCard.expiry}`}
              mask="00/00"
              placeholder="MM/YY"
              inputMode="numeric"
              characters={7}
              onValueChange={(expiry) => edit({ expiry })}
            />
            <MaskedInput
              {...fieldProps("securityCode")}
              label="Security code"
              hint="The 3 digits on the back of a card"
              mask="000"
              inputMode="numeric"
              characters={5}
              onValueChange={(securityCode) => edit({ securityCode })}
            />
            <TextInput
              {...fieldProps("cardName")}
              label="Name on card"
              onChange={(event) => edit({ cardName: event.target.value })}
            />
            <Stack gap="medium">
              <AlertSlot>
                {hasFailed && (
                  <Alert status="danger" title="Your payment did not go through">
                    No money was taken. Your quote is still accepted. Please try again.
                  </Alert>
                )}
              </AlertSlot>
              {/* One button for every state, so it keeps the focus. */}
              <Button
                type="submit"
                variant="primary"
                size="large"
                fullWidthOnPhone
                loading={isPaymentWorking}
                loadingLabel="Processing your payment"
              >
                {hasFailed ? "Try again" : `Pay ${price}`}
              </Button>
            </Stack>
          </Stack>
        </form>
      </PageMain>
    </Container>
  );
}
