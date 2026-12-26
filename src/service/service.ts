import { monthlyPriceFor, payments, policy, today } from "../data/policy.ts";
import { type Check, either, isNumber, isText, listOf, oneOf, orNull, parseAs, recordOf, shape } from "../lib/shape.ts";
import type {
  PaymentResult, Purchase, Quote, QuoteResult, RatedAnswers, Receipt, RequestKind, Service, Store,
} from "../state/types.ts";

export const serviceKey = "atap:service";

interface Records {
  /** By attempt id. */
  quoteResults: Record<string, QuoteResult>;
  /** By attempt id. */
  paymentResults: Record<string, PaymentResult>;
  /** By quote id, so one quote can never have two. */
  policies: Record<string, Purchase>;
  failNext: Record<RequestKind, boolean>;
}

export const isQuote: Check<Quote> = shape<Quote>({
  id: isText,
  monthlyPrice: isNumber,
  ratedAnswers: shape<RatedAnswers>({
    covers: listOf(oneOf("public-liability", "business-equipment")),
    equipmentCover: orNull(isNumber),
    tradingSince: isNumber,
    annualTurnover: isNumber,
    employees: isNumber,
    previousClaims: oneOf("none", "some"),
    coverStart: isText,
  }),
});

export const isPurchase: Check<Purchase> = shape<Purchase>({
  reference: isText,
  receipt: shape<Receipt>({ amountPaid: isNumber, paidOn: isText, paymentsLeft: isNumber }),
  startsOn: isText,
  endsOn: isText,
  employees: isNumber,
  monthlyPrice: isNumber,
});

const isFlag = oneOf(true, false);

const isRecords = shape<Records>({
  quoteResults: recordOf<QuoteResult>(either(
    shape({ status: oneOf("quoted"), quote: isQuote }),
    either(shape({ status: oneOf("failed") }), shape({ status: oneOf("no-demo-price") })),
  )),
  paymentResults: recordOf<PaymentResult>(either(
    shape({ status: oneOf("paid"), purchase: isPurchase }),
    shape({ status: oneOf("failed") }),
  )),
  policies: recordOf(isPurchase),
  failNext: shape<Record<RequestKind, boolean>>({ quote: isFlag, payment: isFlag }),
});

function newPurchase({ monthlyPrice, ratedAnswers }: Quote): Purchase {
  return {
    ...policy,
    receipt: { amountPaid: monthlyPrice, paidOn: today, paymentsLeft: payments.count - 1 },
    employees: ratedAnswers.employees,
    monthlyPrice,
  };
}

/** Acts like a server. `delay` is in milliseconds. It never receives card details. */
export function createService({ store, delay }: { store: Store; delay: number }): Service {
  let quotesAtWork = new Map<string, Promise<QuoteResult>>();
  let paymentsAtWork = new Map<string, Promise<PaymentResult>>();
  /** Goes up with each reset, so work from before it writes nothing. */
  let round = 0;

  const read = (): Records => {
    const text = store.getItem(serviceKey);
    return (text === null ? null : parseAs(text, isRecords)) ?? {
      quoteResults: {},
      paymentResults: {},
      policies: {},
      failNext: { quote: false, payment: false },
    };
  };
  const write = (records: Records) => store.setItem(serviceKey, JSON.stringify(records));

  function work<R>(
    atWork: Map<string, Promise<R>>,
    attemptId: string,
    known: (records: Records) => R | undefined,
    finish: (records: Records) => R,
    cancelled: R,
  ): Promise<R> {
    const running = atWork.get(attemptId);
    if (running) return running;
    const result = known(read());
    if (result) return Promise.resolve(result);

    const startedIn = round;
    const promise = new Promise<void>((done) => setTimeout(done, delay)).then(() => {
      if (startedIn !== round) return cancelled;
      atWork.delete(attemptId);
      // Read again: another attempt, or another tab, can finish during the delay.
      const records = read();
      const finished = known(records) ?? finish(records);
      write(records);
      return finished;
    });
    atWork.set(attemptId, promise);
    return promise;
  }

  /** Uses up a forced failure. */
  function mustFail(records: Records, kind: RequestKind): boolean {
    const fails = records.failNext[kind];
    records.failNext[kind] = false;
    return fails;
  }

  function quoteFor(records: Records, answers: RatedAnswers, attemptId: string): QuoteResult {
    if (mustFail(records, "quote")) return { status: "failed" };
    const monthlyPrice = monthlyPriceFor(answers);
    if (monthlyPrice === null) return { status: "no-demo-price" };
    return { status: "quoted", quote: { id: `quote-${attemptId}`, monthlyPrice, ratedAnswers: answers } };
  }

  function paymentFor(records: Records, quoteId: string): PaymentResult {
    // A quote that is already paid gives its one policy again, and keeps a forced failure for later.
    const policyOfQuote = records.policies[quoteId];
    if (policyOfQuote) return { status: "paid", purchase: policyOfQuote };
    if (mustFail(records, "payment")) return { status: "failed" };
    for (const result of Object.values(records.quoteResults)) {
      if (result.status !== "quoted" || result.quote.id !== quoteId) continue;
      const purchase = newPurchase(result.quote);
      records.policies[quoteId] = purchase;
      return { status: "paid", purchase };
    }
    return { status: "failed" };
  }

  return {
    getQuote: (answers, attemptId) =>
      work<QuoteResult>(
        quotesAtWork,
        attemptId,
        (records) => records.quoteResults[attemptId],
        (records) => (records.quoteResults[attemptId] = quoteFor(records, answers, attemptId)),
        { status: "failed" },
      ),
    pay: (quoteId, attemptId) =>
      work<PaymentResult>(
        paymentsAtWork,
        attemptId,
        (records) => records.paymentResults[attemptId],
        (records) => (records.paymentResults[attemptId] = paymentFor(records, quoteId)),
        { status: "failed" },
      ),
    failNext(kind) {
      const records = read();
      records.failNext[kind] = true;
      write(records);
    },
    reset() {
      round += 1;
      quotesAtWork = new Map();
      paymentsAtWork = new Map();
      store.removeItem(serviceKey);
    },
  };
}
