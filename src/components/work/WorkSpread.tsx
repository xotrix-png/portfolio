"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import type { Case } from "@/content/cases";
import type { WorkCopy } from "@/content/work";
import type { Lang } from "@/lib/dictionary";
import { Artboard } from "@/components/ui/Artboard";
import { Em } from "@/components/ui/Em";
import { PageFooter } from "@/components/ui/PageFooter";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CaseLinks } from "./CaseLinks";
import { caseTarget, pad2, withCount } from "./format";
import { MobileCase } from "./WorkMobile";
import { OxText } from "./OxText";
import { TitleRuns } from "./TitleRuns";
import { useScreenReveal } from "./useScreenReveal";
import styles from "./Work.module.css";

function CoverImages({
  item,
  alt,
  preload,
  parallax,
  sizes,
}: {
  item: Case;
  alt: string;
  preload?: boolean;
  parallax?: boolean;
  sizes: string;
}) {
  return (
    <div className={styles.mover} {...(parallax ? { "data-parallax": "" } : {})}>
      <Image
        className={styles.photo}
        src={item.coverHt}
        alt={alt}
        width={2080}
        height={1440}
        sizes={sizes}
        preload={preload}
        draggable={false}
      />
      <div className={styles.colorLayer} aria-hidden>
        <Image
          className={`${styles.photo} ${styles.colorImg}`}
          data-lens-img
          src={item.cover}
          alt=""
          width={2080}
          height={1440}
          sizes={sizes}
          preload={preload}
          draggable={false}
        />
      </div>
    </div>
  );
}

function DesktopCover({
  href,
  top,
  pill,
  children,
}: {
  href: string | null;
  top: number;
  pill: string;
  children: ReactNode;
}) {
  const shared = {
    className: `${styles.cover} ${styles.coverDesktop}`,
    style: { top },
    "data-reveal": "clip" as const,
    "data-lens": "photo" as const,
    "data-lens-radius": "200",
    "data-lens-zoom": "1.1",
    "data-lens-pill": pill,
  };
  if (!href) return <div {...shared}>{children}</div>;
  const external = href.startsWith("http");
  return (
    <a
      {...shared}
      href={href}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {children}
    </a>
  );
}

function Crops({ top }: { top: number }) {
  const marks = [
    [styles.cropTl, 50, top - 14],
    [styles.cropTr, 1100, top - 14],
    [styles.cropBl, 50, top + 716],
    [styles.cropBr, 1100, top + 716],
  ] as const;
  return marks.map(([corner, left, y]) => (
    <span
      key={`${left}-${y}`}
      className={`${styles.crop} ${corner}`}
      style={{ left, top: y }}
      data-reveal
      aria-hidden
    />
  ));
}

export function WorkSpread({
  item,
  index,
  featuredCount,
  totalCases,
  next,
  t,
  lang,
}: {
  item: Case;
  index: number;
  featuredCount: number;
  totalCases: number;
  next: Case | null;
  t: WorkCopy;
  lang: Lang;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScreenReveal(ref);

  const meta = item[lang];
  const isFirst = index === 0;
  const T = isFirst ? 272 : 148;
  const n = pad2(index + 1);
  const total = pad2(featuredCount);
  const href = caseTarget(item);

  return (
    <div
      ref={ref}
      id={`work-${item.slug}`}
      data-screen=""
      className={styles.screen}
    >
      <Artboard as="div">
        <PageHeader
          label={t.headerLeft}
          center={t.headerCenter}
          right={t.headerRight}
        />

        {isFirst ? (
          <>
            <div className={styles.titleA} data-reveal>
              <SectionTitle sup={`(${total})`}>
                <TitleRuns runs={t.titleA} />
              </SectionTitle>
            </div>
            <p className={`${styles.mono} ${styles.introA}`} data-reveal>
              {t.introA1}
              <br />
              {t.introA2Before}
              <a className={styles.ox} href="#work-all">
                {t.introA2Link}
              </a>
              {t.introA2After}
            </p>
          </>
        ) : null}

        <div
          className={`${styles.mono} ${styles.counter} ${isFirst ? styles.counterFirst : styles.counterRest}`}
          data-reveal
        >
          <b>{n}</b>
          {" / "}
          {total}
        </div>

        <Crops top={T} />

        <DesktopCover href={href} top={T} pill={t.lensPillCover}>
          <CoverImages
            item={item}
            alt={meta.caption}
            preload={isFirst}
            parallax
            sizes="1040px"
          />
        </DesktopCover>

        <div
          className={`${styles.mono} ${styles.caption}`}
          style={{ top: T + 734 }}
          data-reveal
        >
          <span>
            <b>
              {t.figCaptionPrefix}
              {index + 1}
            </b>
            {t.figCaptionRest}
            {meta.caption}
          </span>
          <span className={styles.hintRest}>{t.figHint}</span>
          <span className={styles.hintOn}>{t.figHintOn}</span>
        </div>

        <div className={styles.num} style={{ top: T - 10 }} data-reveal>
          <Em>{n}</Em>
          <small className={styles.numSmall}>/ {total}</small>
        </div>

        <h3 className={styles.name} style={{ top: T + 250 }} data-reveal>
          {item.title}
        </h3>

        <div className={styles.niche} style={{ top: T + 352 }} data-reveal>
          <Em>{meta.niche}</Em>
        </div>

        <div className={styles.spec} style={{ top: T + 438 }}>
          <div className={styles.specRow} data-reveal>
            <span className={styles.mono}>{t.specNiche}</span>
            <span className={styles.specVal}>{meta.niche}</span>
          </div>
          <div className={styles.specRow} data-reveal>
            <span className={styles.mono}>{t.specScope}</span>
            <span className={styles.specVal}>{meta.scope.join(" · ")}</span>
          </div>
          <div className={styles.specRow} data-reveal>
            <span className={styles.mono}>{t.specBuilt}</span>
            <span className={styles.specVal}>{meta.built}</span>
          </div>
          <div className={`${styles.specRow} ${styles.specLast}`} data-reveal>
            <span className={styles.mono}>{t.specDone}</span>
            <span className={styles.specVal}>
              {t.doneName}{" "}
              <i>{item.hasDev ? t.doneWithDev : t.doneDesignOnly}</i>
            </span>
          </div>
        </div>

        <div className={styles.links} style={{ top: T + 672 }} data-reveal>
          <CaseLinks item={item} t={t} />
        </div>

        <SpreadFooter
          index={index}
          isFirst={isFirst}
          next={next}
          totalCases={totalCases}
          t={t}
        />
      </Artboard>

      <div className={styles.mobileOnly}>
        <MobileCase
          item={item}
          index={index}
          featuredCount={featuredCount}
          t={t}
          lang={lang}
        />
      </div>
    </div>
  );
}

function SpreadFooter({
  index,
  isFirst,
  next,
  totalCases,
  t,
}: {
  index: number;
  isFirst: boolean;
  next: Case | null;
  totalCases: number;
  t: WorkCopy;
}) {
  if (isFirst) return null;

  if (!next) {
    return (
      <PageFooter
        left={
          <>
            {t.footerCLeftLead}{" "}
            <a className={styles.oxLink} href="#work-all">
              <b>{withCount(t.footerCLeftLink, totalCases)}</b>
            </a>
            {" ↓"}
          </>
        }
        next={<OxText text={t.footerCRight} />}
      />
    );
  }

  return (
    <PageFooter
      left={
        <>
          {t.footerBLeftLead}{" "}
          <b>
            <a href={`#work-${next.slug}`}>
              {pad2(index + 2)} {next.title}
            </a>
          </b>
          {" ↓"}
        </>
      }
      next={
        <>
          <OxText text={t.footerBRightBefore} />
          <a className={styles.oxLink} href="#work-all">
            {withCount(t.footerBRightLink, totalCases)}
          </a>
        </>
      }
    />
  );
}
