"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { type CardDraft, type CardError, emptyCard, validateCard } from "@/lib/card.ts";
import { focusField } from "@/patterns/focus-field.ts";

export interface CardFormState {
  card: CardDraft;
  errors: readonly CardError[];
  edit(change: Partial<CardDraft>): void;
  /** True when the card can pay. Otherwise the errors show, and the first wrong field gets the focus. */
  check(): boolean;
}

/** Card details stay here. They never go to the state, the storage or the service. */
export function useCard(): CardFormState {
  const [card, setCard] = useState(emptyCard);
  const [errors, setErrors] = useState<readonly CardError[]>([]);

  return {
    card,
    errors,
    edit(change) {
      setCard((typed) => ({ ...typed, ...change }));
      setErrors((shown) => shown.filter(({ field }) => !(field in change)));
    },
    check() {
      const found = validateCard(card);
      // On the page before the focus moves, so a screen reader reads the field together with its error.
      flushSync(() => setErrors(found));
      const first = found[0];
      if (!first) return true;
      focusField(first.field);
      // The error summary still opens above the field. In the middle, the field stays in sight when that moves it down.
      document.getElementById(first.field)?.scrollIntoView({ block: "center" });
      return false;
    },
  };
}
