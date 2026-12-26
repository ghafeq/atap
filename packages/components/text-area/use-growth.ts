import { type RefObject, useEffect, useLayoutEffect } from "react";

/**
 * The place of the text follows a copy of it. The text itself is always whole, and the place opens over it, so nothing
 * jumps while people type.
 */
export function useGrowth(copy: RefObject<HTMLElement | null>, text: string, on: boolean) {
  // Before the next picture, or the new line would show too late.
  useLayoutEffect(() => {
    // The last line counts too when it is empty.
    if (copy.current) copy.current.textContent = `${text}\u200b`;
  }, [copy, text]);
  useEffect(() => {
    const element = copy.current;
    const place = element?.parentElement;
    if (!on || !element || !place || typeof ResizeObserver === "undefined") return;
    let width = 0;
    const observer = new ResizeObserver(() => {
      // Another width is another screen, and not something people typed: no motion.
      place.toggleAttribute("data-moves", width === element.offsetWidth);
      width = element.offsetWidth;
      place.style.height = `${element.offsetHeight}px`;
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      place.style.height = "";
      place.removeAttribute("data-moves");
    };
  }, [copy, on]);
}
