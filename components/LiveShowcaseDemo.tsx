"use client";

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  EditDiff,
  EditHighlightDemoContent,
  LiveDemoId,
  TranslateDemoContent,
} from "@/lib/content";

export interface LiveDemosMap {
  "edit-highlight": EditHighlightDemoContent;
  translate: TranslateDemoContent;
}

type HighlightPhase = "before" | "lit" | "faded";

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function TrafficLights() {
  return (
    <span className="demo-lights" aria-hidden="true">
      <i className="demo-light demo-light-close" />
      <i className="demo-light demo-light-min" />
      <i className="demo-light demo-light-max" />
    </span>
  );
}

/** Shared macOS Tahoe Tilde window shell used by all live interactive demos
 *  (Edit Highlighting, Translation, and future Mermaid demos) so every demo
 *  shares pixel-aligned proportions and chrome with the real app captures. */
function MacWindow({
  filename,
  regionLabel,
  demoKind,
  toolbar,
  reducedMotion,
  dataAttrs,
  children,
}: {
  filename: string;
  regionLabel: string;
  demoKind: LiveDemoId;
  toolbar: ReactNode;
  reducedMotion: boolean;
  dataAttrs?: Record<string, string | undefined>;
  children: ReactNode;
}) {
  return (
    <div
      className="demo-window"
      role="region"
      aria-label={regionLabel}
      data-demo-kind={demoKind}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      {...dataAttrs}
    >
      <div className="demo-titlebar">
        <div className="demo-titlebar-left">
          <TrafficLights />
          <span className="demo-filename">{filename}</span>
        </div>
        <div className="demo-titlebar-right">{toolbar}</div>
      </div>
      {children}
    </div>
  );
}

function ReplayIcon() {
  return (
    <svg
      className="demo-icon demo-replay-icon"
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.1 7.75a4.9 4.9 0 1 1 1.15 3.16" />
      <path d="M3.1 4.1v3.65h3.65" />
    </svg>
  );
}

/** Authentic Apple SF Symbol-inspired translate speech-bubble glyph that
 *  cross-fades cleanly between outline (original) and filled (translated). */
function TranslateIcon({ active }: { active: boolean }) {
  return (
    <span className="demo-icon-swap" data-active={active ? "true" : "false"} aria-hidden="true">
      <svg
        className="demo-icon demo-icon-layer demo-icon-outline"
        width="16"
        height="16"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2.25" y="2.75" width="9.25" height="8" rx="2.1" />
        <path d="M5.4 8.45L6.9 4.9l1.5 3.55" />
        <path d="M5.9 7.4h2" />
        <rect
          x="8.5"
          y="7.75"
          width="9.25"
          height="8"
          rx="2.1"
          fill="var(--demo-glass-solid)"
        />
        <path d="M11 10.6h4.2" />
        <path d="M13.1 9.55v1.05" />
        <path d="M14.35 10.6c-.4 1.4-1.35 2.5-2.85 3.15" />
        <path d="M11.95 11.45c.55.9 1.4 1.65 2.45 2.15" />
      </svg>
      <svg
        className="demo-icon demo-icon-layer demo-icon-filled"
        width="16"
        height="16"
        viewBox="0 0 20 20"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect
          x="2.25"
          y="2.75"
          width="9.25"
          height="8"
          rx="2.1"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <path d="M5.4 8.45L6.9 4.9l1.5 3.55" stroke="currentColor" strokeWidth="1.35" />
        <path d="M5.9 7.4h2" stroke="currentColor" strokeWidth="1.35" />
        <rect x="8.25" y="7.5" width="9.75" height="8.5" rx="2.3" fill="currentColor" />
        <path d="M11 10.6h4.2" stroke="var(--demo-glass-solid)" strokeWidth="1.35" />
        <path d="M13.1 9.55v1.05" stroke="var(--demo-glass-solid)" strokeWidth="1.35" />
        <path
          d="M14.35 10.6c-.4 1.4-1.35 2.5-2.85 3.15"
          stroke="var(--demo-glass-solid)"
          strokeWidth="1.35"
        />
        <path
          d="M11.95 11.45c.55.9 1.4 1.65 2.45 2.15"
          stroke="var(--demo-glass-solid)"
          strokeWidth="1.35"
        />
      </svg>
    </span>
  );
}

/** Filled SF Symbol book.fill matching Tilde's active Reader titlebar glyph. */
function ReaderBookFillIcon() {
  return (
    <svg
      className="demo-icon"
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3.25 4.25A1.75 1.75 0 0 1 5 2.5h2.6c1.05 0 1.9.65 2.05 1.65v11.6c-.45-.5-1.18-.8-2.05-.8H5a1.75 1.75 0 0 1-1.75-1.75v-8.95Z" />
      <path d="M16.75 4.25A1.75 1.75 0 0 0 15 2.5h-2.6c-1.05 0-1.9.65-2.05 1.65v11.6c.45-.5 1.18-.8 2.05-.8H15a1.75 1.75 0 0 0 1.75-1.75v-8.95Z" />
    </svg>
  );
}

function DiffWord({
  diff,
  phase,
  order,
}: {
  diff: EditDiff;
  phase: HighlightPhase;
  order: number;
}) {
  if (phase === "before") {
    return <span className="demo-diff-word">{diff.before}</span>;
  }
  const style = { "--mark-delay": `${order * 35}ms` } as CSSProperties;
  return (
    <mark
      className="demo-mark"
      data-lit={phase === "lit" ? "true" : "false"}
      style={style}
    >
      {diff.after}
    </mark>
  );
}

function EditHighlightDemo({
  content,
  active,
  reducedMotion,
}: {
  content: EditHighlightDemoContent;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [phase, setPhase] = useState<HighlightPhase>("before");
  const [runKey, setRunKey] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleCycle = useCallback(
    (initialDelayMs: number) => {
      clearTimers();
      setPhase("before");
      const t1 = window.setTimeout(() => {
        setPhase("lit");
        const t2 = window.setTimeout(() => {
          setPhase("faded");
        }, 2200);
        timersRef.current.push(t2);
      }, initialDelayMs);
      timersRef.current.push(t1);
    },
    [clearTimers],
  );

  useEffect(() => {
    clearTimers();
    if (!active) {
      setPhase(reducedMotion ? "lit" : "before");
      return;
    }
    if (reducedMotion) {
      setPhase("lit");
      return;
    }
    scheduleCycle(runKey === 0 ? 620 : 340);
    return clearTimers;
  }, [active, reducedMotion, runKey, scheduleCycle, clearTimers]);

  const handleAction = () => {
    if (reducedMotion) {
      setPhase((prev) => (prev === "lit" ? "before" : "lit"));
      return;
    }
    setRunKey((k) => k + 1);
  };

  const buttonLabel = reducedMotion
    ? phase === "lit"
      ? content.reducedOriginalLabel
      : content.reducedApplyLabel
    : content.replayLabel;

  const [b0, b1, b2, b3] = content.bullets;

  return (
    <MacWindow
      filename={content.filename}
      regionLabel={content.regionLabel}
      demoKind="edit-highlight"
      reducedMotion={reducedMotion}
      dataAttrs={{ "data-demo-phase": phase }}
      toolbar={
        <>
          <span className="sr-only" aria-live="polite">
            {phase === "lit" ? content.statusLit : content.statusIdle}
          </span>
          <button
            type="button"
            className="demo-glass-btn"
            onClick={handleAction}
            tabIndex={active ? 0 : -1}
          >
            <ReplayIcon />
            <span>{buttonLabel}</span>
          </button>
        </>
      }
    >
      <div className="demo-body demo-editor">
        <p className="demo-md-h1">
          <span className="demo-md-syntax" aria-hidden="true">
            #{" "}
          </span>
          {content.heading}
        </p>

        <p className="demo-md-p">
          {content.introBeforeBold}
          <span className="demo-md-syntax" aria-hidden="true">
            **
          </span>
          <strong>
            <DiffWord diff={content.introBold} phase={phase} order={0} />
          </strong>
          <span className="demo-md-syntax" aria-hidden="true">
            **
          </span>
          {content.introMiddle}
          <DiffWord diff={content.introBuild} phase={phase} order={1} />
          {content.introAfterBuild}
          <DiffWord diff={content.introCheck} phase={phase} order={2} />
          {content.introEnd}
        </p>

        <p className="demo-md-h2">
          <span className="demo-md-syntax" aria-hidden="true">
            ##{" "}
          </span>
          {content.subheading}
        </p>

        <ul className="demo-md-list">
          <li>
            <span className="demo-md-bullet" aria-hidden="true">
              -{" "}
            </span>
            {b0}
          </li>
          <li>
            <span className="demo-md-bullet" aria-hidden="true">
              -{" "}
            </span>
            {b1}
          </li>
          <li>
            <span className="demo-md-bullet" aria-hidden="true">
              -{" "}
            </span>
            {b2.prefix}
            <DiffWord diff={b2.diff} phase={phase} order={3} />
            {b2.suffix}
          </li>
          <li>
            <span className="demo-md-bullet" aria-hidden="true">
              -{" "}
            </span>
            {b3.prefix}
            <span className="demo-md-code-wrap">
              <span className="demo-md-syntax" aria-hidden="true">
                `
              </span>
              <code className="demo-inline-code">{b3.code}</code>
              <span className="demo-md-syntax" aria-hidden="true">
                `
              </span>
            </span>
            {b3.middle}
            <DiffWord diff={b3.diff} phase={phase} order={4} />
            {b3.suffix}
          </li>
        </ul>

        <p className="demo-md-quote">
          <span className="demo-md-syntax" aria-hidden="true">
            &gt;{" "}
          </span>
          {content.quotePrefix}
          <DiffWord diff={content.quoteDiff} phase={phase} order={5} />
          {content.quoteSuffix}
        </p>
      </div>
    </MacWindow>
  );
}

function SyntaxBrewCode({ command }: { command: string }) {
  const parts = command.split(" ");
  if (parts.length === 3 && parts[0] === "brew") {
    return (
      <code>
        <span className="demo-tok-kw">{parts[0]}</span>{" "}
        <span className="demo-tok-fn">{parts[1]}</span>{" "}
        <span className="demo-tok-str">{parts[2]}</span>
      </code>
    );
  }
  return <code>{command}</code>;
}

function TranslateDemo({
  content,
  active,
  reducedMotion,
}: {
  content: TranslateDemoContent;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [translated, setTranslated] = useState(false);
  const [displayedTranslated, setDisplayedTranslated] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const userInteractedRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const clearSwapTimer = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
  }, []);

  // Reversible CSS transition between original and translated prose:
  // gently fades out (130ms), swaps text, and settles in (220ms), while
  // keeping the code block completely untouched and rock-steady.
  const applyTranslation = useCallback(
    (next: boolean) => {
      setTranslated(next);
      clearSwapTimer();
      if (reducedMotion) {
        setSwapping(false);
        setDisplayedTranslated(next);
        return;
      }
      setSwapping(true);
      swapTimerRef.current = window.setTimeout(() => {
        setDisplayedTranslated(next);
        setSwapping(false);
        swapTimerRef.current = null;
      }, 130);
    },
    [clearSwapTimer, reducedMotion],
  );

  useEffect(() => {
    clearAutoTimer();
    clearSwapTimer();
    if (!active) {
      userInteractedRef.current = false;
      setTranslated(false);
      setDisplayedTranslated(false);
      setSwapping(false);
      return;
    }
    if (reducedMotion || userInteractedRef.current) {
      return;
    }
    autoTimerRef.current = window.setTimeout(() => {
      applyTranslation(true);
    }, 1150);

    return () => {
      clearAutoTimer();
      clearSwapTimer();
    };
  }, [active, reducedMotion, applyTranslation, clearAutoTimer, clearSwapTimer]);

  const handleToggle = () => {
    userInteractedRef.current = true;
    clearAutoTimer();
    applyTranslation(!translated);
  };

  const doc = displayedTranslated ? content.translated : content.original;
  const proseState = swapping ? "swapping" : "idle";

  return (
    <MacWindow
      filename={content.filename}
      regionLabel={content.regionLabel}
      demoKind="translate"
      reducedMotion={reducedMotion}
      dataAttrs={{ "data-translated": translated ? "true" : "false" }}
      toolbar={
        <>
          <span className="sr-only" aria-live="polite">
            {translated ? content.statusTranslated : content.statusOriginal}
          </span>
          <div className="demo-glass-capsule">
            <button
              type="button"
              className="demo-translate-btn"
              aria-pressed={translated}
              onClick={handleToggle}
              tabIndex={active ? 0 : -1}
            >
              <TranslateIcon active={translated} />
              <span className="demo-translate-label">
                {translated ? content.originalLabel : content.translateLabel}
              </span>
            </button>
            <span className="demo-glass-divider" aria-hidden="true" />
            <span
              className="demo-reader-glyph"
              title={content.readerTitle}
              aria-hidden="true"
            >
              <ReaderBookFillIcon />
            </span>
          </div>
        </>
      }
    >
      <div className="demo-body demo-reader" lang={doc.lang}>
        <div className="demo-prose-swap" data-state={proseState}>
          <h3 className="demo-reader-h1">{doc.title}</h3>
          <p className="demo-reader-p">
            {doc.introBefore}
            <strong>{doc.introBold}</strong>
            {doc.introAfter}
          </p>
          <h4 className="demo-reader-h2">{doc.subheading}</h4>
          <blockquote className="demo-reader-quote">{doc.quote}</blockquote>
          <ul className="demo-reader-list">
            <li>
              <strong>{doc.bullet1Bold}</strong>
              {doc.bullet1Text}
            </li>
            <li>
              <strong>{doc.bullet2Bold}</strong>
              {doc.bullet2BeforeCode}
              <code className="demo-inline-code">{doc.bullet2Code}</code>
              {doc.bullet2AfterCode}
            </li>
          </ul>
        </div>

        {/* Code block stays outside the prose swap so visitors directly see
            code and formatting stay rock-steady while prose translates. */}
        <pre className="demo-code-block" lang="en">
          <SyntaxBrewCode command={content.codeBlock} />
        </pre>

        <div className="demo-prose-swap" data-state={proseState}>
          <p className="demo-reader-footer">{doc.footer}</p>
        </div>
      </div>
    </MacWindow>
  );
}

export default function LiveShowcaseDemo({
  demoId,
  liveDemos,
  active,
}: {
  demoId: LiveDemoId;
  liveDemos: LiveDemosMap;
  active: boolean;
}) {
  const reducedMotion = useReducedMotion();

  switch (demoId) {
    case "edit-highlight":
      return (
        <EditHighlightDemo
          content={liveDemos["edit-highlight"]}
          active={active}
          reducedMotion={reducedMotion}
        />
      );
    case "translate":
      return (
        <TranslateDemo
          content={liveDemos.translate}
          active={active}
          reducedMotion={reducedMotion}
        />
      );
  }
}
