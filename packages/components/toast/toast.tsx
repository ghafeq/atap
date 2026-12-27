"use client";

import "../shared/bare.css";
import "../shared/overlay.css";
import "../shared/status.css";
import { type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent, type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "../button/button.tsx";
import { IconButton } from "../button/icon-button.tsx";
import { Icon } from "../icon/icon.tsx";
import { LoaderMark } from "../loader/loader-mark.tsx";
import { FlowWords } from "../shared/flow.tsx";
import "../shared/visually-hidden.css";
import { closeToast, getServerState, getState, removeToast, setBlocked, subscribe, type ToastItem } from "./toast-store.ts";
import { useSwipe } from "./use-swipe.ts";
import "./toast.css";

export { closeToast, toast, type ToastOptions } from "./toast-store.ts";

/** How long plain news stays. It starts again after every pause. */
const STAYS = 6000;
/** More than this wait behind the others. */
const SEEN = 3;

export interface ToasterProps {
  /** The name of the region. Default: "Notifications". */
  label?: string;
  /** The name of the close buttons. Default: "Close". */
  closeLabel?: string;
}

interface Size {
  width: number;
  height: number;
}

/** The place where toasts appear. Put one on the page, beside the content. Guide: toast.md */
export function Toaster({ label = "Notifications", closeLabel = "Close" }: ToasterProps) {
  const { items, blocked, polite, urgent } = useSyncExternalStore(subscribe, getState, getServerState);
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const cameFrom = useRef<HTMLElement | null>(null);
  const [sizes, setSizes] = useState<ReadonlyMap<number, Size>>(new Map());
  const [over, setOver] = useState(false);
  const [focused, setFocused] = useState(false);
  const away = usePageHidden();
  const showing = items.length > 0 && !blocked;

  useBlockedByDialog(root);

  const measure = useCallback(() => {
    const box = list.current;
    if (!box) return;
    const next = new Map<number, Size>();
    // For a moment each one is as wide as its own words, not as the pile.
    box.dataset.measures = "";
    for (const card of box.querySelectorAll<HTMLElement>(".toast-card")) {
      // Not the rectangle: that one is smaller while the toast stands behind another.
      next.set(Number(card.dataset.key), { width: card.offsetWidth, height: card.offsetHeight });
    }
    delete box.dataset.measures;
    setSizes((old) => {
      const same = old.size === next.size && [...next].every(([key, size]) => old.get(key)?.width === size.width && old.get(key)?.height === size.height);
      return same ? old : next;
    });
  }, []);

  // Before the first paint: into the browser's top layer, and then measured.
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    if (box.showPopover && box.matches(":popover-open") !== showing) {
      if (showing) box.showPopover();
      else box.hidePopover();
    }
    if (showing) measure();
  }, [items, showing, measure]);
  // The words can also wrap in another way later, such as on a turned phone.
  useEffect(() => {
    if (!showing || !list.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    for (const card of list.current.querySelectorAll(".toast-card")) observer.observe(card);
    return () => observer.disconnect();
  }, [items, showing, measure]);
  useEffect(() => {
    if (showing) return;
    setOver(false);
    setFocused(false);
  }, [showing]);

  const present = items.filter((item) => !item.leaving);
  const open = (over || focused) && present.length > 1;
  const paused = over || focused || away || blocked;
  const front = present[0] && sizes.get(present[0].key);
  // The pile has one width: that of its widest toast.
  const width = Math.max(0, ...present.slice(0, SEEN).map((item) => sizes.get(item.key)?.width ?? 0));
  const style = list.current && getComputedStyle(list.current);
  const gap = Number.parseFloat(style?.rowGap ?? "") || 0;
  const peek = Number.parseFloat(style?.columnGap ?? "") || 0;

  // Where each one stands: spread out in full, or behind the front one.
  const places = new Map<number, { index: number; up: number }>();
  let up = 0;
  present.forEach((item, index) => {
    places.set(item.key, { index, up: open ? up : Math.min(index, SEEN - 1) * peek });
    if (index < SEEN - 1) up += (sizes.get(item.key)?.height ?? 0) + gap;
  });
  const total = open
    ? present.slice(0, SEEN).reduce((sum, item) => sum + (sizes.get(item.key)?.height ?? 0) + gap, -gap)
    : (front?.height ?? 0);

  /** Focus that was in a toast goes to the next toast, or back to where it was. */
  const close = (item: ToastItem) => {
    const mine = list.current?.querySelector(`[data-toast="${item.key}"]`);
    if (mine?.contains(document.activeElement)) {
      const next = present.find((other) => other !== item);
      const target = next
        ? list.current?.querySelector<HTMLElement>(`[data-toast="${next.key}"] .toast-close`)
        : cameFrom.current?.isConnected ? cameFrom.current : null;
      if (next) mine.closest("ol")?.querySelector(`[data-toast="${next.key}"]`)?.removeAttribute("inert");
      target?.focus({ preventScroll: true });
    }
    closeToast(item.id);
  };

  const inside = (target: EventTarget | null) => target instanceof Node && (list.current?.contains(target) ?? false);
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    if (!inside(event.relatedTarget)) cameFrom.current = event.relatedTarget as HTMLElement | null;
    if (event.target.matches(":focus-visible")) setFocused(true);
  };
  const onBlur = (event: FocusEvent) => {
    if (!inside(event.relatedTarget)) setFocused(false);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const item = present.find((one) => list.current?.querySelector(`[data-toast="${one.key}"]`)?.contains(event.target as Node));
    if (!item) return;
    event.preventDefault();
    close(item);
  };
  // A finger has no hover: a tap opens the pile, and a tap beside it closes it.
  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" || (event.target as Element).closest("button")) return;
    setOver((was) => !was);
  };
  useEffect(() => {
    if (!over) return;
    const onDown = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse" && !inside(event.target)) setOver(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  });

  return (
    <section ref={root} aria-label={label}>
      <div role="status" className="visually-hidden">{polite && <span key={polite.key}>{polite.text}</span>}</div>
      <div role="alert" className="visually-hidden">{urgent && <span key={urgent.key}>{urgent.text}</span>}</div>
      <ol
        ref={list}
        role="list"
        popover="manual"
        className="bare toaster"
        data-open={open || undefined}
        style={{ "--toaster-height": `${total}px` } as CSSProperties}
        onPointerEnter={(event) => event.pointerType === "mouse" && setOver(true)}
        onPointerLeave={(event) => event.pointerType === "mouse" && setOver(false)}
        onPointerUp={onPointerUp}
        {...{ onFocus, onBlur, onKeyDown }}
      >
        {items.map((item) => (
          <Toast
            key={item.key}
            {...{ item, paused, closeLabel }}
            place={places.get(item.key)}
            width={width || undefined}
            // Behind another one, a toast takes its height, so only an even edge peeks out.
            height={(open || places.get(item.key)?.index === 0 || item.leaving ? sizes.get(item.key) : front)?.height}
            behind={!open && (places.get(item.key)?.index ?? 0) > 0}
            layer={items.length - items.indexOf(item)}
            onClose={() => close(item)}
          />
        ))}
      </ol>
    </section>
  );
}

interface ToastProps {
  item: ToastItem;
  paused: boolean;
  closeLabel: string;
  place?: { index: number; up: number };
  width?: number;
  height?: number;
  behind: boolean;
  layer: number;
  onClose: () => void;
}

function Toast({ item, paused, closeLabel, place, width, height, behind, layer, onClose }: ToastProps) {
  const { title, message, status, loading, action, leaving, key, version } = item;
  const box = useRef<HTMLLIElement>(null);
  // One that leaves keeps the place it had.
  const [kept, setKept] = useState(place ?? { index: 0, up: 0 });
  if (place && (place.index !== kept.index || place.up !== kept.up)) setKept(place);
  const at = place ?? kept;
  const [worked, setWorked] = useState(loading === true);
  if (loading && !worked) setWorked(true);

  // Only plain news leaves by itself. Work, trouble and things to do stay until people have seen them.
  const stays = loading === true || action !== undefined || status === "warning" || status === "danger";
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (stays || paused || leaving) return;
    const timer = setTimeout(() => close.current(), STAYS);
    return () => clearTimeout(timer);
  }, [stays, paused, leaving, version]);

  // Gone from the page when it is gone from sight.
  useEffect(() => {
    if (!leaving) return;
    let stale = false;
    const moves = box.current?.getAnimations?.() ?? [];
    Promise.allSettled(moves.map((move) => move.finished)).then(() => stale || removeToast(key));
    return () => {
      stale = true;
    };
  }, [leaving, key]);

  const swipe = useSwipe(box, onClose);
  const act = () => {
    action?.onPress();
    // The action may have changed this toast, for example to "Restored".
    if (getState().items.find((one) => one.key === key)?.version === version) onClose();
  };
  return (
    <li
      ref={box}
      className="overlay toast font-body"
      data-toast={key}
      data-front={at.index === 0 || undefined}
      data-behind={behind || undefined}
      data-unseen={at.index >= SEEN || undefined}
      data-leaving={leaving || undefined}
      inert={leaving || behind || at.index >= SEEN}
      style={{
        "--toast-up": `${-at.up}px`,
        "--toast-index": behind ? Math.min(at.index, SEEN - 1) : 0,
        zIndex: layer,
        width: width && `${width}px`,
        height: height && `${height}px`,
      } as CSSProperties}
      {...swipe}
    >
      <div className="toast-card" data-key={key}>
        <span className="toast-mark status-colors" data-loading={loading || undefined} data-status={loading ? undefined : status}>
          {/* A result is filled, as in Button. After work it is the same mark, so the ring closes and fills. Plain news has a line icon. */}
          {loading || status
            ? <LoaderMark status={loading ? undefined : status} />
            : <span className="toast-icon" data-arrives={worked || undefined}><Icon name="info" /></span>}
        </span>
        <div className="toast-body">
          <div className="toast-words">
            <div className="fw-medium"><FlowWords words={title} /></div>
            {message && <div className={`toast-message ${status === "danger" && !loading ? "font-body" : "font-body-small"}`}>{message}</div>}
          </div>
          {action && <Button className="toast-action" size="small" onClick={act}>{action.label}</Button>}
        </div>
        <IconButton className="toast-close" variant="subtle" size="small" icon="close" aria-label={closeLabel} onClick={onClose} />
      </div>
    </li>
  );
}

function usePageHidden() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const read = () => setHidden(document.hidden);
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, []);
  return hidden;
}

/** `useModal` switches off everything beside its dialog. This is how the toasts know that one is open. */
function useBlockedByDialog(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const read = () => setBlocked(root.current?.closest("[inert]") != null);
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributeFilter: ["inert"], subtree: true });
    return () => {
      observer.disconnect();
      setBlocked(false);
    };
  }, [root]);
}
