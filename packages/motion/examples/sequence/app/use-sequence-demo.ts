import { useCallback, useEffect, useRef, useState } from "react";
import type { SequenceProps } from "@design-system/motion/sequence";

const REPEATS = 10;
/** A rest between plays, so each one can be seen. Not part of the motion. */
const REST = 600;

/** How long Sequence takes each way, in milliseconds, at the chosen speed. */
export interface SequenceTimes {
  enter: number;
  exit: number;
}

/**
 * This is the interaction side. It decides when the work is done and when to cancel.
 * Sequence only reads the result.
 */
export function useSequenceDemo({ enter, exit }: SequenceTimes) {
  const [view, setView] = useState<Required<Pick<SequenceProps, "done" | "transition">>>({
    done: false,
    transition: "sequence",
  });
  const [round, setRound] = useState(0);
  const now = useRef({ done: false, changedAt: -Infinity });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const change = useCallback((done: boolean, transition: "sequence" | "none" = "sequence") => {
    now.current = { done, changedAt: performance.now() };
    setView({ done, transition });
  }, []);

  const elapsed = () => performance.now() - now.current.changedAt;

  /** Ends a repeat or a cancel test. The view stays as it is. */
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setRound(0);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  /** Back to the start. Sequence turns back if it is still moving, and is instant if not. */
  const reset = () => {
    stop();
    if (now.current.done) change(false, "none");
  };

  const toggle = () => {
    stop();
    change(!now.current.done);
  };

  /** Runs `next` from the start, with nothing still moving. */
  const fromStart = (next: () => void) => {
    stop();
    if (now.current.done) change(false);
    const left = exit - elapsed();
    timer.current = setTimeout(next, left > 0 ? left + REST : 0);
  };

  const repeat = () => {
    const play = (count: number) => {
      setRound(count);
      change(true);
      timer.current = setTimeout(() => {
        if (count === REPEATS) return setRound(0);
        change(false);
        timer.current = setTimeout(() => play(count + 1), exit + REST);
      }, enter + REST);
    };
    fromStart(() => play(1));
    setRound(1);
  };

  const cancelMidway = () => {
    fromStart(() => {
      change(true);
      timer.current = setTimeout(() => change(false), enter / 2);
    });
  };

  return { ...view, round, repeats: REPEATS, toggle, repeat, cancelMidway, reset, stop };
}
