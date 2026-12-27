import { sampleAnswers } from "../data/sample.ts";
import { initialState, reducer } from "./reducer.ts";
import { isPaymentWorking, needsNewQuote, ratedAnswers } from "./rules.ts";
import { clear, load, save, stateKey } from "./storage.ts";
import type { AtapAction, AtapState, FieldError, PageDrafts, PageId, RequestKind, Service, Store } from "./types.ts";
import { draftFromAnswers, draftOf, validatePage } from "./validation.ts";

export interface AtapActions {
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

export interface Session {
  actions: AtapActions;
  /** Reads the saved state, then continues an attempt that a reload cut off, with the same id. */
  start(): void;
  /** For the "storage" event: another tab saved, or cleared the storage. The browser never tells the tab that wrote. */
  takeOver(event: Pick<StorageEvent, "key">): void;
}

interface SessionOptions {
  store: Store;
  service: Service;
  /** Gets each new state. */
  onChange(state: AtapState): void;
}

/** Works without HTTPS too, unlike `crypto.randomUUID`, so the demo also runs on a phone in the same network. */
function newAttemptId(): string {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("");
}

/** Everything that happens between a press and the next state: it saves, and it talks to the service. No React here. */
export function createSession({ store, service, onChange }: SessionOptions): Session {
  /** Changes at once and not with the next render, so a second press in the same moment already sees the first. */
  let state = initialState;

  const send = (action: AtapAction): AtapState => {
    const next = reducer(state, action);
    if (next !== state) {
      state = next;
      onChange(next);
      if (action.type === "start-again") clear(store);
      // What came from another tab is saved already. Saving it again would make the tabs answer each other.
      else if (action.type !== "other-tab-saved") save(store, next);
    }
    return next;
  };

  /** Waits for the attempt that works now. The service runs each attempt id only once. */
  const followRequest = async () => {
    const { request, quote, answers } = state;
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
      if (isPaymentWorking(state)) return "blocked";
      const checked = validatePage(page, draftOf(state, page));
      if (!checked.ok) return checked.errors;
      const before = state.answersVersion;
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

  const start = () => {
    send({ type: "loaded", saved: load(store) });
    void followRequest();
  };

  const takeOver = ({ key }: Pick<StorageEvent, "key">) => {
    if (key !== stateKey && key !== null) return;
    send({ type: "other-tab-saved", saved: load(store) });
    void followRequest();
  };

  return { actions, start, takeOver };
}
