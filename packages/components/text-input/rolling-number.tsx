import { useEffect, useRef } from "react";
import { Roll, type RollDirection } from "../../motion/components/roll.tsx";

interface RollingNumberProps {
  /** The number as the field shows it. */
  text: string;
  /** The decimal sign. */
  point: string;
  /** Which way it just went. Nothing: it stands still, and only the field itself shows. */
  going?: RollDirection;
  onDone: () => void;
}

/**
 * The digits of an input cannot move one by one. So while a number changes, this copy lies on top and moves, and the
 * text of the input is see-through. The input stays the real one: people can type at any moment.
 */
export function RollingNumber({ text, point, going, onDone }: RollingNumberProps) {
  const root = useRef<HTMLSpanElement>(null);
  const last = useRef<RollDirection>("up");
  if (going) last.current = going;

  useEffect(() => {
    if (!going) return;
    const running = root.current?.getAnimations?.({ subtree: true }) ?? [];
    if (running.length === 0) return onDone();
    let stopped = false;
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (!stopped) onDone();
    });
    return () => { stopped = true; };
    // `onDone` only sets a state, so it does not need to be watched.
  }, [going, text]);

  const shared = { variant: "digits", direction: going ?? last.current, transition: going ? "roll" : "none" } as const;
  const [whole = "", ...rest] = text.split(point);
  return (
    <span ref={root} className="text-input-roll" data-going={going}>
      {/* Two parts, because from 2.5 to 2.25 the digits line up at the decimal sign, and not at the end. */}
      <Roll {...shared} value={whole} align="end" />
      <Roll {...shared} value={rest.map((part) => point + part).join("")} align="start" />
    </span>
  );
}
