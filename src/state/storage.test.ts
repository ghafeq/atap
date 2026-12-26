import { expect, test } from "vitest";
import { sampleAnswers } from "../data/sample.ts";
import { initialState } from "./reducer.ts";
import { clear, load, safeStore, save, stateKey } from "./storage.ts";
import type { AtapState, Store } from "./types.ts";
import { draftFromAnswers } from "./validation.ts";

function memoryStore(text?: string): Store {
  const data = new Map<string, string>(text === undefined ? [] : [[stateKey, text]]);
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}
const blocked = (): never => {
  throw new DOMException("Blocked", "SecurityError");
};
const blockedStore: Store = { getItem: blocked, setItem: blocked, removeItem: blocked };

const quote = { id: "q", monthlyPrice: 6500, ratedAnswers: { ...sampleAnswers.cover, ...sampleAnswers.details } };
const full: AtapState = {
  status: "ready",
  savedDataUnreadable: false,
  answers: sampleAnswers,
  draft: {
    activity: { activity: "Half a sen" },
    business: null,
    cover: { covers: [], equipmentCover: "15,", coverStart: null },
    details: { ...draftFromAnswers("details", sampleAnswers.details), employees: null },
  },
  completedPages: ["activity", "business", "cover", "details"],
  answersVersion: 4,
  quote,
  previousQuote: quote,
  acceptance: { quoteId: "q", answersVersion: 4 },
  request: { kind: "payment", status: "working", attemptId: "p", answersVersion: 4 },
  purchase: null,
};

test("a reload gives back everything, also half typed pages and a working request", () => {
  const store = memoryStore();
  save(store, full);
  const { status, savedDataUnreadable, ...stored } = full;
  expect(load(store)).toEqual(stored);
  expect(store.getItem(stateKey)).toMatch(/^\{"version":2,/);
});

test.each(["working", "failed", "no-demo-price"] as const)("a %s quote request can be read again", (status) => {
  const store = memoryStore();
  save(store, { ...full, request: { kind: "quote", status, attemptId: "a", answersVersion: 4 } });
  expect(load(store)).toMatchObject({ request: { kind: "quote", status } });
});

test("nothing saved is empty, also after clear", () => {
  const store = memoryStore();
  expect(load(store)).toBe("empty");
  save(store, full);
  clear(store);
  expect(load(store)).toBe("empty");
});

test("an old version, broken text and a wrong shape are unreadable", () => {
  const store = memoryStore();
  save(store, full);
  const text = store.getItem(stateKey) ?? "";
  expect(load(memoryStore(text.replace('"version":2', '"version":1')))).toBe("unreadable");
  expect(load(memoryStore(text.slice(0, -5)))).toBe("unreadable");
  expect(load(memoryStore(text.replace('"employees":2', '"employees":"2"')))).toBe("unreadable");
  expect(load(memoryStore("null"))).toBe("unreadable");
  expect(load(memoryStore(""))).toBe("unreadable");
});

test("blocked storage is a fresh start", () => {
  expect(load(blockedStore)).toBe("empty");
  expect(load(safeStore(() => blockedStore))).toBe("empty");
  expect(load(safeStore(blocked))).toBe("empty");
});

test("blocked storage still works for this visit", () => {
  const store = safeStore(blocked);
  save(store, initialState);
  expect(load(store)).toMatchObject({ answersVersion: 0 });
  clear(store);
  expect(load(store)).toBe("empty");
});

test("when storage is full, the newest state wins over the older one that was written", () => {
  const real = memoryStore();
  let isFull = false;
  const store = safeStore(() => ({ ...real, setItem: (key, value) => (isFull ? blocked() : real.setItem(key, value)) }));
  save(store, full);
  isFull = true;
  save(store, { ...full, answersVersion: 5 });
  expect(load(store)).toMatchObject({ answersVersion: 5 });
});
