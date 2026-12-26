"use client";

import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { AroundUpdate } from "./around-update.tsx";
import { DustEngine } from "./dust-engine.ts";
import { isMoving } from "./is-moving.ts";
import type { RevealDustProps, RevealProps, RevealWipeProps } from "./reveal.types.ts";
import "./reveal.css";

export type {
  RevealDustProps,
  RevealOrigin,
  RevealProps,
  RevealWipeProps,
} from "./reveal.types.ts";

/** Shows that one full scene gives way to another. */
export function Reveal(props: RevealProps) {
  return props.variant === "wipe" ? <Wipe {...props} /> : <Dust {...props} />;
}

const CENTER = { x: 0.5, y: 0.5 };

function Wipe({ children, from, revealed, origin = CENTER, transition, className }: RevealWipeProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  /** Still moving? Then the CSS turns back from here, to the same origin. */
  const noteInterruption = () => {
    const root = rootRef.current;
    if (!root) return undefined;
    const moving = isMoving(root.children);
    root.toggleAttribute("data-interrupted", moving);
    for (const axis of ["x", "y"]) {
      const held = `--reveal-held-${axis}`;
      if (!moving) root.style.removeProperty(held);
      else if (!root.style.getPropertyValue(held)) {
        root.style.setProperty(held, root.style.getPropertyValue(`--reveal-${axis}`));
      }
    }
    return undefined;
  };

  return (
    <AroundUpdate
      version={`${revealed} ${transition} ${origin.x} ${origin.y}`}
      before={noteInterruption}
    >
      <div
        ref={rootRef}
        className={join(className)}
        data-revealed={revealed}
        data-transition={transition}
        style={{ "--reveal-x": origin.x, "--reveal-y": origin.y } as CSSProperties}
      >
        <div className="motion-reveal-old" inert={revealed}>
          {from}
        </div>
        <div className="motion-reveal-new" inert={!revealed}>
          {children}
        </div>
      </div>
    </AroundUpdate>
  );
}

function Dust({ children, src, alt, revealed, transition, className }: RevealDustProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const engineRef = useRef<DustEngine | null>(null);
  const drawnRevealed = useRef(revealed);
  const fading = useRef(false);

  /** Still moving? Then it turns back from here, in the canvas or in the CSS. */
  const noteInterruption = () => {
    const cover = coverRef.current;
    if (!cover) return undefined;
    fading.current = isMoving([cover]);
    const moving = fading.current || cover.dataset.dust === "canvas";
    rootRef.current?.toggleAttribute("data-interrupted", moving);
    return undefined;
  };

  useLayoutEffect(() => {
    if (!coverRef.current || !imageRef.current) return;
    const engine = new DustEngine(coverRef.current, imageRef.current);
    engine.load(src);
    engineRef.current = engine;
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [src]);

  useLayoutEffect(() => {
    if (drawnRevealed.current === revealed) return;
    drawnRevealed.current = revealed;
    engineRef.current?.change(revealed, transition !== "none" && !fading.current);
    // Only `revealed` starts motion. `transition` is read at that moment.
  }, [revealed]);

  return (
    <AroundUpdate version={`${revealed} ${transition}`} before={noteInterruption}>
      <div
        ref={rootRef}
        className={join(className)}
        data-revealed={revealed}
        data-transition={transition}
      >
        <div className="motion-reveal-scene" inert={!revealed}>
          {children}
        </div>
        <div ref={coverRef} className="motion-reveal-cover" inert={revealed}>
          <img ref={imageRef} src={src} alt={alt} />
        </div>
      </div>
    </AroundUpdate>
  );
}

const join = (className?: string) => (className ? `motion-reveal ${className}` : "motion-reveal");
