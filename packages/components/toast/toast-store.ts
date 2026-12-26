/* The toasts that are on the page, outside React, so any code can show one. */

import type { Status } from "../shared/status.ts";

export interface ToastOptions {
  /** What happened, in a few words. */
  title: string;
  /** One more sentence, if it is needed. */
  message?: string;
  /** How it ended. Leave it out for plain news. */
  status?: Status;
  /** Work is still going on. Show the result later with the same `id`. */
  loading?: boolean;
  /** One thing people can do now, such as "Undo". The toast then stays until people close it. */
  action?: { label: string; onPress: () => void };
  /** The same `id` changes the toast that is there. If it was closed, it comes back. */
  id?: string;
}

export interface ToastItem extends ToastOptions {
  id: string;
  /** One for each time on the page. */
  key: number;
  /** Goes up with each change. */
  version: number;
  leaving: boolean;
  /** Came while a dialog was open. */
  waiting: boolean;
}

interface Say {
  key: number;
  text: string;
}

export interface ToastState {
  /** The newest is first. */
  items: readonly ToastItem[];
  /** A dialog is open, so no toast shows. */
  blocked: boolean;
  polite?: Say;
  urgent?: Say;
}

const EMPTY: ToastState = { items: [], blocked: false };
let state = EMPTY;
let count = 0;
const listeners = new Set<() => void>();

const set = (change: Partial<ToastState>) => {
  state = { ...state, ...change };
  if (state.items.length === 0) state = { items: state.items, blocked: state.blocked };
  for (const listener of listeners) listener();
};
/** A new key gives a new element, so the same words are read a second time too. */
const say = ({ title, message, status }: ToastOptions): Partial<ToastState> => {
  const words = { key: ++count, text: [title, message].filter(Boolean).join(". ") };
  return status === "danger" ? { urgent: words, polite: undefined } : { polite: words, urgent: undefined };
};

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const getState = () => state;
export const getServerState = () => EMPTY;

/** Shows a toast, or changes the one with the same `id`. Returns the id. */
export function toast(options: ToastOptions): string {
  const id = options.id ?? `toast-${++count}`;
  const old = state.items.find((item) => item.id === id && !item.leaving);
  const items = old
    ? state.items.map((item) => (item === old ? { ...options, id, key: old.key, version: old.version + 1, leaving: false, waiting: old.waiting } : item))
    : [
        { ...options, id, key: ++count, version: 0, leaving: false, waiting: state.blocked },
        // Behind a dialog only the latest one waits.
        ...state.items.filter((item) => !(state.blocked && item.waiting)),
      ];
  set({ items, ...(state.blocked ? {} : say(options)) });
  return id;
}

/** Lets it leave. */
export function closeToast(id: string) {
  if (!state.items.some((item) => item.id === id && !item.leaving)) return;
  set({ items: state.items.map((item) => (item.id === id ? { ...item, leaving: true } : item)) });
}

/** It has left. */
export const removeToast = (key: number) => set({ items: state.items.filter((item) => item.key !== key) });

export function setBlocked(blocked: boolean) {
  if (blocked === state.blocked) return;
  const news = blocked ? undefined : state.items.find((item) => item.waiting && !item.leaving);
  set({ blocked, items: state.items.map((item) => (item.waiting ? { ...item, waiting: false } : item)), ...(news && say(news)) });
}

/** For tests. */
export const resetToasts = () => {
  state = EMPTY;
  set({});
};
