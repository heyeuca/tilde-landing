"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export interface ShowcaseItem {
  /** Matches public/app-<id>-{light,dark}.png unless lightSrc/darkSrc are provided */
  id: string;
  label: string;
  alt: string;
  caption?: string;
  lightSrc?: string;
  darkSrc?: string;
}

interface Indicator {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function ShowcaseTabs({
  items,
  ariaLabel,
  defaultId,
  idPrefix = "showcase",
  tabsPosition = "bottom",
}: {
  items: ShowcaseItem[];
  ariaLabel: string;
  defaultId?: string;
  idPrefix?: string;
  tabsPosition?: "top" | "bottom";
}) {
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      items.findIndex((i) => i.id === defaultId),
    ),
  );
  const item = items[active];
  const panelId = `${idPrefix}-panel`;
  const tabId = (id: string) => `${idPrefix}-tab-${id}`;
  const hasCaptions = items.some((it) => Boolean(it.caption));

  // The selection pill is one element that slides between tabs (like a
  // segmented control) instead of a background that switches on and off.
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<Indicator | null>(null);
  const [settled, setSettled] = useState(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab) return;
      setIndicator({
        x: tab.offsetLeft,
        y: tab.offsetTop,
        width: tab.offsetWidth,
        height: tab.offsetHeight,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  // Don't animate the pill's first placement on mount.
  useEffect(() => {
    if (indicator && !settled) {
      const id = requestAnimationFrame(() => setSettled(true));
      return () => cancelAnimationFrame(id);
    }
  }, [indicator, settled]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (active + 1) % items.length;
    else if (e.key === "ArrowLeft")
      next = (active - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    document.getElementById(tabId(items[next].id))?.focus();
  };

  const tabList = (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className="showcase-tabs"
      data-position={tabsPosition === "top" ? "top" : undefined}
      onKeyDown={onKeyDown}
    >
      {indicator && (
        <span
          aria-hidden="true"
          className="showcase-tab-indicator"
          data-settled={settled || undefined}
          style={{
            transform: `translate(${indicator.x}px, ${indicator.y}px)`,
            width: indicator.width,
            height: indicator.height,
          }}
        />
      )}
      {items.map((it, i) => (
        <button
          key={it.id}
          id={tabId(it.id)}
          role="tab"
          aria-selected={i === active}
          aria-controls={panelId}
          tabIndex={i === active ? 0 : -1}
          className="showcase-tab"
          onClick={() => setActive(i)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );

  const tabPanel = (
    <div role="tabpanel" id={panelId} aria-labelledby={tabId(item.id)}>
      <div className="showcase-viewport">
        {/* Every capture stays mounted, stacked in one grid cell, and only
            the active one is opaque. The window chrome is identical across
            shots, so the frame appears to stay put while the document
            inside it cross-fades. */}
        <div className="showcase-stack">
          {items.map((it, i) => (
            <picture
              key={it.id}
              className="showcase-frame"
              data-active={i === active || undefined}
              aria-hidden={i !== active || undefined}
            >
              <source
                srcSet={it.darkSrc ?? `/app-${it.id}-dark.png`}
                media="(prefers-color-scheme: dark)"
              />
              <img
                className="showcase-shot"
                src={it.lightSrc ?? `/app-${it.id}-light.png`}
                width={1600}
                height={1120}
                alt={i === active ? it.alt : ""}
                loading={i === active ? "eager" : "lazy"}
                decoding="async"
              />
            </picture>
          ))}
        </div>
      </div>
      {hasCaptions && (
        <div className="showcase-caption-stack">
          {items.map((it, i) => (
            <p
              key={it.id}
              className="showcase-caption"
              data-active={i === active || undefined}
              aria-hidden={i !== active || undefined}
            >
              {it.caption}
            </p>
          ))}
        </div>
      )}
    </div>
  );

  return tabsPosition === "top" ? (
    <>
      {tabList}
      {tabPanel}
    </>
  ) : (
    <>
      {tabPanel}
      {tabList}
    </>
  );
}
