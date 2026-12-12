"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { UIEvent, KeyboardEvent } from "react";
import { useLang } from "@/components/LangProvider";
import { Artboard } from "@/components/ui/Artboard";
import { Em } from "@/components/ui/Em";
import { PageFooter } from "@/components/ui/PageFooter";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useIsDesktop } from "@/components/ui/useIsDesktop";
import { useReveal } from "@/components/ui/useReveal";
import { process, type ProcessStep } from "@/content/process";
import { DESKTOP_MQ, REDUCED_MOTION_MQ } from "@/lib/breakpoints";
import { ProcessFrame, Runs } from "./ProcessFrame";
import { useProcessScroll } from "./useProcessScroll";
import styles from "./Process.module.css";

const REDUCED = REDUCED_MOTION_MQ;

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false
  );
}

function markerClass(active: number, index: number) {
  const n = index + 1;
  if (active === n) return styles.now;
  if (active > n) return styles.done;
  return "";
}

function Progress({
  steps,
  active,
  bullet,
  className,
}: {
  steps: ProcessStep[];
  active: number;
  bullet: string;
  className?: string;
}) {
  const cls = className ? `${styles.progress} ${className}` : styles.progress;
  return (
    <div className={cls}>
      {steps.map((step, i) => {
        const showBullet = active === i + 1 || (active === 0 && i === 0);
        return (
          <span key={step.num} style={{ display: "contents" }}>
            <span className={markerClass(active, i) || undefined}>
              {showBullet ? <span className={styles.bullet}>{bullet} </span> : null}
              {step.num}
            </span>
            {i < steps.length - 1 ? (
              <span
                className={
                  active > i + 1 ? `${styles.bar} ${styles.barDone}` : styles.bar
                }
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

function pitchOf(el: HTMLElement) {
  const frames = el.querySelectorAll<HTMLElement>("[data-frame]");
  if (frames.length < 2) return 316;
  const pitch = frames[1].offsetLeft - frames[0].offsetLeft;
  return pitch > 0 ? pitch : 316;
}

export function Process() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [pinActive, setPinActive] = useState(0);
  const [swipeActive, setSwipeActive] = useState(0);
  const desktop = useIsDesktop();
  const reduced = useReducedMotion();
  const enabled = desktop && !reduced;
  const { lang } = useLang();
  const t = process[lang];
  const active = enabled ? pinActive : swipeActive;
  const titleLabel = t.title.map((run) => run.text).join("").trim();

  useReveal(rootRef);
  useProcessScroll({
    sectionRef: rootRef,
    trackRef,
    count: t.steps.length,
    enabled,
    setActive: setPinActive,
  });

  const onSwipeScroll = useCallback((e: UIEvent<HTMLDivElement>) => {
    if (
      window.matchMedia(DESKTOP_MQ).matches &&
      !window.matchMedia(REDUCED).matches
    ) {
      return;
    }
    const el = e.currentTarget;
    const frames = el.querySelectorAll<HTMLElement>("[data-frame]");
    const pitch = pitchOf(el);
    const index = Math.round(el.scrollLeft / pitch);
    const clamped = Math.max(0, Math.min(frames.length - 1, index));
    const next = clamped === 0 ? 0 : clamped + 1;
    setSwipeActive((prev) => (prev === next ? prev : next));
  }, []);

  const onSwipeKey = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const el = e.currentTarget;
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const behavior = window.matchMedia(REDUCED).matches ? "auto" : "smooth";
    el.scrollBy({ left: dir * pitchOf(el), behavior });
  }, []);

  const frames = t.steps.map((step, i) => (
    <ProcessFrame
      key={step.num}
      step={step}
      youGetLabel={t.youGetLabel}
      arrow={t.arrow}
      inked={active === i + 1}
    />
  ));

  return (
    <section id="process" ref={rootRef} className={styles.section}>
      <div className={styles.desktop}>
        <Artboard as="div">
          <PageHeader
            label={t.headerLeft}
            center={t.headerCenter}
            right={t.headerRight}
          />

          <div className={styles.title} data-reveal="">
            <SectionTitle size={112} em={136} sup={t.titleSup}>
              <Runs runs={t.title} />
            </SectionTitle>
          </div>

          <p className={styles.serif} data-reveal="">
            <Em>{t.serif}</Em>
          </p>

          <div
            ref={trackRef}
            className={styles.track}
            data-cursor-label={t.cursorLabel}
            tabIndex={0}
            role="group"
            aria-roledescription={t.carousel}
            aria-label={titleLabel}
          >
            {frames}
          </div>

          <Progress steps={t.steps} active={active} bullet={t.bullet} />
          <PageFooter next={t.footerRight} />
        </Artboard>
      </div>

      <div className={styles.mobile}>
        <div className={styles.mRule} data-reveal="rule" aria-hidden />
        <div className={`${styles.mono} ${styles.mHead}`}>
          <span>
            <span className={styles.ox}>( </span>
            {t.headerLeft}
            <span className={styles.ox}> )</span>
          </span>
          <span className={styles.mHeadRight}>{t.headerRight}</span>
        </div>

        <div className={styles.mTitle} data-reveal="">
          <SectionTitle size={50} em={60} sup={t.titleSup}>
            <Runs runs={t.title} />
          </SectionTitle>
        </div>

        <div
          className={styles.mStrip}
          tabIndex={0}
          role="group"
          aria-roledescription={t.carousel}
          aria-label={titleLabel}
          onScroll={onSwipeScroll}
          onKeyDown={onSwipeKey}
        >
          {t.steps.map((step, i) => (
            <ProcessFrame
              key={`m-${step.num}`}
              step={step}
              youGetLabel={t.youGetLabel}
              arrow={t.arrow}
              inked={active === i + 1}
            />
          ))}
        </div>

        <p className={styles.swipe}>{active === 0 ? t.swipe : t.swipeBoth}</p>

        <div className={styles.mFoot}>
          <Progress
            steps={t.steps}
            active={active}
            bullet={t.bullet}
            className={styles.mProgress}
          />
          <p className={styles.mNext}>
            <span className={styles.ox}>( </span>
            {t.footerRightMobile.replace(/^\(\s*/, "").replace(/\s*\).*$/, "")}
            <span className={styles.ox}> )</span>
            {t.footerRightMobile.replace(/^.*\)/, "")}
          </p>
        </div>
      </div>
    </section>
  );
}
