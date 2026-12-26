import { type Check, either, isNumber, isText, listOf, oneOf, orNull, parseAs, shape } from "../lib/shape.ts";
import { isPurchase, isQuote } from "../service/service.ts";
import type {
  Acceptance, ActivityAnswers, AtapRequest, AtapState, BusinessAnswers, CoverAnswers, CoverDraft, CoverId,
  DetailsAnswers, DetailsDraft, PageId, PreviousClaims, RequestKind, SavedAnswers, SavedDrafts, Store, StoredState,
} from "./types.ts";

export const stateKey = "atap:state";
/** 2: the start date moved from details to cover. */
const formatVersion = 2;

const isPageId: Check<PageId> = oneOf("activity", "business", "cover", "details");
const isCovers: Check<readonly CoverId[]> = listOf(oneOf("public-liability", "business-equipment"));
const isClaims: Check<PreviousClaims> = oneOf("none", "some");
const isKind: Check<RequestKind> = oneOf("quote", "payment");

const isActivity = shape<ActivityAnswers>({ activity: isText });
const isBusiness = shape<BusinessAnswers>({
  businessName: isText, premises: isText, addressLine: isText, town: isText,
  postcode: isText, contactName: isText, email: isText,
});

const isStoredState = shape<StoredState>({
  answers: shape<SavedAnswers>({
    activity: orNull(isActivity),
    business: orNull(isBusiness),
    cover: orNull(shape<CoverAnswers>({ covers: isCovers, equipmentCover: orNull(isNumber), coverStart: isText })),
    details: orNull(shape<DetailsAnswers>({
      tradingSince: isNumber, annualTurnover: isNumber, employees: isNumber,
      previousClaims: isClaims,
    })),
  }),
  draft: shape<SavedDrafts>({
    activity: orNull(isActivity),
    business: orNull(isBusiness),
    cover: orNull(shape<CoverDraft>({ covers: isCovers, equipmentCover: isText, coverStart: orNull(isText) })),
    details: orNull(shape<DetailsDraft>({
      tradingSince: isText, annualTurnover: isText, employees: orNull(isNumber),
      previousClaims: orNull(isClaims),
    })),
  }),
  completedPages: listOf(isPageId),
  answersVersion: isNumber,
  quote: orNull(isQuote),
  previousQuote: orNull(isQuote),
  acceptance: orNull(shape<Acceptance>({ quoteId: isText, answersVersion: isNumber })),
  request: orNull<AtapRequest>(either(
    either(
      shape({ kind: isKind, status: oneOf("working"), attemptId: isText, answersVersion: isNumber }),
      shape({ kind: isKind, status: oneOf("failed"), attemptId: isText, answersVersion: isNumber }),
    ),
    shape({ kind: oneOf("quote"), status: oneOf("no-demo-price"), attemptId: isText, answersVersion: isNumber }),
  )),
  purchase: orNull(isPurchase),
});

interface SavedFile {
  version: typeof formatVersion;
  state: StoredState;
}

const isSavedFile = shape<SavedFile>({ version: oneOf(formatVersion), state: isStoredState });

/** Reads the saved state. Blocked storage counts as "empty". An old version or broken text is "unreadable". */
export function load(store: Store): StoredState | "empty" | "unreadable" {
  let text: string | null;
  try {
    text = store.getItem(stateKey);
  } catch {
    return "empty";
  }
  if (text === null) return "empty";
  return parseAs(text, isSavedFile)?.state ?? "unreadable";
}

export function save(store: Store, { status, savedDataUnreadable, ...state }: AtapState): void {
  const file: SavedFile = { version: formatVersion, state };
  store.setItem(stateKey, JSON.stringify(file));
}

export function clear(store: Store): void {
  store.removeItem(stateKey);
}

/**
 * Wraps localStorage so it never throws. What cannot be written there, because it is blocked or full,
 * stays in memory for this visit. It takes a function because even reading `window.localStorage` can throw.
 */
export function safeStore(open: () => Store): Store {
  const memory = new Map<string, string | null>();
  return {
    getItem(key) {
      const kept = memory.get(key);
      if (kept !== undefined) return kept;
      try {
        return open().getItem(key);
      } catch {
        return null;
      }
    },
    setItem(key, value) {
      try {
        open().setItem(key, value);
        memory.delete(key);
      } catch {
        memory.set(key, value);
      }
    },
    removeItem(key) {
      try {
        open().removeItem(key);
        memory.delete(key);
      } catch {
        memory.set(key, null);
      }
    },
  };
}
