"use client";

import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { AroundUpdate } from "./around-update.tsx";
import { prefersReducedMotion } from "./page-settings.ts";
import type { SequenceProps, SequenceRevealProps, SequenceSuccessProps } from "./sequence.types.ts";
import "./sequence.css";

export type {
  SequenceProps,
  SequenceRevealProps,
  SequenceSuccessProps,
} from "./sequence.types.ts";

/** Shows that something finished, in a set order. CSS does all the motion. */
export function Sequence(props: SequenceProps) {
  return props.variant === "success" ? <Success {...props} /> : <Reveal {...props} />;
}

/** `none`: not shown. `playing`: the steps run. `still`: shown with no steps. */
type Entrance = "none" | "playing" | "still";

function Success({ done, badge, message, sweep, transition, className }: SequenceSuccessProps) {
  const root = useRef<HTMLDivElement>(null);
  const animate = transition !== "none";
  const [view, setView] = useState<{ done: boolean; entrance: Entrance; moving: boolean }>(() => ({
    done,
    entrance: done ? (animate ? "playing" : "still") : "none",
    moving: done && animate,
  }));

  // `transition` is read only when `done` changes, so changing it plays nothing.
  if (view.done !== done) {
    let { entrance } = view;
    // Midway it turns back from where it is, even with `none`.
    const moving = animate || view.moving;
    if (!moving) entrance = done ? "still" : "none";
    else if (done && entrance === "none") entrance = "playing";
    setView({ done, entrance, moving });
  }

  // Once it has faded, the next time starts from the first step again.
  useWhenStill(root, successParts, view.moving, view, () =>
    setView((now) => ({ ...now, entrance: now.done ? now.entrance : "none", moving: false })),
  );

  return (
    <div
      ref={root}
      className={join("motion-sequence-success", className)}
      data-done={done}
      data-entrance={view.entrance}
      inert={!done}
    >
      <div className="motion-sequence-badge">
        {badge}
        <svg className="motion-sequence-tick" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 12.5 10.5 16 17 8.5" pathLength={1} />
        </svg>
        {sweep && <div className="motion-sequence-sweep" aria-hidden="true" />}
      </div>
      <div className="motion-sequence-message">{message}</div>
    </div>
  );
}

function Reveal({ done, object, waiting, details, transition, className }: SequenceRevealProps) {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(() => ({
    done,
    animate: done && transition !== "none",
    moving: done && transition !== "none",
    settled: true,
  }));

  if (view.done !== done) {
    // Midway it turns back from where it is, even with `none`.
    const animate = transition !== "none" || view.moving;
    setView({ done, animate, moving: animate, settled: !animate });
  }

  // The old text leaves the page only after its fade.
  useWhenStill(root, revealParts, view.moving, view, () =>
    setView((now) => ({ ...now, moving: false, settled: true })),
  );

  return (
    <AroundUpdate version={String(done)} before={() => measureReveal(root.current)}>
      <div
        ref={root}
        className={join("motion-sequence-reveal", className)}
        data-animate={view.animate}
      >
        <div className="motion-sequence-object">{object}</div>
        {(!done || !view.settled) && (
          <div
            key="waiting"
            className="motion-sequence-waiting"
            data-leaving={done || undefined}
            inert={done}
          >
            {waiting}
          </div>
        )}
        {(done || !view.settled) && (
          <div
            key="details"
            className="motion-sequence-details"
            data-leaving={!done || undefined}
            inert={!done}
          >
            {details}
          </div>
        )}
      </div>
    </AroundUpdate>
  );
}

const join = (own: string, className?: string) => (className ? `${own} ${className}` : own);

/*
 * Only our own parts, because the content may have motion of its own.
 * With reduced motion nobody sees the sweep, so it does not count.
 */
const successParts = (root: HTMLElement) => {
  const parts: Element[] = [root, ...root.children];
  parts.push(...root.querySelectorAll(":scope > .motion-sequence-badge > .motion-sequence-tick"));
  const sweep = root.querySelector(":scope > .motion-sequence-badge > .motion-sequence-sweep");
  const running = parts.flatMap((part) => part.getAnimations?.() ?? []);
  // The sweep is a pseudo-element, so it is only found with `subtree`.
  return sweep && !prefersReducedMotion(root)
    ? [...running, ...(sweep.getAnimations?.({ subtree: true }) ?? [])]
    : running;
};

const revealParts = (root: HTMLElement) =>
  [root, ...root.children].flatMap((part) => part.getAnimations?.() ?? []);

/**
 * Calls back when our own parts have finished their motion.
 *
 * A layout effect, because a change midway cancels the old transitions, and
 * that also ends the wait. The old wait must be stopped before that happens.
 */
function useWhenStill(
  root: RefObject<HTMLElement | null>,
  runningIn: (root: HTMLElement) => Animation[],
  watching: boolean,
  view: unknown,
  callback: () => void,
) {
  useLayoutEffect(() => {
    const element = root.current;
    if (!watching || !element) return;
    let stopped = false;
    const running = runningIn(element)
      .filter((animation) => animation.playState !== "paused")
      .map((animation) => animation.finished);
    void Promise.allSettled(running).then(() => {
      if (!stopped) callback();
    });
    return () => {
      stopped = true;
    };
    // `callback` only uses a state setter, so it does not need to be watched.
  }, [root, runningIn, watching, view]);
}

/** Runs just before the page changes. What it returns runs just after. */
function measureReveal(root: HTMLElement | null) {
  const object = root?.querySelector<HTMLElement>(":scope > .motion-sequence-object");
  if (!root || !object) return;
  const texts = () =>
    root.querySelectorAll<HTMLElement>(
      ":scope > :is(.motion-sequence-waiting, .motion-sequence-details)",
    );
  const objectBefore = object.getBoundingClientRect();
  const textsBefore = new Map([...texts()].map((text) => [text, text.getBoundingClientRect()]));

  return () => {
    for (const text of texts()) {
      const before = textsBefore.get(text);
      const leaving = text.dataset.leaving !== undefined && before;
      text.style.width = leaving ? `${before.width}px` : "";
      text.style.left = leaving ? "0" : "";
      text.style.top = leaving ? "0" : "";
      if (!leaving) continue;
      const now = text.getBoundingClientRect();
      text.style.left = `${before.left - now.left}px`;
      text.style.top = `${before.top - now.top}px`;
    }

    object.style.transition = "none";
    object.style.translate = "0";
    const now = object.getBoundingClientRect();
    const x = objectBefore.left - now.left;
    const y = objectBefore.top - now.top;
    if (root.dataset.animate === "true" && Math.hypot(x, y) > 0) {
      if (prefersReducedMotion(root)) object.style.opacity = "0";
      else object.style.translate = `${x}px ${y}px`;
      void object.offsetWidth; // Makes the browser take the start position.
    }
    object.style.transition = "";
    object.style.translate = "";
    object.style.opacity = "";
  };
}
