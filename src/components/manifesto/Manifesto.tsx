"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MutableRefObject,
} from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/components/LangProvider";
import { dictionary, type Lang, type ManifestoWord } from "@/lib/dictionary";
import {
  desktopSizes,
  isDesktopViewport,
  mobileArtboardOffset,
  mobileArtboardScale,
} from "@/lib/breakpoints";
import { scrollToId } from "@/lib/lenis";
import { applyTypeFloor } from "@/lib/typeFloor";
import { useManifestoScroll } from "./useManifestoScroll";
import styles from "./Manifesto.module.css";

const DESKTOP = { w: 1920, h: 1080 };
const MOBILE = { w: 390, h: 844 };

function isMobileViewport() {
  return !isDesktopViewport();
}

function splitCaption(rest: string): [string, string] {
  const parts = rest.split(" / ");
  if (parts.length >= 2) return [parts[0], parts.slice(1).join(" / ")];
  return [rest, ""];
}

function renderOneWord(
  w: ManifestoWord,
  i: number,
  lang: Lang,
  mobile: boolean,
  solidOnly: boolean,
  refsArr?: MutableRefObject<(HTMLElement | null)[]>
) {
  // Lens clone: fully developed solid text
  if (solidOnly) {
    const cls = [
      mobile ? styles.mCloneWord : styles.cloneWord,
      w.kind === "em" ? (mobile ? styles.mCloneEm : styles.cloneEm) : "",
      w.kind === "ser" ? (mobile ? styles.mCloneSer : styles.cloneSer) : "",
      lang === "ru" && w.kind !== "normal" ? styles.isRu : "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <span key={`c-${i}`} className={cls} data-t={w.text}>
        {w.text}
        {w.struck ? (
          <span
            className={mobile ? styles.mCloneStrike : styles.cloneStrike}
            aria-hidden
          />
        ) : null}
      </span>
    );
  }

  // Mobile: same dots → ink treatment, driven by scroll (no pin).
  if (mobile) {
    const cls = [
      styles.mWord,
      w.kind === "em" ? styles.mEm : "",
      w.kind === "ser" ? styles.mSer : "",
      lang === "ru" && w.kind !== "normal" ? styles.isRu : "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <span
        key={`w-${i}`}
        ref={(el) => {
          if (refsArr) refsArr.current[i] = el;
        }}
        className={cls}
        data-t={w.text}
        data-m-word
        style={{ "--p": 0 } as CSSProperties}
      >
        <span className={styles.mWordDot} aria-hidden>
          {w.text}
        </span>
        <span className={styles.mWordSolid}>{w.text}</span>
        {w.struck ? <span className={styles.mStrike} aria-hidden /> : null}
      </span>
    );
  }

  const kind =
    w.kind === "em" ? styles.em : w.kind === "ser" ? styles.ser : "";
  const cls = [
    styles.word,
    kind,
    lang === "ru" && w.kind !== "normal" ? styles.isRu : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      key={`w-${i}`}
      ref={(el) => {
        if (refsArr) refsArr.current[i] = el;
      }}
      className={cls}
      data-t={w.text}
      data-m-word
      style={{ "--p": 0 } as CSSProperties}
    >
      <span className={styles.wordDot} aria-hidden>
        {w.text}
      </span>
      <span className={styles.wordSolid}>{w.text}</span>
      {w.struck ? <span className={styles.strike} aria-hidden /> : null}
    </span>
  );
}

function WordSpans({
  words,
  lang,
  mobile,
  refsArr,
  solidOnly = false,
  breakBefore = [],
}: {
  words: ManifestoWord[];
  lang: Lang;
  mobile: boolean;
  refsArr?: MutableRefObject<(HTMLElement | null)[]>;
  solidOnly?: boolean;
  breakBefore?: number[];
}) {
  if (!mobile && breakBefore.length > 0) {
    const starts = [0, ...breakBefore];
    const lines = starts.map((start, li) => {
      const end = li + 1 < starts.length ? starts[li + 1] : words.length;
      return words.slice(start, end).map((w, j) => {
        const i = start + j;
        return renderOneWord(w, i, lang, mobile, solidOnly, refsArr);
      });
    });
    return (
      <>
        {lines.map((line, li) => (
          <span key={`line-${li}`} className={styles.textLine} data-m-line>
            {line}
          </span>
        ))}
      </>
    );
  }

  // Mobile: natural wrap — wrap whole block as one “line” for light scroll fade
  return (
    <span className={styles.textLine} data-m-line>
      {words.map((w, i) =>
        renderOneWord(w, i, lang, mobile, solidOnly, refsArr)
      )}
    </span>
  );
}

export function Manifesto() {
  const { lang } = useLang();

  const sectionRef = useRef<HTMLElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const textBlockRef = useRef<HTMLHeadingElement>(null);
  const textLensRef = useRef<HTMLDivElement>(null);

  const dWordRefs = useRef<(HTMLElement | null)[]>([]);
  const mWordRefs = useRef<(HTMLElement | null)[]>([]);
  const dItemRefs = useRef<(HTMLElement | null)[]>([]);
  const mItemRefs = useRef<(HTMLElement | null)[]>([]);
  const dProgressRef = useRef<HTMLDivElement>(null);
  const mProgressRef = useRef<HTMLDivElement>(null);
  const dArrowRef = useRef<HTMLSpanElement>(null);
  const mArrowRef = useRef<HTMLSpanElement>(null);

  const scaleRef = useRef(1);

  const t = dictionary[lang];
  const words = t.mWords;
  const N = words.length;
  const isRu = lang === "ru";

  /** Keep lens layer pixel-aligned with the headline box (same size/position). */
  const syncTextLensRect = useCallback(() => {
    const text = textBlockRef.current;
    const lens = textLensRef.current;
    if (!text || !lens) return;
    lens.style.left = `${text.offsetLeft}px`;
    lens.style.top = `${text.offsetTop}px`;
    lens.style.width = `${text.offsetWidth}px`;
    lens.style.height = `${text.offsetHeight}px`;
  }, []);

  const measure = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mobile = isMobileViewport();
    const ab = mobile ? MOBILE : DESKTOP;
    // Width-only artboard scale (layout width, excludes scrollbar)
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const scale = mobile ? mobileArtboardScale(vw, ab.w) : vw / ab.w;
    scaleRef.current = scale;
    section.style.width = "100%";
    const frame = mobile ? mobileRef.current : desktopRef.current;
    const other = mobile ? desktopRef.current : mobileRef.current;
    let frameH = ab.h;
    if (frame) {
      const offset = mobile ? mobileArtboardOffset(vw, ab.w, scale) : 0;
      frame.style.transform = offset
        ? `translate3d(${offset}px,0,0) scale(${scale})`
        : `scale(${scale})`;
      frame.style.transformOrigin = "top left";
      applyTypeFloor(frame, scale, mobile ? "mobile" : "desktop");
      if (mobile) {
        frame.style.height = "auto";
        frameH = Math.max(ab.h, Math.ceil(frame.scrollHeight));
        frame.style.height = `${frameH}px`;
      }
    }
    if (other) {
      other.style.transform = "none";
      other.style.height = "";
    }
    section.style.height = `${frameH * scale}px`;
    syncTextLensRect();
  }, [syncTextLensRect, isRu]);

  useLayoutEffect(() => {
    measure();
    let width = window.innerWidth;
    const onResize = () => {
      measure();
      const next = window.innerWidth;
      // A scrollbar showing or hiding changes innerWidth by a few pixels.
      // Refreshing then, after the wheel has stopped, snaps the pinned page.
      if (Math.abs(next - width) < 40) return;
      width = next;
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);
    // Catch late layout / font / browser chrome changes
    const ro = new ResizeObserver(() => measure());
    if (sectionRef.current) ro.observe(sectionRef.current);
    if (textBlockRef.current) ro.observe(textBlockRef.current);
    return () => {
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, [measure]);

  useEffect(() => {
    document.fonts.ready.then(() => {
      measure();
      ScrollTrigger.refresh();
    });
  }, [lang, measure]);

  const getFrame = useCallback(
    () => (isMobileViewport() ? mobileRef.current : desktopRef.current),
    []
  );
  const getWords = useCallback(
    () => (isMobileViewport() ? mWordRefs.current : dWordRefs.current),
    []
  );
  const getItems = useCallback(
    () => (isMobileViewport() ? mItemRefs.current : dItemRefs.current),
    []
  );
  const getProgress = useCallback(
    () => (isMobileViewport() ? mProgressRef.current : dProgressRef.current),
    []
  );
  const getArrow = useCallback(
    () => (isMobileViewport() ? mArrowRef.current : dArrowRef.current),
    []
  );

  useManifestoScroll({
    sectionRef,
    getFrame,
    getWords,
    getItems,
    getProgress,
    getArrow,
    wordCount: N,
    lang,
  });

  const onWorkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("work");
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    scrollToId("work");
  };

  const [capA, capB] = splitCaption(t.mFigCaptionRest);
  const [noteA, noteB] = splitCaption(t.mFigNote);

  const headerLeft = (
    <>
      <span className={styles.ox}>( </span>
      {t.mHeaderLeft}
      <span className={styles.ox}> )</span>
    </>
  );

  const renderItems = (mobile: boolean) => {
    const items = [
      {
        num: "01",
        label: t.mItem1Label,
        title: (
          <>
            {t.mItem1Title}{" "}
            <em className={isRu ? styles.isRu : undefined}>{t.mItem1Em}</em>
          </>
        ),
        text: t.mItem1Text,
        dim: false,
      },
      {
        num: "02",
        label: t.mItem2Label,
        title: (
          <>
            {t.mItem2TitleA}{" "}
            <em className={isRu ? styles.isRu : undefined}>{t.mItem2Em}</em>{" "}
            {t.mItem2TitleB}
          </>
        ),
        text: t.mItem2Text,
        dim: true,
      },
      {
        num: "03",
        label: t.mItem3Label,
        title: (
          <>
            {t.mItem3Title}{" "}
            <em className={isRu ? styles.isRu : undefined}>{t.mItem3Em}</em>
          </>
        ),
        text: t.mItem3Text,
        dim: true,
      },
    ];

    return items.map((it, i) => (
      <div
        key={it.num}
        ref={(el) => {
          if (mobile) mItemRefs.current[i] = el;
          else dItemRefs.current[i] = el;
        }}
        className={mobile ? styles.mIt : styles.it}
        data-m="item"
        data-dim={it.dim ? "1" : undefined}
        style={{ "--it-op": it.dim ? 0.38 : 1 } as CSSProperties}
      >
        {!mobile ? (
          <div className={styles.itBorder} data-m="item-border" aria-hidden />
        ) : null}
        <div className={styles.itRow}>
          <span className={styles.mono}>
            <span className={styles.ox}>{it.num}</span>
            {" — "}
            {it.label}
          </span>
          <span className={styles.itSlash} aria-hidden>
            /
          </span>
        </div>
        <div
          className={mobile ? styles.mItTitle : styles.itTitle}
          data-it-title
        >
          {it.title}
        </div>
        <p className={mobile ? styles.mItText : styles.itText} data-it-text>
          {it.text}
        </p>
      </div>
    ));
  };

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className={styles.section}
      style={{ "--photo-lr": "96px" } as CSSProperties}
    >
      <div className={styles.stage}>
        <div
          ref={desktopRef}
          className={`${styles.frame} ${styles.desktop}`}
          data-cursor-frame="manifesto-desktop"
          data-type-frame=""
        >
          <div
            className={styles.rule}
            data-m="top-rule"
            style={{ left: 64, right: 64, top: 64 }}
            aria-hidden
          />

          <div
            className={`${styles.a} ${styles.mono} ${styles.labelL}`}
            data-m="label"
          >
            {headerLeft}
          </div>
          <div
            className={`${styles.a} ${styles.mono} ${styles.labelC}`}
            data-m="label"
          >
            {t.mHeaderCenter}
          </div>
          <div
            className={`${styles.a} ${styles.mono} ${styles.labelR}`}
            data-m="label"
          >
            {t.mHeaderRight}
          </div>

          <div
            className={`${styles.a} ${styles.figWrap}`}
            data-lens="photo"
            data-lens-radius="96"
            data-m="fig"
          >
            <div className={styles.figStack} data-m="fig-img">
              {/* Colour develops only inside the photo lens */}
              <div className={styles.figColor} aria-hidden>
                <Image
                  className={styles.figColorImg}
                  data-lens-img
                  src="/img/manifesto-fig-color.webp"
                  alt=""
                  width={800}
                  height={1000}
                  sizes={desktopSizes("260px")}
                />
              </div>
              <Image
                className={styles.figHalftone}
                src="/img/manifesto-fig-halftone.webp"
                alt={t.mFigAlt}
                width={800}
                height={1000}
                sizes={desktopSizes("260px")}
              />
            </div>
          </div>

          <div
            className={`${styles.crop} ${styles.cropTl}`}
            style={{ left: 52, top: 128 }}
            data-m="crop"
            aria-hidden
          />
          <div
            className={`${styles.crop} ${styles.cropTr}`}
            style={{ left: 318, top: 128 }}
            data-m="crop"
            aria-hidden
          />
          <div
            className={`${styles.crop} ${styles.cropBl}`}
            style={{ left: 52, top: 459 }}
            data-m="crop"
            aria-hidden
          />
          <div
            className={`${styles.crop} ${styles.cropBr}`}
            style={{ left: 318, top: 459 }}
            data-m="crop"
            aria-hidden
          />

          <div
            className={`${styles.a} ${styles.mono} ${styles.caption}`}
            data-m="split"
          >
            <span className={styles.lineMask}>
              <span className={styles.lineInner} data-line-inner>
                <b>{t.mFigCaptionBold}</b>
                {capA}
              </span>
            </span>
            {capB ? (
              <span className={styles.lineMask}>
                <span className={styles.lineInner} data-line-inner>
                  {capB}
                </span>
              </span>
            ) : null}
          </div>

          <div
            className={`${styles.a} ${styles.serif} ${styles.figNote}${isRu ? ` ${styles.ruItalic}` : ""}`}
            data-m="split"
          >
            <span className={styles.lineMask}>
              <span className={styles.lineInner} data-line-inner>
                {noteA}
              </span>
            </span>
            {noteB ? (
              <span className={styles.lineMask}>
                <span className={styles.lineInner} data-line-inner>
                  {noteB}
                </span>
              </span>
            ) : null}
          </div>

          <h2
            ref={textBlockRef}
            className={`${styles.a} ${styles.textBlock}${isRu ? ` ${styles.textRu}` : ""}`}
            data-m="text"
            data-lens="text"
            data-cursor="text-lens"
          >
            <WordSpans
              key={lang}
              words={words}
              lang={lang}
              mobile={false}
              refsArr={dWordRefs}
              breakBefore={t.mBreakBefore}
            />
          </h2>

          <div
            ref={textLensRef}
            className={styles.textLensLayer}
            data-lens-surface="text"
            aria-hidden
          >
            <div className={styles.textLensGlass} />
            <div
              className={`${styles.textLensClone}${isRu ? ` ${styles.textRu}` : ""}`}
              data-lens-clone
            >
              <WordSpans
                key={`${lang}-lens`}
                words={words}
                lang={lang}
                mobile={false}
                solidOnly
                breakBefore={t.mBreakBefore}
              />
            </div>
          </div>

          {/* Callback refs assign when the node commits, not during render. */}
          {/* eslint-disable-next-line react-hooks/refs */}
          <div className={styles.items}>{renderItems(false)}</div>

          <div
            className={`${styles.a} ${styles.progressTrack}`}
            data-m="bottom-rule"
            aria-hidden
          >
            <div ref={dProgressRef} className={styles.progressBar} />
          </div>

          <a
            href="#work"
            className={`${styles.a} ${styles.linkWork} ${styles.sl}`}
            data-m="foot"
            onClick={onWorkClick}
          >
            <b>/</b>
            {t.mLinkWork}{" "}
            <span ref={dArrowRef} className={styles.linkArrow}>
              ↓
            </span>
          </a>
          <div
            className={`${styles.a} ${styles.mono} ${styles.bottomRight}`}
            data-m="foot"
          >
            <span className={styles.ox}>( </span>
            {t.mBottomRight}
            <span className={styles.ox}> )</span> next
          </div>

        </div>

        <div
          ref={mobileRef}
          className={`${styles.frame} ${styles.mobile}${isRu ? ` ${styles.mobileRu}` : ""}`}
          data-type-frame=""
        >
          <div
            className={styles.rule}
            data-m="top-rule"
            style={{ left: 20, right: 20, top: 40 }}
            aria-hidden
          />
          <div
            className={`${styles.a} ${styles.mono} ${styles.mLabelL}`}
            data-m="label"
          >
            {headerLeft}
          </div>
          <div
            className={`${styles.a} ${styles.mono} ${styles.mLabelR}`}
            data-m="label"
          >
            {t.mHeaderRight}
          </div>

          <h2 className={`${styles.a} ${styles.mTextBlock}`} data-m="text">
            <WordSpans
              key={`${lang}-m`}
              words={words}
              lang={lang}
              mobile
              refsArr={mWordRefs}
            />
          </h2>

          {/* eslint-disable-next-line react-hooks/refs */}
          <div className={styles.mItems}>{renderItems(true)}</div>

          <div className={styles.mBottom}>
            <div
              className={styles.mProgressTrack}
              data-m="bottom-rule"
              aria-hidden
            >
              <div ref={mProgressRef} className={styles.progressBar} />
            </div>
            <div className={styles.mFootRow} data-m="foot">
              <a
                href="#work"
                className={`${styles.mLinkWork} ${styles.sl}`}
                onClick={onWorkClick}
              >
                <b>/</b>
                {t.mLinkWork}{" "}
                <span ref={mArrowRef} className={styles.linkArrow}>
                  ↓
                </span>
              </a>
              <div className={`${styles.mono} ${styles.mBottomRight}`}>
                <span className={styles.ox}>( </span>
                {t.mBottomRightMobile}
                <span className={styles.ox}> )</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
