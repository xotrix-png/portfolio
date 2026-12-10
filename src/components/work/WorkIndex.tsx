"use client";

import { useRef } from "react";
import type { Case } from "@/content/cases";
import type { WorkCopy } from "@/content/work";
import type { Lang } from "@/lib/dictionary";
import { Artboard } from "@/components/ui/Artboard";
import { Em } from "@/components/ui/Em";
import { PageFooter } from "@/components/ui/PageFooter";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CaseLinks, MarkLink } from "./CaseLinks";
import { caseTarget, pad2 } from "./format";
import { MobileIndex } from "./WorkMobile";
import { OxText } from "./OxText";
import { TitleRuns } from "./TitleRuns";
import { useScreenReveal } from "./useScreenReveal";
import styles from "./Work.module.css";

function Stretch({ href, label }: { href: string; label: string }) {
  const external = href.startsWith("http");
  return (
    <a
      className={styles.stretch}
      href={href}
      aria-label={label}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    />
  );
}

export function WorkIndex({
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
  const ref = useRef<HTMLDivElement>(null);
  useScreenReveal(ref);

  return (
    <div ref={ref} id="work-all" data-screen="" className={styles.screen}>
      <Artboard as="div">
        <PageHeader
          label={t.headerLeft}
          center={t.headerCenter}
          right={t.headerRight}
        />

        <div className={styles.titleD} data-reveal>
          <SectionTitle sup={`(${pad2(cases.length)})`}>
            <span>{t.titleSlash}</span> <TitleRuns runs={t.titleD} />
          </SectionTitle>
        </div>

        <p className={`${styles.mono} ${styles.introD}`} data-reveal>
          {t.introD1}
          <br />
          {t.introD2}
        </p>

        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`} data-reveal>
            {t.indexHead.map((label, i) => (
              <span
                key={label}
                className={i === t.indexHead.length - 1 ? styles.headEnd : undefined}
              >
                {label}
              </span>
            ))}
          </div>

          {cases.map((item, i) => {
            const meta = item[lang];
            const href = caseTarget(item);
            return (
              <div
                key={item.slug}
                className={`${styles.row} ${styles.caseRow}`}
                data-reveal
                data-lens="preview"
                data-preview-src={item.cover}
                data-preview-label={`${t.lensPillIndexBefore} ${item.title} ${t.lensPillIndexAfter}`}
              >
                {href ? <Stretch href={href} label={item.title} /> : null}
                <span className={styles.idxNum}>{pad2(i + 1)}</span>
                <span className={styles.project}>{item.title}</span>
                <span className={styles.meta}>{meta.niche}</span>
                <span className={styles.meta}>{meta.scope.join(" · ")}</span>
                <div className={styles.rowLinks} data-preview-links="">
                  <CaseLinks item={item} t={t} size="index" />
                </div>
              </div>
            );
          })}

          <div className={`${styles.row} ${styles.ghost}`} data-reveal>
            <Stretch href="#contact" label={t.ghostLink} />
            <span className={styles.idxNum}>{pad2(cases.length + 1)}</span>
            <span className={styles.project}>{t.ghostTitle}</span>
            <span className={`${styles.meta} ${styles.dim}`}>{t.ghostNiche}</span>
            <span className={`${styles.meta} ${styles.dim}`}>{t.ghostScope}</span>
            <div className={styles.rowLinks} data-preview-links="">
              <MarkLink href="#contact" size="index">
                {t.ghostLink}
              </MarkLink>
            </div>
          </div>
        </div>

        <div className={styles.hint} data-reveal>
          <Em>{t.hint}</Em>
        </div>
        <div className={styles.discuss} data-reveal data-preview-links="">
          <MarkLink href="#contact">{t.discuss}</MarkLink>
        </div>

        <PageFooter
          left={
            <>
              {t.footerDFeatured}{" "}
              <b>
                01{"\u2013"}
                {pad2(featuredCount)}
              </b>{" "}
              {t.footerDIndex}{" "}
              <b>
                {pad2(cases.length)} {t.footerDProjects}
              </b>
            </>
          }
          next={
            <a href="#services">
              <OxText text={t.footerDNext} />
            </a>
          }
        />
      </Artboard>

      <div className={styles.mobileOnly}>
        <MobileIndex
          cases={cases}
          featuredCount={featuredCount}
          t={t}
          lang={lang}
        />
      </div>
    </div>
  );
}
