import { type MouseEvent, type PointerEvent, type RefObject, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { isMoving } from "../../motion/components/is-moving.ts";
import { useModal } from "../../motion/interaction/use-modal.ts";

/* What Dialog and Drawer share: a layer on top of the page. Not for use outside our components. */

interface LayerOptions<Content> {
  open: boolean;
  onClose: () => void;
  closeOnOutsidePress: boolean;
  /** What it shows. It keeps the last of it while it leaves, because the page may have forgotten it by then. */
  content: Content;
  /** Looks for what gets the focus when it opens. Default: the panel itself. */
  first: (panel: HTMLElement | null) => HTMLElement | null | undefined;
  returnTo?: RefObject<HTMLElement | null> | undefined;
  /** For a panel that something else than CSS is moving away: resolves when it is gone. */
  leaving?: () => Promise<unknown> | undefined;
}

export function useLayer<Content>({ open, onClose, closeOnOutsidePress, content, first, returnTo, leaving }: LayerOptions<Content>) {
  const layer = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLElement | null>(null);
  const pressed = useRef<EventTarget | null>(null);
  const find = useRef(first);
  find.current = first;

  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const last = useRef(content);
  if (open) last.current = content;

  const parts = () => [layer.current, panel.current].filter((part) => part !== null);

  useLayoutEffect(() => {
    const self = layer.current;
    if (!self) return;
    if (open) {
      const active = document.activeElement;
      if (active instanceof HTMLElement && !self.contains(active)) before.current = active;
      delete self.dataset.still;
      if (!self.matches(":popover-open")) self.showPopover?.();
      return;
    }
    let stale = false;
    const end = () => { if (!stale) setPresent(false); };
    const moved = leaving?.();
    if (moved) moved.then(end);
    else {
      if (self.matches(":popover-open")) self.hidePopover();
      const animations = parts().flatMap((part) => part.getAnimations?.() ?? []);
      if (animations.length === 0) end();
      else Promise.allSettled(animations.map((animation) => animation.finished)).then(end);
    }
    return () => { stale = true; };
    // Only `open` starts or ends this.
  }, [open]);

  const focusFirst = useMemo(() => ({ get current() { return find.current(panel.current) ?? panel.current; } }), []);
  const back = useMemo(() => ({ get current() { return returnTo?.current ?? before.current; } }), [returnTo]);
  // The keyboard asks for no motion. On its way, it turns back from where it is.
  const onEscape = useCallback(() => {
    if (layer.current && !isMoving(parts())) layer.current.dataset.still = "";
    onClose();
  }, [onClose]);
  useModal({ open, dialog: panel, focusFirst, returnTo: back, onEscape });

  const leave = () => {
    delete layer.current?.dataset.still;
    onClose();
  };
  return {
    present,
    shown: last.current,
    leave,
    panel,
    layer: {
      ref: layer,
      popover: "manual" as const,
      onPointerDown: (event: PointerEvent) => { pressed.current = event.target; },
      // Both ends of the press are beside the panel. Selecting text and letting go outside does not close it.
      onClick: (event: MouseEvent) => {
        if (closeOnOutsidePress && event.target === layer.current && pressed.current === layer.current) leave();
      },
    },
  };
}
