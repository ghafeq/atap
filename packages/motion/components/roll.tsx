"use client";

import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AroundUpdate } from "./around-update.tsx";
import {
  type CharSlot,
  changeChars,
  changeSlot,
  dropLeaving,
  firstSlots,
  type LeavingPart,
  type Part,
  type Slot,
} from "./roll-state.ts";
import type { RollDigitsProps, RollItemProps, RollProps } from "./roll.types.ts";
import "./roll.css";

export type { RollDigitsProps, RollDirection, RollItemProps, RollProps } from "./roll.types.ts";

/** Shows that a value in one place was replaced. CSS does all the motion. */
export function Roll(props: RollProps) {
  return props.variant === "digits" ? <RollDigits {...props} /> : <RollItem {...props} />;
}

function RollDigits({ value, direction, align = "end", transition = "roll" }: RollDigitsProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [view, setView] = useState(() => {
    const slots = firstSlots(value, align);
    return { value, slots, count: slots.length, animate: false, passed: [] as string[] };
  });

  if (view.value !== value) {
    let count = view.count;
    // A value that is still on its way out turns back, even with `none`.
    const animate = transition === "roll" || view.passed.includes(value);
    const slots = changeChars(view.slots, value, align, {
      direction,
      animate,
      newId: () => count++,
    });
    setView({ value, slots, count, animate, passed: animate ? [...view.passed, view.value] : [] });
  }

  useWhenStill(root, view.value, view.passed.length > 0, () =>
    setView((now) => (now.value === view.value ? { ...now, passed: [] } : now)),
  );

  useLeavingCleanup(root, view.slots, (id) =>
    setView((now) => ({
      ...now,
      slots: now.slots
        .map((slot): CharSlot => ({ key: slot.key, ...dropLeaving(slot, id) }))
        .filter((slot) => slot.current || slot.leaving.length > 0),
    })),
  );

  return (
    <span ref={root} className="motion-roll" data-roll-transition={view.animate ? "roll" : "none"}>
      <span className="motion-roll-text">{value}</span>
      <AroundUpdate version={value} before={() => measureGlide(root.current)}>
        <span className="motion-roll-chars" aria-hidden="true">
          {view.slots.map((slot) => (
            <span key={slot.key} className="motion-roll-place" data-place={slot.key}>
              {partsOf(slot).map((part) => (
                <span key={part.id} className="motion-roll-char" {...partData(part)}>
                  {part.content}
                </span>
              ))}
            </span>
          ))}
        </span>
      </AroundUpdate>
    </span>
  );
}

interface Item {
  readonly key: string;
  readonly node: ReactNode;
}

function RollItem({ itemKey, children, direction, transition = "roll" }: RollItemProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [view, setView] = useState(() => ({
    item: { key: itemKey, node: children } as Item,
    slot: {
      current: { id: 0, content: { key: itemKey, node: children }, entered: null },
      leaving: [],
    } as Slot<Item>,
    count: 1,
    animate: false,
  }));

  // Children are kept too, because the old item must still show while it leaves.
  if (view.item.key !== itemKey || view.item.node !== children) {
    const item: Item = { key: itemKey, node: children };
    let count = view.count;
    // New content for the same item changes nothing here. An item that is still
    // on its way out turns back, even with `none`.
    const animate =
      view.item.key === itemKey
        ? view.animate
        : transition === "roll" || view.slot.leaving.some((part) => part.content.key === itemKey);
    const slot = changeSlot(view.slot, item, {
      direction,
      animate,
      maxLeaving: Number.POSITIVE_INFINITY,
      isSame: (a, b) => a.key === b.key,
      newId: () => count++,
    });
    setView({ item, slot, count, animate });
  }

  useLeavingCleanup(root, view.slot, (id) =>
    setView((now) => ({ ...now, slot: dropLeaving(now.slot, id) })),
  );

  return (
    <AroundUpdate version={itemKey} before={() => measureWheel(root.current)}>
      <span ref={root} className="motion-roll-window" data-roll-transition={view.animate ? "roll" : "none"}>
        {partsOf(view.slot).map((part) => (
          <span
            key={part.id}
            className="motion-roll-item"
            aria-hidden={isLeaving(part) || undefined}
            inert={isLeaving(part)}
            {...partData(part)}
          >
            {part.content.node}
          </span>
        ))}
      </span>
    </AroundUpdate>
  );
}

const isLeaving = <T,>(part: Part<T> | LeavingPart<T>): part is LeavingPart<T> => "leaving" in part;

/**
 * Always in the order they were made. If React moved an element in the page,
 * the browser would restart its motion instead of turning it back.
 */
const partsOf = <T,>(slot: Slot<T>): (Part<T> | LeavingPart<T>)[] =>
  (slot.current ? [...slot.leaving, slot.current] : [...slot.leaving]).sort((a, b) => a.id - b.id);

const partData = <T,>(part: Part<T> | LeavingPart<T>) => ({
  "data-part": part.id,
  "data-entered": part.entered ?? undefined,
  "data-leaving": isLeaving(part) ? part.leaving : undefined,
});

/** Removes each leaving part when its own CSS transitions have ended. */
function useLeavingCleanup(
  root: RefObject<HTMLElement | null>,
  view: unknown,
  drop: (id: number) => void,
) {
  useEffect(() => {
    let stopped = false;
    for (const element of root.current?.querySelectorAll<HTMLElement>("[data-leaving]") ?? []) {
      const id = Number(element.dataset.part);
      const running = element.getAnimations?.().map((animation) => animation.finished) ?? [];
      void Promise.allSettled(running).then(() => {
        if (!stopped) drop(id);
      });
    }
    return () => {
      stopped = true;
    };
    // `drop` only uses a state setter, so it does not need to be watched.
  }, [root, view]);
}

/**
 * Calls back when every character and place is at rest.
 *
 * A layout effect, because a change midway cancels the old transitions, and
 * that also ends the wait. The old wait must be stopped before that happens.
 */
function useWhenStill(
  root: RefObject<HTMLElement | null>,
  version: string,
  watching: boolean,
  callback: () => void,
) {
  useLayoutEffect(() => {
    if (!watching) return;
    let stopped = false;
    const parts = root.current?.querySelectorAll(".motion-roll-place, .motion-roll-char") ?? [];
    const running = [...parts].flatMap((part) =>
      (part.getAnimations?.() ?? []).map((animation) => animation.finished),
    );
    void Promise.allSettled(running).then(() => {
      if (!stopped) callback();
    });
    return () => {
      stopped = true;
    };
    // `callback` only uses a state setter, so it does not need to be watched.
  }, [root, version, watching]);
}

const placesIn = (root: HTMLElement) => root.querySelectorAll<HTMLElement>("[data-place]");

/** Kept places start from where they are on screen now, then CSS glides them home. */
function measureGlide(root: HTMLElement | null) {
  if (!root) return;
  const before = new Map<string | undefined, number>();
  for (const place of placesIn(root)) {
    before.set(place.dataset.place, place.getBoundingClientRect().left);
  }
  return () => {
    const places = [...placesIn(root)].filter((place) => before.has(place.dataset.place));
    for (const place of places) {
      place.style.transition = "none";
      place.style.translate = "0";
    }
    const shifts = places.map(
      (place) => (before.get(place.dataset.place) ?? 0) - place.getBoundingClientRect().left,
    );
    places.forEach((place, i) => {
      place.style.translate = `${shifts[i]}px`;
    });
    void root.offsetWidth; // Makes the browser take the start position.
    for (const place of places) {
      place.style.transition = "";
      place.style.translate = "";
    }
  };
}

/** A new item starts one full height from where the old one is now, not from rest. */
function measureWheel(root: HTMLElement | null) {
  const old = root?.querySelector<HTMLElement>(".motion-roll-item:not([data-leaving])");
  if (!root || !old) return;
  const { top, height } = old.getBoundingClientRect();
  const turned = height > 0 ? (top - root.getBoundingClientRect().top) / height : 0;
  return () => {
    const item = root.querySelector<HTMLElement>(".motion-roll-item:not([data-leaving])");
    if (!item || item === old || !item.dataset.entered) return;
    const step = item.dataset.entered === "up" ? 1 : -1;
    item.style.setProperty("--roll-from", `${(turned + step) * 100}%`);
  };
}
