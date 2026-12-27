"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { Card } from "@kit/card/card.tsx";
import "@kit/shared/visually-hidden.css";
import { Tabs } from "@kit/tabs/tabs.tsx";
import { Stack } from "@layout/stack.tsx";
import { payments } from "@/data/policy.ts";
import { cardFormOf } from "@/lib/card.ts";
import { employeeCount, pounds } from "@/lib/format.ts";
import { JourneyPage } from "@/patterns/journey-page.tsx";
import { QuotePaper } from "@/patterns/quote-paper.tsx";
import { useScrollToNotice } from "@/patterns/use-scroll-to-notice.ts";
import { useAtap } from "@/state/provider.tsx";
import { CardFields } from "./card-fields.tsx";
import { OtherMethod, type OtherMethodId, otherMethods } from "./other-method.tsx";
import { paymentLogos } from "./payment-logos.ts";
import { useCard } from "./use-card.ts";

/** Only the card has something to fill in. The others open their own window in a real shop. */
type Method = "card" | OtherMethodId;

export function PaymentForm({ title }: { title: string }) {
  const { state, isPaymentWorking, totalPrice, actions } = useAtap();
  const { answers, quote, request } = state;
  const router = useRouter();

  const card = useCard();
  const [method, setMethod] = useState<Method>("card");
  const form = useId();
  const hasFailed = request?.kind === "payment" && request.status === "failed";
  const notice = useScrollToNotice(hasFailed);

  // The route guard moves Alex. These three are there together.
  if (!quote || totalPrice === null || !answers.business) return null;

  const price = pounds(quote.monthlyPrice);

  // The way to pay as far as it is known: the brand of the card, or the other method.
  const paysWith = method === "card" ? cardFormOf(card.card.cardNumber).brand : method;

  const pay = () => {
    if (isPaymentWorking) return;
    if (method !== "card" || card.check()) actions.pay();
  };

  return (
    <JourneyPage
      title={title}
      description={`You accepted ${price} a month for ${employeeCount(quote.ratedAnswers.employees)}. Your policy starts after this payment.`}
      onBack={() => router.push("/quote")}
      action={{
        label: hasFailed ? "Try again" : (
          // The logo says the rest. With the words too, the button gets three lines on a small phone.
          <>Pay {price}{method !== "card" && <span className="visually-hidden"> with {otherMethods[method]}</span>}</>
        ),
        logo: paysWith && paymentLogos[paysWith],
        form,
        loading: isPaymentWorking,
        loadingLabel: "Processing your payment",
      }}
      paperKind="quote"
      paper={<QuotePaper businessName={answers.business.businessName} quote={quote} total={totalPrice} isCurrent dueToday />}
    >
      <Card as="section" compact className="journey-narrow" title="Due today" headingLevel={2}>
        <Stack gap="xsmall">
          <p className="font-value-large">{price}</p>
          <p className="text-secondary">
            For {employeeCount(quote.ratedAnswers.employees)}. Then {payments.count - 1} monthly payments of {price}. {pounds(totalPrice)} in total.
          </p>
        </Stack>
      </Card>

      <form
        id={form}
        noValidate
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault();
          pay();
        }}
      >
        <Stack gap="large">
          <Tabs
            label="Pay with"
            value={method}
            onValueChange={setMethod}
            tabs={[
              { value: "card", label: "Card", logo: paymentLogos.card, disabled: isPaymentWorking && method !== "card", content: <CardFields {...card} readOnly={isPaymentWorking} /> },
              ...(["paypal", "apple-pay"] as const).map((other) => ({
                value: other,
                label: otherMethods[other],
                logo: paymentLogos[other],
                disabled: isPaymentWorking && method !== other,
                content: <OtherMethod method={other} price={price} />,
              })),
            ]}
          />
          <div ref={notice}>
            <AlertSlot>
              {hasFailed && (
                <Alert status="danger" title="Your payment did not go through">
                  No money was taken. Your quote is still accepted. Please try again.
                </Alert>
              )}
            </AlertSlot>
          </div>
        </Stack>
      </form>
    </JourneyPage>
  );
}
