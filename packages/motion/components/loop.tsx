"use client";

import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { LoopEngine } from "./loop-engine.ts";
import type { LoopProps } from "./loop.types.ts";
import "./loop.css";

export type { LoopProps } from "./loop.types.ts";

/** Shows that work is still going on. */
export function Loop({ active, paused = false, colors, children, className }: LoopProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<LoopEngine | null>(null);
  const running = active && !paused;
  const [first, second, third] = colors;

  useLayoutEffect(() => {
    if (!layerRef.current) return;
    const engine = new LoopEngine(layerRef.current);
    engineRef.current = engine;
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  useLayoutEffect(() => engineRef.current?.readColors(), [first, second, third]);

  useLayoutEffect(() => engineRef.current?.setRunning(running), [running]);

  return (
    <div
      className={className ? `motion-loop ${className}` : "motion-loop"}
      data-running={running}
      style={
        {
          "--loop-color-1": first,
          "--loop-color-2": second,
          "--loop-color-3": third,
        } as CSSProperties
      }
    >
      <div ref={layerRef} className="motion-loop-color" aria-hidden="true" />
      {children}
    </div>
  );
}
