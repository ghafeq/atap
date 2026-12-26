import { useCallback, useEffect, useRef, useState } from "react";
import type { RevealOrigin, RevealProps } from "@design-system/motion/reveal";

const REPEATS = 10;
/** A rest between plays, so each one can be seen. Not part of the motion. */
const REST = 500;
const CENTER: RevealOrigin = { x: 0.5, y: 0.5 };

/** In milliseconds, at the chosen speed. Only the test buttons need it. */
export interface RevealTimes {
  open: number;
  close: number;
  /** When about half of the new scene shows. */
  halfway: number;
}

interface View {
  revealed: boolean;
  transition: NonNullable<RevealProps["transition"]>;
  origin: RevealOrigin;
}

/**
 * This is the interaction side. It decides which scene shows, where it opens
 * from, and when to cancel. Reveal only reads the result, and knows by itself
 * if it is still moving.
 */
export function useRevealDemo(times: RevealTimes) {
  const [view, setView] = useState<View>({ revealed: false, transition: "reveal", origin: CENTER });
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const open = (origin: RevealOrigin) => setView({ revealed: true, transition: "reveal", origin });
  const close = (transition: View["transition"] = "reveal") =>
    setView((old) => ({ ...old, revealed: false, transition }));

  /** Ends a repeat or a cancel test. The view stays as it is. */
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setRound(0);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (origin: RevealOrigin = CENTER) => {
    stop();
    open(origin);
  };

  const hide = () => {
    stop();
    close();
  };

  /** A test starts from the first scene, so go back to it first. */
  const fromStart = (next: () => void) => {
    stop();
    if (view.revealed) close();
    timer.current = setTimeout(next, view.revealed ? times.close + REST : 0);
  };

  const repeat = () => {
    const play = (count: number) => {
      setRound(count);
      open(CENTER);
      timer.current = setTimeout(() => {
        close();
        timer.current = setTimeout(
          () => (count === REPEATS ? setRound(0) : play(count + 1)),
          times.close + REST,
        );
      }, times.open + REST);
    };
    fromStart(() => play(1));
    setRound(1);
  };

  const cancelMidway = () => {
    fromStart(() => {
      open(CENTER);
      timer.current = setTimeout(close, times.halfway);
    });
  };

  /** Back to the first scene at once. If Reveal is still moving, it turns back instead. */
  const escape = () => {
    stop();
    close("none");
  };

  return { ...view, round, repeats: REPEATS, show, hide, stop, repeat, cancelMidway, escape };
}
