"use client";

import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";

export interface ErrorSummaryProps {
  /** How many fields are wrong. */
  count: number;
  /** What they are, in the plural. Default: "answers". */
  noun?: string;
}

/**
 * Says how many fields of a form are wrong, from 2 on. One line without a list: each field says what to do,
 * and the first one has the focus. Rules: docs/design-language/layout/page-layouts.md
 */
export function ErrorSummary({ count, noun = "answers" }: ErrorSummaryProps) {
  return <AlertSlot>{count > 1 && <Alert status="danger" title={`Check the ${count} ${noun} marked below`} />}</AlertSlot>;
}
