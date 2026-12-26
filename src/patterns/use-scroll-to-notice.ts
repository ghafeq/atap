import { type RefObject, useEffect, useRef } from "react";

/**
 * Brings a notice into view when it appears. The button that caused it is in the footer, and on a long page the notice is not.
 * Put the ref around its AlertSlot. The focus stays on the button.
 */
export function useScrollToNotice(shown: boolean): RefObject<HTMLDivElement | null> {
  const place = useRef<HTMLDivElement>(null);
  const wasShown = useRef(shown);

  useEffect(() => {
    if (wasShown.current === shown) return;
    wasShown.current = shown;
    const element = place.current;
    if (!shown || !element) return;
    let stale = false;
    // The slot is as high as its alert only when it has opened.
    const opening = element.getAnimations({ subtree: true }).map((animation) => animation.finished);
    Promise.allSettled(opening).then(() => {
      if (stale) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    });
    return () => {
      stale = true;
    };
  }, [shown]);

  return place;
}
