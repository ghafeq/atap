"use client";

import { type ReactNode, type RefObject, useState } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { StatusTag } from "@kit/status-tag/status-tag.tsx";
import { Row } from "@layout/row.tsx";
import { Stack } from "@layout/stack.tsx";
import { payments } from "@/data/policy.ts";
import { correctedEmployees, sampleAnswers } from "@/data/sample.ts";
import { employeeCount, pounds } from "@/lib/format.ts";
import { useAtap } from "@/state/provider.tsx";
import { totalPrice as yearlyPrice } from "@/state/rules.ts";
import type { PriceChange, Quote } from "@/state/types.ts";
import { PriceWash } from "./price-wash.tsx";
import { RollingValue } from "./rolling-value.tsx";
import "./price-card.css";

/** Demo prices differ only by the number of employees, so that is always the reason. */
function changeSentence({ amount, direction, employeesBefore, employeesNow }: PriceChange): string {
  return `Your price went ${direction} by ${pounds(amount)} a month because you have ${employeeCount(employeesNow)}, not ${employeesBefore.toLocaleString("en-GB")}. Your cover is the same.`;
}

export interface PriceCardProps {
  /** The page moves the focus here when the price changes. */
  ref: RefObject<HTMLDivElement | null>;
  /** Leave it out while nothing can be edited. */
  onEditEmployees?: () => void;
  onTryAgain: () => void;
}

/** The price of the quote, and whether it still belongs to the answers. */
export function PriceCard({ ref, onEditEmployees, onTryAgain }: PriceCardProps) {
  const { state, isPriceCurrent, totalPrice, priceChange } = useAtap();
  const { answers, quote, previousQuote, request } = state;
  // Only a price that arrives while people look at this page moves. After a reload, everything stands still.
  const [seen, setSeen] = useState<{ quote: Quote | null; from: Quote | null }>({ quote, from: null });
  if (quote?.id !== seen.quote?.id) setSeen({ quote, from: seen.quote });
  const from = quote?.id === seen.quote?.id ? seen.from : seen.quote;

  if (!quote || totalPrice === null || !answers.details) return null;

  // An old price without a request counts as failed, so "Try again" is always there.
  const price = isPriceCurrent ? "current" : request?.kind === "quote" ? request.status : "failed";
  const change = isPriceCurrent ? priceChange : null;
  const quotedFor = quote.ratedAnswers.employees;
  const employees = answers.details.employees;

  const tag =
    price === "working" ? <StatusTag size="large" loading>Updating</StatusTag>
    : price !== "current" && <StatusTag size="large" loading={false} status="warning">Out of date</StatusTag>;

  return (
    <Card
      ref={ref}
      as="section"
      compact
      // Colour means: this is our offer. A price that does not count any more loses it.
      variant={price === "current" || price === "working" ? "brand" : "default"}
      role="group"
      tabIndex={-1}
      title="Your price"
      headingLevel={2}
      action={onEditEmployees && <Button variant="ghost" leadingIcon="edit" onClick={onEditEmployees}>Edit employees</Button>}
      footer={price === "failed" && <Button size="large" variant="primary" onClick={onTryAgain}>Try again</Button>}
    >
      {(price === "current" || price === "working") && <PriceWash key={price === "current" ? quote.id : "working"} isNew={price === "current" && from !== null} />}
      <Stack gap="medium">
        <Stack gap="xsmall">
          <Row gap="small" align={change ? "baseline" : "center"}>
            <p>
              {price === "current"
                ? <span className="font-value-large"><RollingValue key={quote.id} value={quote.monthlyPrice} from={from?.monthlyPrice ?? null} format={pounds} /></span>
                : <s className="font-value-large font-previous">{pounds(quote.monthlyPrice)}</s>}
              {" "}<span className="text-secondary">a month</span>
            </p>
            {tag}
            {change && previousQuote && (
              <p className="text-secondary">Before: <s className="font-numeric font-previous">{pounds(previousQuote.monthlyPrice)}</s></p>
            )}
          </Row>
          {/* Always on the page, so a screen reader hears the reason when it arrives. It stays, because people need it to decide. */}
          <Stack role="status">{change && <p>{changeSentence(change)}</p>}</Stack>
          {price !== "current" && (
            <p className="text-secondary">
              {employees === quotedFor
                ? "You changed your answers, so this price no longer applies."
                : `This price was for ${employeeCount(quotedFor)}. You now have ${employeeCount(employees)}.`}
            </p>
          )}
        </Stack>
        {price === "current" && (
          <Stack gap="small">
            <div className="price-facts-room">
              <dl className="price-facts">
                <Fact name="Employees">
                  <RollingValue key={quote.id} value={quotedFor} from={from?.ratedAnswers.employees ?? null} format={(count) => count.toLocaleString("en-GB")} />
                </Fact>
                <Fact name="Due when you buy">
                  <RollingValue key={quote.id} value={quote.monthlyPrice} from={from?.monthlyPrice ?? null} format={pounds} />
                </Fact>
                <Fact name="Total for the year">
                  <RollingValue key={quote.id} value={totalPrice} from={from && yearlyPrice(from.monthlyPrice)} format={pounds} />
                </Fact>
              </dl>
            </div>
            {/* The document beside the panel says the same, so this line is only there without it. */}
            <p className="journey-narrow font-body-small text-secondary">
              {payments.count} monthly payments.{payments.extraFees === 0 && " No extra fees."}
            </p>
          </Stack>
        )}
        <AlertSlot>
          {price === "failed" ? (
            <Alert status="danger" title="We could not update your price">
              Your changes are saved. Please try again. You can buy when you have a new price.
            </Alert>
          ) : price === "no-demo-price" ? (
            <Alert status="warning" title="We have no demo price for these answers">
              Your changes are saved. This demo has prices only for the Willow Bakery example, with {sampleAnswers.details.employees} or {correctedEmployees} employees. Edit your answers to go on.
            </Alert>
          ) : null}
        </AlertSlot>
      </Stack>
    </Card>
  );
}

/** One number with its name above it. */
function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-body-small text-secondary">{name}</dt>
      <dd className="font-value">{children}</dd>
    </div>
  );
}
