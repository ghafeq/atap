import { useCallback, useEffect, useRef, useState } from "react";

const REPEATS = 10;
/** How long the pretend work takes in a repeat or a cancel test. Not part of the motion. */
const WORK = 2000;
/** A rest between plays, so each one can be seen. */
const REST = 500;

type Work = "ready" | "working" | "done" | "cancelled";

/**
 * This is the interaction side. It owns the work, the cancel and the pause.
 * Loop only reads the result. `slowing` is how long the drift takes to stop.
 */
export function useLoopDemo(slowing: number) {
  const [work, setWork] = useState<Work>("ready");
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Ends a repeat or a cancel test. The work stays as it is. */
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setRound(0);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    stop();
    setWork("working");
  };

  const finish = () => {
    stop();
    setWork("done");
  };

  const cancel = () => {
    stop();
    setWork((now) => (now === "working" ? "cancelled" : now));
  };

  const repeat = () => {
    const play = (count: number) => {
      setRound(count);
      setWork("working");
      timer.current = setTimeout(() => {
        setWork("done");
        timer.current = setTimeout(
          () => (count === REPEATS ? setRound(0) : play(count + 1)),
          slowing + REST,
        );
      }, WORK);
    };
    stop();
    play(1);
  };

  const cancelMidway = () => {
    start();
    timer.current = setTimeout(cancel, WORK / 2);
  };

  /** Loop reads the speed when work starts, so a new speed starts the work again. */
  const restart = () => {
    stop();
    if (work !== "working") return;
    setWork("ready");
    timer.current = setTimeout(start, 0);
  };

  const togglePause = () => setPaused((now) => !now);

  return {
    work,
    paused,
    round,
    repeats: REPEATS,
    start,
    finish,
    cancel,
    stop,
    repeat,
    cancelMidway,
    restart,
    togglePause,
  };
}
