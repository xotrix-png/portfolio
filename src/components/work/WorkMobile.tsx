"use client";

import Image from "next/image";
import type { Case } from "@/content/cases";
import type { WorkCopy } from "@/content/work";
import type { Lang } from "@/lib/dictionary";
import { mobileSizes } from "@/lib/breakpoints";
import { Em } from "@/components/ui/Em";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CaseLinks, MarkLink } from "./CaseLinks";
import { pad2 } from "./format";
import { OxText } from "./OxText";
import { TitleRuns } from "./TitleRuns";
import styles from "./Work.module.css";

export function MobileIntro({
  t,
  featuredCount,
}: {
  t: WorkCopy;
  featuredCount: number;
}) {
  return (
    <div className={styles.mIntro}>
      <div className={styles.mRule} aria-hidden />
      <div className={`${styles.mono} ${styles.mHead}`}>
        <span className={styles.mHeadLeft}>
          <span className={styles.ox}>( </span>
          {t.headerLeft}
          <span className={styles.ox}> )</span>
        </span>
        <span className={styles.mHeadRight}>{t.headerRight}</span>
      </div>
      <div className={styles.mTitle}>
        <SectionTitle size={46} em={56} sup={`(${pad2(featuredCount)})`}>
          <TitleRuns runs={t.titleA} />
        </SectionTitle>
      </div>
      <div className={styles.mIntroRow}>
        <p className={styles.mono}>
          {t.introA1}{" "}
          <a className={styles.ox} href="#work-all">
            {t.introA2Link}
          </a>
        </p>
        {featuredCount > 0 ? (
          <p className={`${styles.mono} ${styles.mCount}`}>
            <b>{pad2(1)}</b>
            {" / "}
            {pad2(featuredCount)}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function MobileCase({
  item,
  index,
  featuredCount,
  t,
  lang,
}: {
  item: Case;
  index: number;
  featuredCount: number;
  t: WorkCopy;
  lang: Lang;
}) {
  const meta = item[lang];
  const total = pad2(featuredCount);

  return (
    <article className={styles.mCase}>
      <div className={styles.mFrame}>
        <button
          type="button"
          className={`${styles.cover} ${styles.coverMobile}`}
          onClick={(e) => {
            e.currentTarget.parentElement?.toggleAttribute("data-developed");
          }}
        >
          <span className={styles.stack}>
            <Image
              className={styles.photo}
              src={item.coverHt}
              alt={meta.caption}
              width={2080}
              height={1440}
              sizes={mobileSizes("100vw")}
              draggable={false}
            />
            <span className={styles.colorLayer} aria-hidden>
              <Image
                className={`${styles.photo} ${styles.colorImg}`}
                src={item.cover}
                alt=""
                width={2080}
                height={1440}
                sizes={mobileSizes("100vw")}
                draggable={false}
              />
            </span>
          </span>
        </button>
        <span className={`${styles.crop} ${styles.cropTl} ${styles.mCropTl}`} aria-hidden />
        <span className={`${styles.crop} ${styles.cropBr} ${styles.mCropBr}`} aria-hidden />
      </div>

      <p className={`${styles.mono} ${styles.mCaption}`}>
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
      </p>

      <div className={styles.mNum}>
        <Em>{pad2(index + 1)}</Em>
        <small>/ {total}</small>
      </div>
      <h3 className={styles.mName}>{item.title}</h3>
      <div className={styles.mNiche}>
        <Em>{meta.niche}</Em>
      </div>

      <div className={styles.mSpec}>
        <div className={styles.specRow}>
          <span className={styles.mono}>{t.specScope}</span>
          <span className={styles.specVal}>{meta.scope.join(" · ")}</span>
        </div>
        <div className={`${styles.specRow} ${styles.specLast}`}>
          <span className={styles.mono}>{t.specBuilt}</span>
          <span className={styles.specVal}>{meta.built}</span>
        </div>
      </div>

      <div className={styles.mLinks}>
        <CaseLinks item={item} t={t} size="mobile" />
      </div>
    </article>
  );
}

export function MobileIndex({
  cases,
  featuredCount,
  t,
  lang,
}: {
  cases: Case[];
  featuredCount: number;
  t: WorkCopy;
  lang: Lang;
}) {
  return (
    <div className={styles.mIndex}>
      <div className={styles.mTitle}>
        <SectionTitle size={46} em={56} sup={`(${pad2(cases.length)})`}>
          <span>{t.titleSlash}</span> <TitleRuns runs={t.titleD} />
        </SectionTitle>
      </div>
      <p className={`${styles.mono} ${styles.mIndexIntro}`}>
        {t.introD1} {t.introD2}
      </p>

      <ul className={styles.mList}>
        {cases.map((item, i) => {
          const meta = item[lang];
          return (
            <li key={item.slug} className={styles.mItem}>
              <div className={styles.mItemTop}>
                <span className={styles.idxNum}>{pad2(i + 1)}</span>
                <span className={styles.mItemName}>{item.title}</span>
              </div>
              <p className={styles.mItemNiche}>{meta.niche}</p>
              <div className={styles.mItemLinks}>
                <CaseLinks item={item} t={t} size="index" />
              </div>
            </li>
          );
        })}
        <li className={`${styles.mItem} ${styles.mGhost}`}>
          <div className={styles.mItemTop}>
            <span className={styles.idxNum}>{pad2(cases.length + 1)}</span>
            <span className={styles.mItemName}>{t.ghostTitle}</span>
          </div>
          <p className={`${styles.mItemNiche} ${styles.dim}`}>{t.ghostNiche}</p>
          <div className={styles.mItemLinks}>
            <MarkLink href="#contact" size="mobile">
              {t.ghostLink}
            </MarkLink>
          </div>
        </li>
      </ul>

      <div className={styles.mDiscuss}>
        <MarkLink href="#contact" size="mobile">
          {t.discuss}
        </MarkLink>
      </div>

      <p className={`${styles.mono} ${styles.mFoot}`}>
        {t.footerDFeatured}{" "}
        <b>
          01{"\u2013"}
          {pad2(featuredCount)}
        </b>{" "}
        {t.footerDIndex}{" "}
        <b>
          {pad2(cases.length)} {t.footerDProjects}
        </b>
      </p>
      <a className={`${styles.mono} ${styles.mNext}`} href="#services">
        <OxText text={t.footerDNext} />
      </a>
    </div>
  );
}
