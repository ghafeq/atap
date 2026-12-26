import { useCallback, useEffect, useRef, useState } from "react";
import type { RollDirection } from "@design-system/motion/roll";

const REPEATS = 10;
/** A rest between plays, so each one can be seen. Not part of the motion. */
const REST = 400;

interface View {
  index: number;
  direction: RollDirection;
  transition: "roll" | "none";
}

/**
 * This is the interaction side. It decides the value, the direction and when to cancel.
 * Roll only reads the result. `time` is how long one change takes, in milliseconds.
 * It only paces "Repeat" and "Cancel midway".
 */
export function useRollDemo(count: number, time: number) {
  const [view, setView] = useState<View>({ index: 1, direction: "up", transition: "roll" });
  const [round, setRound] = useState(0);
  const now = useRef({ index: 1, from: 1 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const goTo = useCallback((index: number, transition: View["transition"] = "roll") => {
    const from = now.current.index;
    if (index === from) return;
    now.current = { index, from };
    setView({ index, direction: index > from ? "up" : "down", transition });
  }, []);

  /** Ends a repeat or a cancel test. The value stays as it is. */
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setRound(0);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  /** Arrow keys are pressed often, so they pass `none`. */
  const step = (by: 1 | -1, transition: View["transition"] = "roll") => {
    stop();
    goTo(Math.min(count - 1, Math.max(0, now.current.index + by)), transition);
  };

  /** Escape puts the old value back. Roll turns back if it is still moving, and is instant if not. */
  const cancel = useCallback(() => {
    stop();
    goTo(now.current.from, "none");
    now.current.from = now.current.index; // Once is enough. A second Escape changes nothing.
  }, [goTo, stop]);

  /** Walks up to the last value and back down. */
  const repeat = () => {
    stop();
    let by = 1;
    const play = (done: number) => {
      if (done === REPEATS) return setRound(0);
      const { index } = now.current;
      if (index + by < 0 || index + by >= count) by = -by;
      setRound(done + 1);
      goTo(index + by);
      timer.current = setTimeout(() => play(done + 1), time + REST);
    };
    play(0);
  };

  const cancelMidway = () => {
    stop();
    const { index } = now.current;
    goTo(index + 1 < count ? index + 1 : index - 1);
    timer.current = setTimeout(() => goTo(index), time / 2);
  };

  return { ...view, round, repeats: REPEATS, step, stop, repeat, cancel, cancelMidway };
}
