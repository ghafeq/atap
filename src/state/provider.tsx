"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo, useRef, useState } from "react";
import { sampleAnswers } from "../data/sample.ts";
import { createService } from "../service/service.ts";
import { initialState, reducer } from "./reducer.ts";
import {
  canOpen, isPaymentOpen, isPaymentWorking, isPriceCurrent, needsNewQuote, nextStep, priceChange, ratedAnswers, totalPrice,
} from "./rules.ts";
import { clear, load, safeStore, save, stateKey } from "./storage.ts";
import type {
  AtapAction, AtapState, FieldError, PageDrafts, PageId, Path, PriceChange, RequestKind,
} from "./types.ts";
import { draftFromAnswers, draftOf, validatePage } from "./validation.ts";

interface AtapActions {
  /** Give the whole draft of the page: `editDraft({ activity: { activity: text } })`. */
  editDraft(drafts: Partial<PageDrafts>): void;
  /**
   * Gives the errors, or an empty list when the page is saved. After an edit it also asks for a new quote if needed.
   * "blocked": a payment works, so nothing is saved. The typing stays.
   */
  savePage<P extends PageId>(page: P): readonly FieldError<P>[] | "blocked";
  cancelEdit(page: PageId): void;
  /** For "Get my quote" and for a retry. */
  askForQuote(): void;
  accept(): void;
  /** For "Pay" and for a retry. Card details stay in the page. */
  pay(): void;
  startAgain(): void;
  /** Demo controls: fills all four forms. Nothing is saved until Alex continues. */
  fillSample(): void;
  /** Demo controls: the next quote or payment fails, once. */
  failNext(kind: RequestKind): void;
}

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

/** Works without HTTPS too, unlike `crypto.randomUUID`, so the demo also runs on a phone in the same network. */
function newAttemptId(): string {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("");
}

export function AtapProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  /** The newest state at once, so a second press in the same moment already sees the first. */
  const latest = useRef(initialState);

  const { start, takeOver, actions } = useMemo(() => {
    const send = (action: AtapAction): AtapState => {
      const next = reducer(latest.current, action);
      if (next !== latest.current) {
        latest.current = next;
        setState(next);
        if (action.type === "start-again") clear(store);
        // What came from another tab is saved already. Saving it again would make the tabs answer each other.
        else if (action.type !== "other-tab-saved") save(store, next);
      }
      return next;
    };

    /** Waits for the attempt that works now. The service runs each attempt id only once. */
    const followRequest = async () => {
      const { request, quote, answers } = latest.current;
      if (request?.status !== "working") return;
      const { attemptId, answersVersion } = request;
      if (request.kind === "quote") {
        const rated = ratedAnswers(answers);
        const result = rated ? await service.getQuote(rated, attemptId) : null;
        if (result?.status === "quoted") send({ type: "quote-arrived", attemptId, answersVersion, quote: result.quote });
        else if (result?.status === "no-demo-price") send({ type: "no-demo-price", attemptId, answersVersion });
        else send({ type: "quote-failed", attemptId, answersVersion });
      } else {
        const result = quote ? await service.pay(quote.id, attemptId) : null;
        if (result?.status === "paid") {
          send({ type: "payment-succeeded", attemptId, answersVersion, purchase: result.purchase });
        } else send({ type: "payment-failed", attemptId, answersVersion });
      }
    };

    const startRequest = (type: "ask-for-quote" | "pay") => {
      const attemptId = newAttemptId();
      // The reducer refuses a press while another attempt works. Then there is nothing new to follow.
      if (send({ type, attemptId }).request?.attemptId === attemptId) void followRequest();
    };

    const actions: AtapActions = {
      editDraft: (drafts) => void send({ type: "edit-draft", drafts }),
      savePage(page) {
        if (isPaymentWorking(latest.current)) return "blocked";
        const checked = validatePage(page, draftOf(latest.current, page));
        if (!checked.ok) return checked.errors;
        const before = latest.current.answersVersion;
        const next = send({ type: "save-page", page });
        if (next.answersVersion !== before && needsNewQuote(next)) startRequest("ask-for-quote");
        return [];
      },
      cancelEdit: (page) => void send({ type: "cancel-edit", page }),
      askForQuote: () => startRequest("ask-for-quote"),
      accept: () => void send({ type: "accept" }),
      pay: () => startRequest("pay"),
      startAgain() {
        service.reset();
        send({ type: "start-again" });
      },
      fillSample: () =>
        void send({
          type: "edit-draft",
          drafts: {
            activity: draftFromAnswers("activity", sampleAnswers.activity),
            business: draftFromAnswers("business", sampleAnswers.business),
            cover: draftFromAnswers("cover", sampleAnswers.cover),
            details: draftFromAnswers("details", sampleAnswers.details),
          },
        }),
      failNext: (kind) => service.failNext(kind),
    };

    /** Reads the saved state, then continues an attempt that a reload cut off, with the same id. */
    const start = () => {
      send({ type: "loaded", saved: load(store) });
      void followRequest();
    };

    /** Another tab saved, or cleared the storage. The browser tells only the other tabs, never the one that wrote. */
    const takeOver = ({ key }: StorageEvent) => {
      if (key !== stateKey && key !== null) return;
      send({ type: "other-tab-saved", saved: load(store) });
      void followRequest();
    };
    return { start, takeOver, actions };
  }, []);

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
