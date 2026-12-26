"use client";

import type { RefObject } from "react";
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
import type { PriceChange } from "@/state/types.ts";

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
  if (!quote || totalPrice === null || !answers.details) return null;

  // An old price without a request counts as failed, so "Try again" is always there.
  const price = isPriceCurrent ? "current" : request?.kind === "quote" ? request.status : "failed";
  const change = isPriceCurrent ? priceChange : null;
  const quotedFor = quote.ratedAnswers.employees;
  const employees = answers.details.employees;

  const tag =
    price === "working" ? <StatusTag loading>Updating</StatusTag>
    : price !== "current" ? <StatusTag loading={false} status="warning">Out of date</StatusTag>
    : change && <StatusTag loading={false} status="info">Changed</StatusTag>;

  return (
    <Card
      ref={ref}
      as="section"
      role="group"
      tabIndex={-1}
      title="Your price"
      headingLevel={2}
      action={tag}
      footer={(price === "failed" || onEditEmployees) && (
        <>
          {price === "failed" && <Button variant="primary" onClick={onTryAgain}>Try again</Button>}
          {onEditEmployees && <Button leadingIcon="edit" onClick={onEditEmployees}>Edit employees</Button>}
        </>
      )}
    >
      <Stack gap="small">
        {price === "current" ? (
          <>
            <Row gap="medium" align="baseline">
              <p><span className="font-value-large">{pounds(quote.monthlyPrice)}</span> a month</p>
              {change && previousQuote && (
                <p>Before: <s className="font-numeric font-previous">{pounds(previousQuote.monthlyPrice)}</s> a month</p>
              )}
            </Row>
            <p>This price is for {employeeCount(quotedFor)}.</p>
            <p>
              {payments.count} payments, {pounds(totalPrice)} in total. The first payment is due when you buy.
              {payments.extraFees === 0 && " There are no extra fees."}
            </p>
          </>
        ) : (
          <>
            <p><s className="font-value-large font-previous">{pounds(quote.monthlyPrice)}</s> a month</p>
            <p>
              {employees === quotedFor
                ? "You changed your answers, so this price no longer applies."
                : `This price was for ${employeeCount(quotedFor)}. You now have ${employeeCount(employees)}.`}
            </p>
          </>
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
          ) : change && (
            <Alert status="info" title="Your price changed">{changeSentence(change)}</Alert>
          )}
        </AlertSlot>
      </Stack>
    </Card>
  );
}
