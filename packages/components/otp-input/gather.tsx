"use client";

import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { motionTime } from "../../motion/components/page-settings.ts";

/* A full code: the boxes run together into a StatusTag, which says what happens to the code. For use inside OtpInput only. */

/** `gathering` and `parting` are on the way. The real boxes only show while `apart`. */
export type Phase = "apart" | "gathering" | "together" | "parting";

/** So timers follow reduced motion and slow playback. */
const time = (element: HTMLElement | null, name: string) => (element ? motionTime(element, name) : 0);

/** Follows what the field wants to show, and can turn around at any moment. It waits until the size of the tag is `known`. */
export function usePhase(row: RefObject<HTMLElement | null>, wanted: boolean, wrong: boolean, known: boolean): { phase: Phase; moved: boolean } {
  const [phase, setPhase] = useState<Phase>(wanted ? "together" : "apart");
  /** What a page shows from the start must not move. */
  const [moved, setMoved] = useState(false);
  useLayoutEffect(() => {
    if (!known) return;
    const go = (next: Phase, after: number) => {
      const timer = setTimeout(() => setPhase(next), after);
      return () => clearTimeout(timer);
    };
    const now = (next: Phase) => { setMoved(true); setPhase(next); };
    const move = time(row.current, "move");
    // 1.5: the wave through the boxes. The CSS waits as long.
    const gathered = () => go("together", 2.5 * move);
    if (wanted) {
      if (phase === "gathering") return gathered();
      if (phase !== "together") now("gathering");
      return;
    }
    // A wrong code: first the tag says so, then the boxes come back to be changed.
    if (phase === "gathering") return wrong ? gathered() : now("parting");
    if (phase === "together") return wrong ? go("parting", time(row.current, "bounce")) : now("parting");
    if (phase === "parting") return go("apart", move);
  }, [row, wanted, wrong, known, phase]);
  return { phase, moved };
}

interface GatherProps {
  /** For the filter. Unique on the page. */
  id: string;
  length: number;
  /** What the tag says, which decides how wide it is. */
  words?: string;
  wrong: boolean;
  /** Tells whether the tag fits in the place of the boxes. If not, they stay, and it shows below them. */
  onFit: (words: string | undefined, fits: boolean) => void;
}

/** The drops. Only drawn. They end as large as the tag, which then takes their place. */
export function Gather({ id, length, words, wrong, onFit }: GatherProps) {
  const drops = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    // Not a ref of the parent: that one is only set after this effect.
    const box = drops.current?.parentElement;
    const ruler = box?.parentElement?.querySelector<HTMLElement>(".otp-ruler > .status-tag");
    if (!box) return;
    const measure = () => {
      const all = drops.current?.querySelectorAll<HTMLElement>(".otp-drop");
      const set = (element: HTMLElement | undefined, name: string, value: number) => element?.style.setProperty(name, `${value}px`);
      box.querySelectorAll<HTMLElement>(".otp-cell").forEach((cell, index) => {
        const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = cell;
        const drop = all?.[index];
        for (const element of [cell, drop]) {
          element?.style.setProperty("--otp-turn", `${index / Math.max(length - 1, 1)}`);
          set(element, "--otp-x", box.clientWidth / 2 - x - width / 2);
          set(element, "--otp-y", box.clientHeight / 2 - y - height / 2);
        }
        set(drop, "left", x); set(drop, "top", y); set(drop, "width", width); set(drop, "height", height);
        // Behind the tag, so nothing sticks out.
        drop?.style.setProperty("--otp-small", `${ruler && height ? (0.9 * ruler.offsetHeight) / height : 1}`);
      });
      if (!ruler) return;
      set(box, "--otp-tag-width", ruler.offsetWidth);
      set(box, "--otp-tag-height", ruler.offsetHeight);
      onFit(words, ruler.offsetWidth <= box.clientWidth);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [length, words, onFit]);

  const goo = `${id}-goo`;
  return (
    <>
      {/* Melts shapes that are close, then draws one edge around the result. */}
      <svg className="otp-goo" aria-hidden="true" focusable="false">
        <filter id={goo} x="-10%" y="-50%" width="120%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 24 -12" result="shape" />
          <feMorphology in="shape" operator="erode" radius={wrong ? 2 : 1} result="inside" />
          <feFlood className="otp-goo-edge" data-wrong={wrong || undefined} />
          <feComposite in2="shape" operator="in" result="edge" />
          <feFlood className="otp-goo-fill" />
          <feComposite in2="inside" operator="in" result="fill" />
          <feMerge><feMergeNode in="edge" /><feMergeNode in="fill" /></feMerge>
        </filter>
      </svg>
      <span ref={drops} className="otp-drops" style={{ filter: `url("#${goo}")` }}>
        {Array.from({ length }, (_, index) => <span key={index} className="otp-drop" />)}
        <span className="otp-drop-tag" />
      </span>
    </>
  );
}
