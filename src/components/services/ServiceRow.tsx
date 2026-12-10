"use client";

import type { MouseEvent } from "react";
import type { ServiceRow as ServiceRowData, ServicesCopy } from "@/content/services";
import { SlashLink } from "@/components/ui/SlashLink";
import { TitleRuns } from "./TitleRuns";
import styles from "./Services.module.css";

function RowPanels({
  row,
  t,
  layout,
  onDiscuss,
}: {
  row: ServiceRowData;
  t: ServicesCopy;
  layout: "desktop" | "mobile";
  onDiscuss: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const includedCol = (
    <div className={styles.bodyCol} data-sv-panel="">
      <h6>{t.subIncluded}</h6>
      <ul className={styles.includedList}>
        {row.included.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );

  const builtCol = (
    <div className={styles.bodyCol} data-sv-panel="">
      <h6>{t.subBuilt}</h6>
      <div className={styles.flow}>
        <div className={styles.step}>
          <span className={styles.stepKey}>{t.flowDesign}</span>
          <span className={`${styles.chip} ${styles.chipOx}`}>{t.designChip}</span>
        </div>
        <div className={styles.flowArrow}>↓</div>
        <div className={styles.step}>
          <span className={styles.stepKey}>{row.secondLabel}</span>
          <div className={styles.chips}>
            {row.secondChips.map((chip) => (
              <span key={chip} className={styles.chip}>
                {chip}
              </span>
            ))}
          </div>
        </div>
        <p className={`${styles.mono} ${styles.flowNote}`}>{row.secondNote}</p>
      </div>
    </div>
  );

  const nextCol = (
    <div className={styles.bodyCol} data-sv-panel="">
      <h6>{t.subNext}</h6>
      <p className={styles.nextSerif}>{t.nextText}</p>
      <SlashLink
        href="#contact"
        className={styles.nextLink}
        onClick={onDiscuss}
      >
        {t.nextLink}
      </SlashLink>
    </div>
  );

  if (layout === "mobile") {
    return (
      <>
        {includedCol}
        {builtCol}
        {nextCol}
      </>
    );
  }

  return (
  <>
    <span aria-hidden />
    {includedCol}
    {builtCol}
    {nextCol}
  </>
  );
}

export function ServiceRow({
  layout,
  row,
  t,
  index,
  isOpen,
  isDimmed,
  bodyId,
  cursorLabel,
  onToggle,
  onDiscuss,
}: {
  layout: "desktop" | "mobile";
  row: ServiceRowData;
  t: ServicesCopy;
  index: number;
  isOpen: boolean;
  isDimmed: boolean;
  bodyId: string;
  cursorLabel: string;
  onToggle: () => void;
  onDiscuss: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const rowCls = [
    layout === "desktop" ? styles.row : styles.mRow,
    isOpen ? (layout === "desktop" ? styles.rowOpen : styles.mRowOpen) : "",
    isDimmed ? styles.rowDim : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (layout === "mobile") {
    return (
      <div
        className={rowCls}
        data-sv-row=""
        data-sv-row-index={index}
      >
        <div className={styles.mRowRule} data-reveal="rule" aria-hidden />
        <button
          type="button"
          id={`${bodyId}-head`}
          className={styles.mRowHead}
          aria-expanded={isOpen}
          aria-controls={bodyId}
          data-cursor-label={cursorLabel}
          data-sv-row-head=""
          onClick={onToggle}
        >
          <span className={`${styles.mono} ${styles.mRowNum}`}>{row.num}</span>
          <span className={styles.mRowName} data-sv-dim="">
            <TitleRuns runs={row.name} />
          </span>
          <span className={styles.mRowLiner} data-sv-dim="">
            {row.oneLiner}
          </span>
          <span className={`${styles.icon} ${styles.mToggle}`} aria-hidden />
        </button>
      <div
        className={
          isOpen ? `${styles.mBodyShell} ${styles.mBodyShellOpen}` : styles.mBodyShell
        }
      >
        <div
          id={bodyId}
          className={styles.mRowBody}
          data-sv-body=""
          role="region"
          aria-labelledby={`${bodyId}-head`}
          aria-hidden={!isOpen}
          inert={!isOpen}
        >
          <div className={styles.mRowBodyInner}>
            <RowPanels row={row} t={t} layout="mobile" onDiscuss={onDiscuss} />
          </div>
        </div>
      </div>
      </div>
    );
  }

  return (
    <div className={rowCls} data-sv-row="" data-sv-row-index={index}>
      <div className={styles.rowRule} data-reveal="rule" aria-hidden />
      <button
        type="button"
        id={`${bodyId}-head`}
        className={styles.rowHead}
        aria-expanded={isOpen}
        aria-controls={bodyId}
        data-cursor-label={cursorLabel}
        data-sv-row-head=""
        onClick={onToggle}
      >
        <span className={`${styles.mono} ${styles.rowNum}`}>{row.num}</span>
        <span className={styles.rowName} data-sv-dim="">
          <TitleRuns runs={row.name} />
        </span>
        <span className={styles.rowLiner} data-sv-dim="">
          {row.oneLiner}
        </span>
        <span className={`${styles.icon} ${styles.toggle}`} aria-hidden />
      </button>
      <div
        id={bodyId}
        className={styles.rowClip}
        data-sv-body=""
        role="region"
        aria-hidden={!isOpen}
        aria-labelledby={`${bodyId}-head`}
        inert={!isOpen}
      >
        <div className={styles.rowBody}>
          <RowPanels row={row} t={t} layout="desktop" onDiscuss={onDiscuss} />
        </div>
      </div>
    </div>
  );
}