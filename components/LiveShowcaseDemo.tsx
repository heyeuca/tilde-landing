"use client";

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

function ReplayIcon() {
  return (
    <svg
      className="demo-icon"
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
      <path d="M2.75 7.5a5.25 5.25 0 1 1 1.18 3.33" />
      <path d="M2.75 3.75v3.75h3.75" />
    </svg>
  );
}

function TranslateIcon() {
  return (
    <svg
      className="demo-icon"
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 5.5h7.5" />
      <path d="M6.75 3.5v2" />
      <path d="M8.75 5.5c-.6 2.6-2.3 4.95-5 6.4" />
      <path d="M4.9 7.8c.9 1.35 2.15 2.55 3.65 3.45" />
      <path d="M10.5 16.5l3.25-8 3.25 8" />
      <path d="M11.65 13.75h4.2" />
    </svg>
  );
}

function ReaderIcon() {
  return (
    <svg
      className="demo-icon"
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 4.75A1.75 1.75 0 0 1 4.75 3h3.5A2.75 2.75 0 0 1 11 5.75v10.75a2 2 0 0 0-2-2H4.75A1.75 1.75 0 0 1 3 12.75v-8Z" />
      <path d="M17 4.75A1.75 1.75 0 0 0 15.25 3h-3.5A2.75 2.75 0 0 0 9 5.75v10.75a2 2 0 0 1 2-2h4.25A1.75 1.75 0 0 0 17 12.75v-8Z" />
    </svg>
  );
}

function DiffWord({
  diff,
  phase,
}: {
  diff: EditDiff;
  phase: HighlightPhase;
}) {
  if (phase === "before") {
    return <span>{diff.before}</span>;
  }
  return (
    <mark className="demo-mark" data-lit={phase === "lit" ? "true" : "false"}>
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
        }, 2600);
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
    scheduleCycle(runKey === 0 ? 600 : 420);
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
    <div
      className="demo-window"
      role="region"
      aria-label={content.regionLabel}
      data-demo-kind="edit-highlight"
      data-demo-phase={phase}
      data-reduced-motion={reducedMotion ? "true" : undefined}
    >
      <div className="demo-titlebar">
        <div className="demo-titlebar-left">
          <TrafficLights />
          <span className="demo-filename">{content.filename}</span>
        </div>
        <div className="demo-titlebar-right">
          <span
            className="demo-status"
            data-lit={phase === "lit" ? "true" : undefined}
            aria-live="polite"
          >
            {phase === "lit" && <i className="demo-status-dot" aria-hidden="true" />}
            {phase === "lit" ? content.statusLit : content.statusIdle}
          </span>
          <button
            type="button"
            className="demo-control-btn"
            onClick={handleAction}
            tabIndex={active ? 0 : -1}
          >
            <ReplayIcon />
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>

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
            <DiffWord diff={content.introBold} phase={phase} />
          </strong>
          <span className="demo-md-syntax" aria-hidden="true">
            **
          </span>
          {content.introMiddle}
          <DiffWord diff={content.introBuild} phase={phase} />
          {content.introAfterBuild}
          <DiffWord diff={content.introCheck} phase={phase} />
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
            <span className="demo-md-syntax" aria-hidden="true">
              -{" "}
            </span>
            {b0}
          </li>
          <li>
            <span className="demo-md-syntax" aria-hidden="true">
              -{" "}
            </span>
            {b1}
          </li>
          <li>
            <span className="demo-md-syntax" aria-hidden="true">
              -{" "}
            </span>
            {b2.prefix}
            <DiffWord diff={b2.diff} phase={phase} />
            {b2.suffix}
          </li>
          <li>
            <span className="demo-md-syntax" aria-hidden="true">
              -{" "}
            </span>
            {b3.prefix}
            <span className="demo-md-syntax" aria-hidden="true">
              `
            </span>
            <code className="demo-inline-code">{b3.code}</code>
            <span className="demo-md-syntax" aria-hidden="true">
              `
            </span>
            {b3.middle}
            <DiffWord diff={b3.diff} phase={phase} />
            {b3.suffix}
          </li>
        </ul>

        <p className="demo-md-quote">
          <span className="demo-md-syntax" aria-hidden="true">
            &gt;{" "}
          </span>
          {content.quotePrefix}
          <DiffWord diff={content.quoteDiff} phase={phase} />
          {content.quoteSuffix}
        </p>
      </div>
    </div>
  );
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
  const userInteractedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!active) {
      userInteractedRef.current = false;
      setTranslated(false);
      return;
    }
    if (reducedMotion || userInteractedRef.current) {
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setTranslated(true);
    }, 1050);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, reducedMotion]);

  const handleToggle = () => {
    userInteractedRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTranslated((prev) => !prev);
  };

  const doc = translated ? content.translated : content.original;

  return (
    <div
      className="demo-window"
      role="region"
      aria-label={content.regionLabel}
      data-demo-kind="translate"
      data-translated={translated ? "true" : "false"}
      data-reduced-motion={reducedMotion ? "true" : undefined}
    >
      <div className="demo-titlebar">
        <div className="demo-titlebar-left">
          <TrafficLights />
          <span className="demo-filename">{content.filename}</span>
        </div>
        <div className="demo-titlebar-right">
          <span className="demo-status" aria-live="polite">
            {translated ? content.statusTranslated : content.statusOriginal}
          </span>
          <div className="demo-toolbar-pill">
            <button
              type="button"
              className="demo-translate-btn"
              aria-pressed={translated}
              onClick={handleToggle}
              tabIndex={active ? 0 : -1}
            >
              <TranslateIcon />
              <span>
                {translated ? content.originalLabel : content.translateLabel}
              </span>
            </button>
            <span
              className="demo-reader-glyph"
              title={content.readerTitle}
              aria-hidden="true"
            >
              <ReaderIcon />
            </span>
          </div>
        </div>
      </div>

      <div className="demo-body demo-reader" lang={doc.lang}>
        <div key={translated ? "translated" : "original"} className="demo-reader-flow">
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
          <pre className="demo-code-block">
            <code>{content.codeBlock}</code>
          </pre>
          <p className="demo-reader-footer">{doc.footer}</p>
        </div>
      </div>
    </div>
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
