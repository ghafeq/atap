import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { sampleAnswers } from "../data/sample.ts";
import { createService } from "../service/service.ts";
import { createSession } from "./session.ts";
import { load, stateKey } from "./storage.ts";
import type { AtapState, Store } from "./types.ts";
import { draftFromAnswers } from "./validation.ts";

const delay = 1200;
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function memoryStore(): Store {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

/** One open tab. Two tabs with the same store are the same browser, or the same tab after a reload. */
function openTab(store = memoryStore()) {
  const service = createService({ store, delay });
  const states: AtapState[] = [];
  const session = createSession({ store, service, onChange: (state) => void states.push(state) });
  session.start();
  return { ...session, service, store, states, now: () => states.at(-1)! };
}

type Tab = ReturnType<typeof openTab>;
const wait = () => vi.advanceTimersByTimeAsync(delay);

function answerAll({ actions }: Tab) {
  actions.fillSample();
  for (const page of ["activity", "details", "business", "cover"] as const) expect(actions.savePage(page)).toEqual([]);
}

async function getQuote(tab: Tab) {
  answerAll(tab);
  tab.actions.askForQuote();
  await wait();
}

function changeEmployees({ actions }: Tab, employees: number) {
  actions.editDraft({ details: { ...draftFromAnswers("details", sampleAnswers.details), employees } });
  return actions.savePage("details");
}

test("the whole journey: £65, then £82 for 4 employees, then one policy", async () => {
  const tab = openTab();
  await getQuote(tab);
  expect(tab.now().quote?.monthlyPrice).toBe(6500);

  changeEmployees(tab, 4);
  await wait();
  expect(tab.now()).toMatchObject({ quote: { monthlyPrice: 8200 }, previousQuote: { monthlyPrice: 6500 } });

  tab.actions.accept();
  tab.actions.pay();
  await wait();
  expect(tab.now().purchase).toMatchObject({ reference: "DEMO-WB-001", employees: 4, monthlyPrice: 8200 });
});

test("a second press in the same moment starts nothing", async () => {
  const tab = openTab();
  const getQuoteCall = vi.spyOn(tab.service, "getQuote");
  const pay = vi.spyOn(tab.service, "pay");
  answerAll(tab);
  tab.actions.askForQuote();
  tab.actions.askForQuote();
  await wait();
  expect(getQuoteCall).toHaveBeenCalledTimes(1);

  tab.actions.accept();
  tab.actions.pay();
  tab.actions.pay();
  await wait();
  expect(pay).toHaveBeenCalledTimes(1);
});

test("a saved change asks for a new price only when it can change the price", async () => {
  const tab = openTab();
  await getQuote(tab);
  tab.actions.editDraft({ business: { ...sampleAnswers.business, email: "new@willowbakery.example" } });
  tab.actions.savePage("business");
  expect(tab.now().request).toBeNull();

  changeEmployees(tab, 4);
  expect(tab.now().request).toMatchObject({ kind: "quote", status: "working" });
});

test("a failed payment keeps the acceptance, and the retry pays", async () => {
  const tab = openTab();
  await getQuote(tab);
  tab.actions.accept();
  tab.actions.failNext("payment");
  tab.actions.pay();
  await wait();
  expect(tab.now()).toMatchObject({ request: { kind: "payment", status: "failed" }, purchase: null });
  expect(tab.now().acceptance).not.toBeNull();

  tab.actions.pay();
  await wait();
  expect(tab.now().purchase?.reference).toBe("DEMO-WB-001");
});

test("nothing can be saved while a payment works, and the typing stays", async () => {
  const tab = openTab();
  await getQuote(tab);
  tab.actions.accept();
  tab.actions.pay();
  expect(changeEmployees(tab, 4)).toBe("blocked");
  expect(tab.now()).toMatchObject({ answers: { details: { employees: 2 } }, draft: { details: { employees: 4 } } });
});

test("a reload continues the same attempt", async () => {
  const before = openTab();
  answerAll(before);
  before.actions.askForQuote();
  const attemptId = before.now().request?.attemptId;

  const after = openTab(before.store);
  expect(after.now().request?.attemptId).toBe(attemptId);
  await wait();
  expect(after.now().quote?.id).toBe(`quote-${attemptId}`);
});

test("a tab takes over what another tab saved, and does not save it again", () => {
  const store = memoryStore();
  const first = openTab(store);
  const second = openTab(store);
  answerAll(first);

  const write = vi.spyOn(store, "setItem");
  second.takeOver({ key: "something else" });
  expect(second.now().answers.cover).toBeNull();
  second.takeOver({ key: stateKey });
  expect(second.now().answers).toEqual(sampleAnswers);
  expect(write).not.toHaveBeenCalled();
});

test("start again clears the storage, and work that still runs changes nothing", async () => {
  const tab = openTab();
  answerAll(tab);
  tab.actions.askForQuote();
  tab.actions.startAgain();
  await wait();
  expect(tab.now()).toMatchObject({ status: "ready", quote: null, request: null });
  expect(load(tab.store)).toBe("empty");
});
