"use client";

import { type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../icon/icon.tsx";
import { Flow, FlowWords } from "../shared/flow.tsx";
import { Announce } from "../text-input/announce.tsx";
import { filter, flatten, search, step } from "./options.ts";
import { placeList } from "./place-list.ts";
import { Rows } from "./rows.tsx";
import type { SearchWords, SelectOption, SelectOptions } from "./select.types.ts";
import "../shared/bare.css";
import "../shared/overlay.css";
import "../shared/popup.css";
import "../shared/turn.css";
import "../shared/visually-hidden.css";
import "./select.css";

/* The button and its list, for one answer or more. Picker and MultiSelect use it, and keep the answers. Not for use outside our components. */

interface ListPickerProps<V extends string> extends SearchWords {
  id: string;
  options: SelectOptions<V>;
  chosen: readonly V[];
  /** One answer closes the list. With `multiple` it stays open. */
  onChoose: (option: SelectOption<V>) => void;
  multiple?: boolean;
  /** What the button says. */
  words: string;
  /** Something else shows them, such as tags. A screen reader still reads them here. */
  wordsHidden?: boolean;
  empty?: boolean;
  onRemoveLast?: () => void;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  at?: "start" | "end";
  small?: boolean;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  button: RefObject<HTMLButtonElement | null>;
  /** A button with looks of its own, such as a tag. It must hold the words. The list then opens at the button itself. */
  face?: { className: string; content: ReactNode };
  /** Draws the label of an option in another way. */
  draw?: (option: SelectOption<V>) => ReactNode;
  /** The choice is being saved. Presses do nothing, and the focus stays. */
  busy?: boolean;
  /** Next to the button, in the field. A press there does not close the list. */
  children?: ReactNode;
}

/**
 * Without a search, the keys follow the "select-only combobox" of the W3C, and the focus stays on the button.
 * With one, the list opens with a search field that has the focus: a "combobox with list autocomplete".
 */
export function ListPicker<V extends string>({
  id, options, chosen, onChoose, multiple, words, wordsHidden, empty, onRemoveLast, disabled, required, invalid, at, small,
  label, labelledBy, describedBy, button, face, draw, busy, searchLabel, emptyLabel = "Nothing found", foundLabel = (count) => `${count} found`, children,
}: ListPickerProps<V>) {
  const popup = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const typed = useRef({ text: "", timer: undefined as ReturnType<typeof setTimeout> | undefined });
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  /** The keyboard shows a ring, and opens and closes without a movement. */
  const [keys, setKeys] = useState(false);

  const searches = searchLabel !== undefined;
  const list = searches ? filter(options, query) : options;
  const all = flatten(list);
  const isChosen = (option: SelectOption<V>) => chosen.includes(option.value);
  const first = all.findIndex(isChosen);

  const show = (index: number, byKeys: boolean, text = "") => {
    if (disabled || busy) return;
    // Safari does not give the focus to a button that is pressed.
    button.current?.focus({ preventScroll: true });
    // Now and not on closing, so the list does not change while it fades.
    setQuery(text);
    setActive(text ? step(flatten(filter(options, text)), -1, 1) : index);
    setKeys(byKeys);
    setOpen(true);
  };
  const close = (byKeys = false, back = true) => {
    if (back && popup.current?.contains(document.activeElement)) button.current?.focus({ preventScroll: true });
    setKeys(byKeys);
    setOpen(false);
  };
  const choose = (index: number, byKeys = false) => {
    const option = all[index];
    if (option?.disabled) return;
    if (!multiple) {
      if (option && !isChosen(option)) onChoose(option);
      return close(byKeys);
    }
    if (!option) return;
    setActive(index);
    onChoose(option);
    // The next letter starts a new search.
    input.current?.select();
  };

  const put = (stay = true) => {
    const box = popup.current;
    const field = at || face ? button.current : button.current?.closest(".text-input-box");
    if (!box || !field) return;
    const around = field.getBoundingClientRect();
    if (!stay) box.style.width = "";
    box.style.minWidth = `${around.width}px`;
    box.style.maxHeight = "";
    // It is as wide as all options need, also when a search leaves only short ones.
    if (searches && !stay) box.style.width = `${box.offsetWidth}px`;
    const gap = Number.parseFloat(getComputedStyle(box).scrollMarginTop) || 0;
    const rtl = getComputedStyle(field).direction === "rtl";
    const { up, room, left, top } = placeList(
      around, { width: box.offsetWidth, height: box.offsetHeight }, gap, (at === "end") !== rtl,
      { width: document.documentElement.clientWidth, height: window.innerHeight },
      searches && stay ? box.dataset.up === "true" : undefined,
    );
    box.style.maxHeight = `min(var(--select-max), ${room}px)`;
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
    box.dataset.up = String(up);
  };

  useLayoutEffect(() => {
    const box = popup.current;
    if (!box) return;
    if (!open) {
      if (box.matches(":popover-open")) box.hidePopover();
      return;
    }
    box.showPopover?.();
    put(false);
    input.current?.focus({ preventScroll: true });
  }, [open]);
  // A search changes how high the list is. Above its field, it has to move with it.
  useLayoutEffect(() => { if (open && searches) put(); }, [query]);
  useLayoutEffect(() => {
    // With the pointer, the option is where people look already.
    if (open && (keys || active === first)) popup.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, active, keys]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!popup.current?.contains(target) && !button.current?.contains(target) && !(multiple && button.current?.parentElement?.contains(target))) close(false, false);
    };
    const follow = (event: Event) => { if (!(event.target instanceof Node && popup.current?.contains(event.target))) put(); };
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  });
  useEffect(() => () => clearTimeout(typed.current.timer), []);

  const onKeyDown = (event: KeyboardEvent) => {
    const { key } = event;
    const inSearch = event.target === input.current;
    const letter = key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && (key !== " " || typed.current.text !== "");
    const go = (index: number) => {
      event.preventDefault();
      if (open) { setActive(index); setKeys(true); } else show(index, true);
    };
    if (letter && searches) {
      if (inSearch) return;
      event.preventDefault();
      return show(-1, true, key);
    }
    if (letter) {
      clearTimeout(typed.current.timer);
      typed.current.text += key;
      typed.current.timer = setTimeout(() => { typed.current.text = ""; }, 500);
      const found = search(all, open ? active : first, typed.current.text);
      return go(found < 0 ? (open ? active : first) : found);
    }
    const last = all.length;
    // In a text, these keys move the cursor.
    if (key === "Home" && !inSearch) return go(step(all, -1, 1));
    if (key === "End" && !inSearch) return go(step(all, last, -1));
    if (!open) {
      if (key === "Backspace" || key === "Delete") return onRemoveLast?.();
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        // The search may still hold the last list.
        const now = flatten(options);
        const at = now.findIndex(isChosen);
        go(at < 0 ? step(now, -1, 1) : at);
      }
      return;
    }
    if (key === "ArrowUp" && event.altKey) { event.preventDefault(); return multiple ? close(true) : choose(active, true); }
    const steps = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[key];
    if (steps) return go(step(all, active < 0 && steps < 0 ? last : active, steps));
    if (key === "Enter" || (key === " " && !inSearch)) {
      event.preventDefault();
      // Nothing found, so there is nothing to choose, and the list stays.
      return all[active] || !searches ? choose(active, true) : undefined;
    }
    if (key === "Escape") {
      // One press closes one thing: a dialog around it stays open.
      event.preventDefault();
      event.stopPropagation();
      return close(true);
    }
    // Leaving with Tab keeps what the arrow keys pointed at, but not what the pointer happened to be on.
    if (key === "Tab") { if (keys && !multiple && all[active]) choose(active, true); else close(true); }
  };
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const index = Number((event.target as Element).closest<HTMLElement>("[data-index]")?.dataset.index ?? -1);
    if (index >= 0 && index !== active) { setActive(index); setKeys(false); }
  };

  const listId = `${id}-list`;
  const descendant = open && all[active] ? `${id}-${active}` : undefined;
  const rows = <Rows {...{ id, chosen, multiple, active, draw }} options={list} by={keys ? "keys" : "pointer"} onChoose={choose} />;
  const names = { "aria-label": label, "aria-labelledby": labelledBy };
  const surface = {
    ref: popup,
    popover: "manual" as const,
    "data-still": keys || undefined,
    "data-small": small || undefined,
    // Keeps the focus where it is.
    onMouseDown: (event: MouseEvent) => { if (event.target !== input.current) event.preventDefault(); },
    onPointerMove,
    ...names,
  };
  return (
    <>
      <button
        ref={button}
        id={id}
        type="button"
        role="combobox"
        className={face ? face.className : `bare ${at ? "select-part" : "select-trigger"} font-body`}
        data-at={at}
        data-empty={empty || undefined}
        disabled={disabled}
        aria-disabled={busy || undefined}
        aria-haspopup={searches ? "dialog" : "listbox"}
        aria-expanded={open}
        aria-controls={searches ? `${id}-popup` : listId}
        aria-activedescendant={searches ? undefined : descendant}
        {...names}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        // The search has the focus. It must keep it until the click closes the list.
        onMouseDown={(event) => { if (open && searches) event.preventDefault(); }}
        onClick={() => (open ? close() : show(options === list ? first : flatten(options).findIndex(isChosen), false))}
        onKeyDown={onKeyDown}
        // Firefox presses a button when Space comes up, also after the key was handled.
        onKeyUp={(event) => { if (event.key === " ") event.preventDefault(); }}
        onBlur={() => { if (open && !searches) close(); }}
      >
        {face ? face.content : (
          <>
            {wordsHidden && <span className="visually-hidden">{words}</span>}
            {at ? <Flow on={words}><FlowWords words={words} /></Flow> : <FlowWords words={wordsHidden ? "" : words} />}
            {at && <Icon name="expand" size="small" className="select-chevron turn" />}
          </>
        )}
      </button>
      {children}
      {searches ? (
        <div {...surface} id={`${id}-popup`} role="dialog" className="overlay popup select-list font-body" data-searches="">
          <div className="select-search">
            <Icon name="search" className="select-icon" />
            <input
              ref={input}
              type="text"
              role="combobox"
              className="bare font-body"
              aria-label={searchLabel}
              placeholder={searchLabel}
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={descendant}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={multiple ? "enter" : "done"}
              value={query}
              onChange={(event) => {
                const text = event.target.value;
                setQuery(text);
                setKeys(false);
                setActive(step(flatten(filter(options, text)), -1, 1));
              }}
              onKeyDown={onKeyDown}
              onBlur={() => { if (open) close(false, false); }}
            />
          </div>
          <div id={listId} role="listbox" className="select-found" {...names} aria-multiselectable={multiple || undefined}>{rows}</div>
          {all.length === 0 && <p className="select-none">{emptyLabel}</p>}
          <Announce words={open && query ? (all.length > 0 ? foundLabel(all.length) : emptyLabel) : ""} />
        </div>
      ) : (
        <div {...surface} id={listId} role="listbox" className="overlay popup select-list font-body" aria-multiselectable={multiple || undefined}>{rows}</div>
      )}
    </>
  );
}
