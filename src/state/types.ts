/** Every type of the state and the service. Money is in pence. Dates are text, such as "2026-12-07". */

/** A group of answers that is saved together. Activity and details stand on one page, /. */
export type PageId = "activity" | "details" | "business" | "cover";

export type Path =
  | "/" | "/business" | "/cover" | "/check"
  | "/quote" | "/payment" | "/confirmation";

export type CoverId = "public-liability" | "business-equipment";
export type PreviousClaims = "none" | "some";

// Answers: checked and clean.

export interface ActivityAnswers {
  activity: string;
}

export interface BusinessAnswers {
  businessName: string;
  premises: string;
  addressLine: string;
  town: string;
  postcode: string;
  contactName: string;
  email: string;
}

export interface CoverAnswers {
  covers: readonly CoverId[];
  /** `null` when equipment cover is not chosen. */
  equipmentCover: number | null;
  coverStart: string;
}

export interface DetailsAnswers {
  tradingSince: number;
  annualTurnover: number;
  employees: number;
  previousClaims: PreviousClaims;
}

export interface PageAnswers {
  activity: ActivityAnswers;
  business: BusinessAnswers;
  cover: CoverAnswers;
  details: DetailsAnswers;
}

/** The answers that decide the price. */
export type RatedAnswers = CoverAnswers & DetailsAnswers;

/** `null` until the page is saved for the first time. */
export type SavedAnswers = { [P in PageId]: PageAnswers[P] | null };

// Drafts: as typed, valid or not. The values fit the kit inputs.

export type ActivityDraft = ActivityAnswers;
export type BusinessDraft = BusinessAnswers;

export interface CoverDraft {
  covers: readonly CoverId[];
  equipmentCover: string;
  coverStart: string | null;
}

export interface DetailsDraft {
  tradingSince: string;
  annualTurnover: string;
  employees: number | null;
  previousClaims: PreviousClaims | null;
}

export interface PageDrafts {
  activity: ActivityDraft;
  business: BusinessDraft;
  cover: CoverDraft;
  details: DetailsDraft;
}

/** `null` when the page has no unsaved typing. */
export type SavedDrafts = { [P in PageId]: PageDrafts[P] | null };

// Validation

type PageFields = { [P in PageId]: keyof PageDrafts[P] };

export interface FieldError<P extends PageId = PageId> {
  field: PageFields[P];
  message: string;
}

export type Validation<P extends PageId> =
  | { ok: true; answers: PageAnswers[P] }
  | { ok: false; errors: readonly FieldError<P>[] };

// Quote, acceptance and purchase

export interface Quote {
  id: string;
  monthlyPrice: number;
  ratedAnswers: RatedAnswers;
}

export interface PriceChange {
  amount: number;
  direction: "up" | "down";
  employeesBefore: number;
  employeesNow: number;
}

export interface Acceptance {
  quoteId: string;
  answersVersion: number;
}

export interface Receipt {
  amountPaid: number;
  paidOn: string;
  paymentsLeft: number;
}

export interface Purchase {
  reference: string;
  receipt: Receipt;
  startsOn: string;
  endsOn: string;
  employees: number;
  monthlyPrice: number;
}

// Requests

export type RequestKind = "quote" | "payment";

interface Attempt {
  attemptId: string;
  answersVersion: number;
}

export interface WorkingRequest extends Attempt {
  kind: RequestKind;
  status: "working";
}

export interface FailedRequest extends Attempt {
  kind: RequestKind;
  status: "failed";
}

export interface NoDemoPriceRequest extends Attempt {
  kind: "quote";
  status: "no-demo-price";
}

export type AtapRequest = WorkingRequest | FailedRequest | NoDemoPriceRequest;

// State

export interface StoredState {
  answers: SavedAnswers;
  draft: SavedDrafts;
  completedPages: readonly PageId[];
  answersVersion: number;
  quote: Quote | null;
  previousQuote: Quote | null;
  acceptance: Acceptance | null;
  request: AtapRequest | null;
  purchase: Purchase | null;
}

export interface AtapState extends StoredState {
  status: "loading" | "ready";
  /** Saved data was there, but it was old or broken, so Alex starts again. Never stored. */
  savedDataUnreadable: boolean;
}

// Actions

export interface LoadedAction {
  type: "loaded";
  saved: StoredState | "empty" | "unreadable";
}

/** Another tab saved. This tab takes over what is in the storage now. */
export interface OtherTabSavedAction {
  type: "other-tab-saved";
  saved: StoredState | "empty" | "unreadable";
}

export interface EditDraftAction {
  type: "edit-draft";
  /** The whole draft of each page that changed. */
  drafts: Partial<PageDrafts>;
}

export interface SavePageAction {
  type: "save-page";
  page: PageId;
}

export interface CancelEditAction {
  type: "cancel-edit";
  page: PageId;
}

export interface AskForQuoteAction {
  type: "ask-for-quote";
  attemptId: string;
}

export interface QuoteArrivedAction extends Attempt {
  type: "quote-arrived";
  quote: Quote;
}

export interface QuoteFailedAction extends Attempt {
  type: "quote-failed";
}

export interface NoDemoPriceAction extends Attempt {
  type: "no-demo-price";
}

export interface AcceptAction {
  type: "accept";
}

export interface PayAction {
  type: "pay";
  attemptId: string;
}

export interface PaymentSucceededAction extends Attempt {
  type: "payment-succeeded";
  purchase: Purchase;
}

export interface PaymentFailedAction extends Attempt {
  type: "payment-failed";
}

export interface StartAgainAction {
  type: "start-again";
}

export type AtapAction =
  | LoadedAction | OtherTabSavedAction | EditDraftAction | SavePageAction | CancelEditAction
  | AskForQuoteAction | QuoteArrivedAction | QuoteFailedAction | NoDemoPriceAction
  | AcceptAction | PayAction | PaymentSucceededAction | PaymentFailedAction
  | StartAgainAction;

// Service

export type QuoteResult =
  | { status: "quoted"; quote: Quote }
  | { status: "failed" }
  | { status: "no-demo-price" };

export type PaymentResult =
  | { status: "paid"; purchase: Purchase }
  | { status: "failed" };

/** The part of localStorage that the app uses. */
export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface Service {
  getQuote(answers: RatedAnswers, attemptId: string): Promise<QuoteResult>;
  pay(quoteId: string, attemptId: string): Promise<PaymentResult>;
  /** The next quote or payment fails, once. */
  failNext(kind: RequestKind): void;
  /** Clears all records. Work that still runs leaves nothing behind. */
  reset(): void;
}
