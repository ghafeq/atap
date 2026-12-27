"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { createService } from "../service/service.ts";
import { initialState } from "./reducer.ts";
import { canOpen, isPaymentOpen, isPaymentWorking, isPriceCurrent, nextStep, priceChange, totalPrice } from "./rules.ts";
import { type AtapActions, createSession } from "./session.ts";
import { safeStore } from "./storage.ts";
import type { AtapState, PageDrafts, PageId, Path, PriceChange } from "./types.ts";
import { draftOf } from "./validation.ts";

interface Atap {
  state: AtapState;
  isPriceCurrent: boolean;
  isPaymentOpen: boolean;
  /** Turn Save off while this is true. */
  isPaymentWorking: boolean;
  /** The monthly price times 12, or `null` without a quote. */
  totalPrice: number | null;
  priceChange: PriceChange | null;
  nextStep: Path;
  canOpen(path: Path): boolean;
  /** What the form of a page shows. */
  draftOf<P extends PageId>(page: P): PageDrafts[P];
  actions: AtapActions;
}

const AtapContext = createContext<Atap | null>(null);

// Safe on the server: nothing touches `window` until an effect or a press.
const store = safeStore(() => window.localStorage);
const service = createService({ store, delay: 1200 });

export function AtapProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [{ start, takeOver, actions }] = useState(() => createSession({ store, service, onChange: setState }));

  // Strict Mode runs this twice. The second "loaded" is ignored, and the same attempt id gives the same promise.
  useEffect(start, [start]);

  useEffect(() => {
    window.addEventListener("storage", takeOver);
    return () => window.removeEventListener("storage", takeOver);
  }, [takeOver]);

  const value = useMemo<Atap>(
    () => ({
      state,
      isPriceCurrent: isPriceCurrent(state),
      isPaymentOpen: isPaymentOpen(state),
      isPaymentWorking: isPaymentWorking(state),
      totalPrice: state.quote && totalPrice(state.quote.monthlyPrice),
      priceChange: priceChange(state.quote, state.previousQuote),
      nextStep: nextStep(state),
      canOpen: (path) => canOpen(state, path),
      draftOf: (page) => draftOf(state, page),
      actions,
    }),
    [state, actions],
  );
  return <AtapContext value={value}>{children}</AtapContext>;
}

export function useAtap(): Atap {
  const atap = useContext(AtapContext);
  if (!atap) throw new Error("useAtap needs an AtapProvider above it");
  return atap;
}
