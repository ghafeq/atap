import { expect, test } from "vitest";
import { testCard } from "../data/policy.ts";
import { sampleAnswers } from "../data/sample.ts";
import { initialState, reducer } from "../state/reducer.ts";
import { ratedAnswers } from "../state/rules.ts";
import { load, save } from "../state/storage.ts";
import type { AtapAction, RatedAnswers, Service, Store } from "../state/types.ts";
import { draftFromAnswers } from "../state/validation.ts";
import { createService, serviceKey } from "./service.ts";

function setUp() {
  const data = new Map<string, string>();
  const store: Store = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return { data, store, service: createService({ store, delay: 0 }) };
}

const rated: RatedAnswers = { ...sampleAnswers.cover, ...sampleAnswers.details };
const failed = { status: "failed" };
const noDemoPrice = { status: "no-demo-price" };
const policyCount = (store: Store) => Object.keys(JSON.parse(store.getItem(serviceKey) ?? "{}").policies).length;

async function quoteId(service: Service, attemptId = "a", answers = rated): Promise<string> {
  const result = await service.getQuote(answers, attemptId);
  if (result.status !== "quoted") throw new Error(`No quote: ${result.status}`);
  return result.quote.id;
}

test.each([[2, 6500], [4, 8200]])("%i employees give %i", async (employees, monthlyPrice) => {
  const answers = { ...rated, employees };
  expect(await setUp().service.getQuote(answers, "a"))
    .toMatchObject({ status: "quoted", quote: { monthlyPrice, ratedAnswers: answers } });
});

test.each<[string, Partial<RatedAnswers>]>([
  ["3 employees", { employees: 3 }],
  ["another turnover", { annualTurnover: 18000001 }],
  ["another start date", { coverStart: "2026-12-08" }],
  ["no equipment cover", { covers: ["public-liability"], equipmentCover: null }],
])("%s gives no demo price", async (_, change) => {
  expect(await setUp().service.getQuote({ ...rated, ...change }, "a")).toEqual(noDemoPrice);
});

test("the order of covers does not matter", async () => {
  const answers: RatedAnswers = { ...rated, covers: ["business-equipment", "public-liability"] };
  expect(await setUp().service.getQuote(answers, "a")).toMatchObject({ quote: { monthlyPrice: 6500 } });
});

test("the same attempt gives the same promise while it works, and the same result later", async () => {
  const { service, store } = setUp();
  const first = service.getQuote(rated, "a");
  expect(service.getQuote(rated, "a")).toBe(first);
  const result = await first;
  expect(await service.getQuote({ ...rated, employees: 4 }, "a")).toEqual(result);
  expect(await createService({ store, delay: 0 }).getQuote(rated, "a")).toEqual(result);

  const payment = service.pay("quote-a", "p");
  expect(service.pay("quote-a", "p")).toBe(payment);
  await payment;
});

test("a forced failure works once, and only when the attempt finishes", async () => {
  const { service, store } = setUp();
  service.failNext("quote");
  const working = service.getQuote(rated, "a");
  expect(store.getItem(serviceKey)).toContain('"quote":true');
  expect(await working).toEqual(failed);
  expect(store.getItem(serviceKey)).toContain('"quote":false');
  expect(await service.getQuote(rated, "a")).toEqual(failed);
  expect(await service.getQuote(rated, "b")).toMatchObject({ status: "quoted" });
});

test("a reload during an attempt does not use up the forced failure twice", async () => {
  const { service, store } = setUp();
  service.failNext("quote");
  const before = service.getQuote(rated, "a");
  const after = createService({ store, delay: 0 }).getQuote(rated, "a");
  expect([await before, await after]).toEqual([failed, failed]);
});

test("a forced failure of a payment leaves quotes alone, and a retry pays", async () => {
  const { service, store } = setUp();
  service.failNext("payment");
  const id = await quoteId(service);
  expect(await service.pay(id, "p1")).toEqual(failed);
  expect(policyCount(store)).toBe(0);
  expect(await service.pay(id, "p2")).toMatchObject({ status: "paid" });
});

test("the purchase follows the quote", async () => {
  const { service } = setUp();
  const id = await quoteId(service, "a", { ...rated, employees: 4 });
  expect(await service.pay(id, "p")).toEqual({
    status: "paid",
    purchase: {
      reference: "DEMO-WB-001",
      receipt: { amountPaid: 8200, paidOn: "2026-12-07", paymentsLeft: 11 },
      startsOn: "2026-12-07",
      endsOn: "2027-12-06",
      employees: 4,
      monthlyPrice: 8200,
    },
  });
});

test("two attempts for one quote make one policy", async () => {
  const { service, store } = setUp();
  const id = await quoteId(service);
  const [first, second] = await Promise.all([service.pay(id, "p1"), service.pay(id, "p2")]);
  expect(second).toEqual(first);
  expect(policyCount(store)).toBe(1);
});

test("a reload keeps the payment, and continues one that was working", async () => {
  const { service, store } = setUp();
  const id = await quoteId(service);
  const before = service.pay(id, "p");
  const reloaded = createService({ store, delay: 0 });
  expect(await reloaded.pay(id, "p")).toEqual(await before);
  expect(await createService({ store, delay: 0 }).pay(id, "p")).toEqual(await before);
  expect(policyCount(store)).toBe(1);
});

test("a quote that does not exist cannot be paid", async () => {
  const { service, store } = setUp();
  expect(await service.pay("unknown", "p")).toEqual(failed);
  expect(policyCount(store)).toBe(0);
});

test("reset clears the records, also when an attempt still works", async () => {
  const { service, store } = setUp();
  const id = await quoteId(service);
  const working = service.pay(id, "p");
  service.reset();
  expect(await working).toEqual(failed);
  expect(store.getItem(serviceKey)).toBeNull();
});

test("broken records count as none", async () => {
  const { service, store } = setUp();
  store.setItem(serviceKey, "{broken");
  expect(await service.getQuote(rated, "a")).toMatchObject({ status: "quoted" });
});

test("the whole journey stores no card details", async () => {
  const { data, store, service } = setUp();
  let state = initialState;
  const send = (action: AtapAction) => {
    state = reducer(state, action);
    save(store, state);
  };
  send({ type: "loaded", saved: load(store) });
  send({
    type: "edit-draft",
    drafts: {
      activity: sampleAnswers.activity,
      business: sampleAnswers.business,
      cover: draftFromAnswers("cover", sampleAnswers.cover),
      details: draftFromAnswers("details", sampleAnswers.details),
    },
  });
  for (const page of ["activity", "business", "cover", "details"] as const) send({ type: "save-page", page });

  const { answersVersion } = state;
  const answers = ratedAnswers(state.answers);
  if (!answers) throw new Error("The answers are not complete");
  send({ type: "ask-for-quote", attemptId: "a" });
  const quoted = await service.getQuote(answers, "a");
  if (quoted.status !== "quoted") throw new Error("No quote");
  send({ type: "quote-arrived", attemptId: "a", answersVersion, quote: quoted.quote });
  send({ type: "accept" });
  send({ type: "pay", attemptId: "p" });
  const paid = await service.pay(quoted.quote.id, "p");
  if (paid.status !== "paid") throw new Error("Not paid");
  send({ type: "payment-succeeded", attemptId: "p", answersVersion, purchase: paid.purchase });

  expect(load(store)).toMatchObject({ purchase: { reference: "DEMO-WB-001" } });
  expect(data.size).toBe(2);
  for (const value of data.values()) {
    for (const secret of [testCard.number, testCard.number.replaceAll(" ", ""), testCard.expiry, testCard.securityCode]) {
      expect(value).not.toContain(secret);
    }
  }
});
