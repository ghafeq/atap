import { areQuestionsComplete, isAccepted, isPaymentOpen, isPaymentWorking, isPriceCurrent, sameAsSaved } from "./rules.ts";
import type { AtapAction, AtapState, Attempt, PageId, RequestKind, SavedData, StoredState } from "./types.ts";
import { draftOf, validatePage } from "./validation.ts";

const emptyState: StoredState = {
  answers: { activity: null, business: null, cover: null, details: null },
  draft: { activity: null, business: null, cover: null, details: null },
  completedPages: [],
  answersVersion: 0,
  quote: null,
  previousQuote: null,
  acceptance: null,
  request: null,
  purchase: null,
};

/** The same on the server and in the browser, so the first render always matches. */
export const initialState: AtapState = { ...emptyState, status: "loading", savedDataUnreadable: false };

/** Data that is missing or broken gives a fresh start. */
function readyWith(saved: SavedData): AtapState {
  return { ...(typeof saved === "string" ? emptyState : saved), status: "ready", savedDataUnreadable: false };
}

function dropDraft(state: AtapState, page: PageId): AtapState {
  return state.draft[page] ? { ...state, draft: { ...state.draft, [page]: null } } : state;
}

function savePage(state: AtapState, page: PageId): AtapState {
  const checked = validatePage(page, draftOf(state, page));
  if (!checked.ok) return state;
  const saved = dropDraft(state, page);
  if (sameAsSaved(state, page, checked.answers)) return saved;
  return {
    ...saved,
    answers: { ...state.answers, [page]: checked.answers },
    completedPages: state.completedPages.includes(page) ? state.completedPages : [...state.completedPages, page],
    answersVersion: state.answersVersion + 1,
    acceptance: null,
    request: null,
  };
}

/** False when the reply is late: another attempt runs, or the answers changed since. */
function isCurrentReply({ request, answersVersion }: AtapState, kind: RequestKind, reply: Attempt): boolean {
  return (
    request?.status === "working" &&
    request.kind === kind &&
    request.attemptId === reply.attemptId &&
    request.answersVersion === reply.answersVersion &&
    reply.answersVersion === answersVersion
  );
}

function startRequest(state: AtapState, kind: RequestKind, attemptId: string): AtapState {
  if (state.request?.status === "working") return state;
  return { ...state, request: { kind, status: "working", attemptId, answersVersion: state.answersVersion } };
}

function failRequest(state: AtapState, kind: RequestKind, { attemptId, answersVersion }: Attempt): AtapState {
  return { ...state, request: { kind, status: "failed", attemptId, answersVersion } };
}

/** The only place that decides what is allowed. An action that is not allowed returns the same state. */
export function reducer(state: AtapState, action: AtapAction): AtapState {
  if (action.type === "loaded") {
    if (state.status === "ready") return state;
    return { ...readyWith(action.saved), savedDataUnreadable: action.saved === "unreadable" };
  }
  if (state.status === "loading") return state;
  if (action.type === "other-tab-saved") return readyWith(action.saved);
  if (action.type === "start-again") return readyWith("empty");
  // After the purchase only "Start again" works, here or in another tab.
  if (state.purchase) return state;

  const { answersVersion } = state;
  switch (action.type) {
    case "edit-draft":
      return { ...state, draft: { ...state.draft, ...action.drafts } };

    case "save-page":
      return isPaymentWorking(state) ? state : savePage(state, action.page);

    case "cancel-edit":
      return dropDraft(state, action.page);

    case "ask-for-quote":
      if (!areQuestionsComplete(state) || isPriceCurrent(state)) return state;
      return startRequest(state, "quote", action.attemptId);

    case "quote-arrived":
      if (!isCurrentReply(state, "quote", action)) return state;
      return { ...state, quote: action.quote, previousQuote: state.quote, acceptance: null, request: null };

    case "quote-failed":
      return isCurrentReply(state, "quote", action) ? failRequest(state, "quote", action) : state;

    case "no-demo-price":
      if (!isCurrentReply(state, "quote", action)) return state;
      return {
        ...state,
        request: { kind: "quote", status: "no-demo-price", attemptId: action.attemptId, answersVersion },
      };

    case "accept":
      if (!state.quote || !isPriceCurrent(state) || isAccepted(state)) return state;
      return { ...state, acceptance: { quoteId: state.quote.id, answersVersion } };

    case "pay":
      return isPaymentOpen(state) ? startRequest(state, "payment", action.attemptId) : state;

    case "payment-succeeded":
      if (!isCurrentReply(state, "payment", action)) return state;
      return { ...state, purchase: action.purchase, request: null };

    case "payment-failed":
      return isCurrentReply(state, "payment", action) ? failRequest(state, "payment", action) : state;
  }
}
