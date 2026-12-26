"use client";

import { useLayoutEffect, useRef } from "react";

interface CaretProps {
  /** The box it stands in. */
  index: number;
  shown: boolean;
  /** Typing moves it on, and removing moves it back. The arrow keys put it there at once. */
  glides?: "on" | "back";
}

/** One cursor for all boxes, so it can glide from one to the next. Only drawn. For use inside OtpInput only. */
export function Caret({ index, shown, glides }: CaretProps) {
  const caret = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    // Not a ref of the parent: that one is only set after this effect.
    const box = caret.current?.parentElement;
    if (!box) return;
    const measure = () => {
      const cell = box.querySelectorAll<HTMLElement>(".otp-cell")[index];
      if (!cell) return;
      box.style.setProperty("--otp-caret-x", `${cell.offsetLeft + cell.offsetWidth / 2}px`);
      box.style.setProperty("--otp-caret-y", `${cell.offsetTop + cell.offsetHeight / 2}px`);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [index]);
  return (
    <span ref={caret} className="otp-caret" data-shown={shown || undefined} data-glides={glides}>
      {/* A new one in each box, so it never blinks away on its way. */}
      <span key={index} />
    </span>
  );
}
