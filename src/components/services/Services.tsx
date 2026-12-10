"use client";

import { useCallback, useRef, useState, type MouseEvent } from "react";
import { useLang } from "@/components/LangProvider";
import { Artboard } from "@/components/ui/Artboard";
import { PageFooter } from "@/components/ui/PageFooter";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useIsDesktop } from "@/components/ui/useIsDesktop";
import { useReveal } from "@/components/ui/useReveal";
import { services } from "@/content/services";
import { scrollToId } from "@/lib/lenis";
import { OxText } from "./OxText";
import { ServiceRow } from "./ServiceRow";
import { TitleRuns } from "./TitleRuns";
import { useServicesAccordion } from "./useServicesAccordion";
import styles from "./Services.module.css";

export function Services() {
  const rootRef = useRef<HTMLElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const desktop = useIsDesktop();
  const { lang } = useLang();
  const t = services[lang];

  useReveal(rootRef);
  useServicesAccordion(artboardRef, openIndex, desktop, lang);

  const sectionOpen = openIndex !== null;

  const toggleRow = useCallback((index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  }, []);

  const onDiscuss = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    if (!document.getElementById("contact")) return;
    e.preventDefault();
    scrollToId("contact");
  }, []);

  const sectionCls = [
    styles.section,
    lang === "ru" ? styles.ru : "",
    sectionOpen ? styles.sectionOpen : "",
  ]
    .filter(Boolean)
    .join(" ");

  const builtLine = (
    <p className={`${styles.mono} ${styles.builtMono}`}>
      {t.builtLead}{" "}
      <b>{t.builtPlatforms[0]}</b>
      {" · "}
      <b>{t.builtPlatforms[1]}</b>
      {" · "}
      <b>{t.builtPlatforms[2]}</b>
    </p>
  );

  return (
    <section id="services" ref={rootRef} className={sectionCls}>
      <Artboard as="div">
        <div ref={artboardRef}>
          <PageHeader
            label={t.headerLeft}
            center={t.headerCenter}
            right={t.headerRight}
          />

          <div className={styles.headerCluster} data-sv-title="">
            <div
              className={`${styles.titleBlock} ${styles.titlePos}`}
              data-reveal=""
            >
              <SectionTitle size={112} em={136} sup={t.titleSup}>
                <TitleRuns runs={t.title} />
              </SectionTitle>
            </div>

            <div className={styles.rightBlock} data-sv-title="" data-reveal="">
              <p className={styles.serifLine}>{t.serif}</p>
              {builtLine}
            </div>
          </div>

          <div className={styles.list} data-sv-list="" data-reveal="">
            {t.rows.map((row, index) => {
              const isOpen = openIndex === index;
              const bodyId = `service-body-d-${row.num}`;
              return (
                <ServiceRow
                  key={row.num}
                  layout="desktop"
                  row={row}
                  t={t}
                  index={index}
                  isOpen={isOpen}
                  isDimmed={sectionOpen && !isOpen}
                  bodyId={bodyId}
                  cursorLabel={isOpen ? t.cursorClose : t.cursorOpen}
                  onToggle={() => toggleRow(index)}
                  onDiscuss={onDiscuss}
                />
              );
            })}
          </div>

          <PageFooter left={t.footerLeft} next={t.footerRight} />
        </div>
      </Artboard>

      <div className={styles.mobile}>
        <div className={styles.mRule} aria-hidden />
        <div className={`${styles.mono} ${styles.mHead}`}>
          <span className={styles.mHeadLeft}>
            <span className={styles.ox}>( </span>
            {t.headerLeft}
            <span className={styles.ox}> )</span>
          </span>
          <span className={styles.mHeadRight}>{t.headerRight}</span>
        </div>

        <div className={styles.mTitle} data-reveal="">
          <SectionTitle size={46} em={56} sup={t.titleSup}>
            <TitleRuns runs={t.title} />
          </SectionTitle>
        </div>

        <p className={styles.mSerif} data-reveal="">
          {t.serif}
        </p>

        <div className={styles.mList}>
          {t.rows.map((row, index) => {
            const isOpen = openIndex === index;
            const bodyId = `service-body-m-${row.num}`;
            return (
              <ServiceRow
                key={row.num}
                layout="mobile"
                row={row}
                t={t}
                index={index}
                isOpen={isOpen}
                isDimmed={sectionOpen && !isOpen}
                bodyId={bodyId}
                cursorLabel={isOpen ? t.cursorClose : t.cursorOpen}
                onToggle={() => toggleRow(index)}
                onDiscuss={onDiscuss}
              />
            );
          })}
        </div>

        <div className={styles.mFootRow}>
          <p className={`${styles.mono} ${styles.mFoot}`}>{t.mobileFooterLeft}</p>
          <a className={`${styles.mono} ${styles.mNext}`} href="#process">
            <OxText text={t.mobileFooterRight} />
          </a>
        </div>
      </div>
    </section>
  );
}