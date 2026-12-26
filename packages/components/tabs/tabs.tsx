"use client";

import { type KeyboardEvent, type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";
import type { StandaloneIcon } from "../button/button.types.ts";
import { Icon, type IconName } from "../icon/icon.tsx";
import { StatusTag } from "../status-tag/status-tag.tsx";
import { Tooltip } from "../tooltip/tooltip.tsx";
import { ScrollBar, showPlace } from "./scroll-bar.tsx";
import { motionTime } from "../../motion/components/page-settings.ts";
import "../shared/bare.css";
import "../shared/press.css";
import "../shared/visually-hidden.css";
import "./tabs.css";

export interface Tab<V extends string = string> {
  value: V;
  /** One or two words. Without words, it is the name, and stands in a tooltip. */
  label: string;
  /** What shows while this tab is chosen. */
  content: ReactNode;
  icon?: IconName;
  /** The address of a small logo, in place of an icon, such as "/payment/paypal.svg". The label must say the same. */
  picture?: string;
  /** How many things are in it. Above 99 it says "99+". */
  count?: number;
  /** What a screen reader says for the number, such as "3 new". Default: the number. */
  countLabel?: string;
  disabled?: boolean;
}

/** Only the icons that people understand without words. */
export type IconTab<V extends string = string> = Omit<Tab<V>, "count" | "countLabel" | "icon" | "picture"> & { icon: Exclude<StandaloneIcon, "clear"> };

type Looks<V extends string> =
  | { iconOnly?: false; tabs: readonly Tab<V>[] }
  /** Shows only the icons. */
  | { iconOnly: true; tabs: readonly IconTab<V>[] };

export type TabsProps<V extends string = string> = Looks<V> & {
  /** What the tabs are about, such as "Claim". Nobody sees it, but screen readers read it. */
  label: string;
  /** The chosen tab, if you keep it yourself. */
  value?: V;
  /** The tab that is chosen at first. Default: the first one. */
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** `vertical`: a column, with the content beside it. Default: `horizontal`. */
  orientation?: "horizontal" | "vertical";
  /** To place it. Never to change its look. */
  className?: string;
};

/** Parts of one subject, of which one shows at a time. Guide: tabs.md */
export function Tabs<V extends string>({
  label, tabs: given, iconOnly, value, defaultValue, onValueChange, orientation = "horizontal", className,
}: TabsProps<V>) {
  const tabs: readonly Tab<V>[] = given;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  /** Where the pill stands, to see whether anything changed. */
  const place = useRef("");
  const byKeys = useRef(false);
  const [own, setOwn] = useState(defaultValue);

  const wanted = value ?? own;
  const chosen = tabs.find((tab) => tab.value === wanted) ?? tabs.find((tab) => !tab.disabled) ?? tabs[0];
  const vertical = orientation === "vertical";

  const chosenTab = () => scroller.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
  /** Puts the pill behind the chosen tab. It slides only if people chose, not if the page changes its size. */
  const put = (slides: boolean) => {
    const tab = chosenTab();
    if (!tab || !pill.current || !root.current) return;
    // From the side where reading starts, so it stays right when the direction of the page changes.
    const list = pill.current.parentElement;
    const start = getComputedStyle(tab).direction === "rtl" ? (list?.offsetWidth ?? 0) - tab.offsetLeft - tab.offsetWidth : tab.offsetLeft;
    const box = [start, tab.offsetTop, tab.offsetWidth, tab.offsetHeight];
    if (place.current === box.join()) return;
    place.current = box.join();
    root.current.toggleAttribute("data-slides", slides);
    ["x", "y", "width", "height"].forEach((name, i) => pill.current?.style.setProperty(`--tabs-${name}`, `${box[i]}px`));
  };
  /** Fades the side where there is more, and moves the scroll bar. */
  const fade = () => {
    const row = scroller.current;
    if (!row) return;
    const at = Math.abs(row.scrollLeft);
    row.toggleAttribute("data-more-before", at > 1);
    row.toggleAttribute("data-more-after", at < row.scrollWidth - row.clientWidth - 1);
    showPlace(bar.current, row);
  };

  const first = useRef(true);
  useLayoutEffect(() => {
    const row = scroller.current;
    const tab = chosenTab();
    const slides = !first.current && !byKeys.current;
    first.current = false;
    byKeys.current = false;
    put(slides);
    if (!row || !tab) return;
    // The chosen tab comes into view, with a part of the next one, so people can go on.
    const [a, b] = [row.getBoundingClientRect(), tab.getBoundingClientRect()];
    const peek = tab.offsetHeight;
    const left = Math.min(0, b.left - peek - a.left) || Math.max(0, b.right + peek - a.right);
    const moves = slides && motionTime(row, "move") > 0;
    if (left) row.scrollBy?.({ left, behavior: moves ? "smooth" : "instant" });
    fade();
  }, [chosen?.value]);

  const all = tabs.map((tab) => tab.value).join();
  useLayoutEffect(() => {
    const row = scroller.current;
    const onSize = () => { put(false); fade(); };
    onSize();
    if (!row || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(onSize);
    for (const part of [row, ...row.querySelectorAll('[role="tab"]')]) watch.observe(part);
    return () => watch.disconnect();
  }, [all, orientation, iconOnly]);

  const choose = (next: V) => {
    if (next === chosen?.value) return;
    setOwn(next);
    onValueChange?.(next);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const [back, on] = vertical ? ["ArrowUp", "ArrowDown"] : rtl ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
    const open = tabs.filter((tab) => !tab.disabled);
    const now = open.findIndex((tab) => tab.value === chosen?.value);
    const to = { [back as string]: now <= 0 ? open.length - 1 : now - 1, [on as string]: (now + 1) % open.length, Home: 0, End: open.length - 1 }[event.key];
    const next = to === undefined ? undefined : open[to];
    if (!next) return;
    event.preventDefault();
    if (next.value !== chosen?.value) byKeys.current = true;
    choose(next.value);
    document.getElementById(`${id}-${tabs.indexOf(next)}`)?.focus({ preventScroll: true });
  };

  return (
    <div ref={root} className={`tabs${className ? ` ${className}` : ""}`} data-orientation={orientation} data-icon-only={iconOnly || undefined}>
      <div className="tabs-bar">
        <div ref={scroller} className="tabs-scroller" onScroll={fade}>
          <div role="tablist" aria-label={label} aria-orientation={orientation} className="tabs-list" onKeyDown={onKeyDown}>
            <span ref={pill} className="tabs-pill" aria-hidden="true" />
            {tabs.map((tab, index) => {
              const on = tab === chosen;
              const button = (
                <button
                  type="button"
                  role="tab"
                  id={`${id}-${index}`}
                  className="bare tabs-tab press-row font-body fw-medium"
                  aria-label={iconOnly ? tab.label : undefined}
                  aria-selected={on}
                  aria-controls={`${id}-${index}-panel`}
                  tabIndex={on ? 0 : -1}
                  disabled={tab.disabled}
                  onClick={(event) => {
                    // Safari does not give the focus to a button that is pressed.
                    event.currentTarget.focus({ preventScroll: true });
                    choose(tab.value);
                  }}
                >
                  <span className="press-part">
                    <span className="tabs-face">
                      {tab.icon && <Icon name={tab.icon} />}
                      {!iconOnly && tab.picture && <img className="tabs-picture" src={tab.picture} alt="" />}
                      {!iconOnly && <span>{tab.label}</span>}
                      {!iconOnly && tab.count !== undefined && (
                        <>
                          <StatusTag size="small" aria-hidden={tab.countLabel ? true : undefined}>{tab.count > 99 ? "99+" : String(tab.count)}</StatusTag>
                          {tab.countLabel && <span className="visually-hidden">{tab.countLabel}</span>}
                        </>
                      )}
                    </span>
                  </span>
                </button>
              );
              return (
                <span key={tab.value} role="presentation" className="tabs-cell">
                  {iconOnly ? <Tooltip text={tab.label} side={vertical ? "end" : "top"}>{button}</Tooltip> : button}
                </span>
              );
            })}
          </div>
        </div>
        {!vertical && <ScrollBar bar={bar} row={scroller} />}
      </div>
      {/* All of them stay on the page, so what people typed in one is still there. */}
      {tabs.map((tab, index) => (
        <div key={tab.value} role="tabpanel" id={`${id}-${index}-panel`} aria-labelledby={`${id}-${index}`} tabIndex={0} hidden={tab !== chosen} className="tabs-panel">
          {tab.content}
        </div>
      ))}
    </div>
  );
}
