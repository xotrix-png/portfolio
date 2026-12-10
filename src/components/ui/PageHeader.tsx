import type { ReactNode } from "react";
import styles from "./PageChrome.module.css";

function withOxParens(text: string): ReactNode {
  const match = text.match(/^\(\s*([\s\S]*?)\s*\)\s*([\s\S]*)$/);
  if (match) {
    return (
      <>
        <span className={styles.ox}>( </span>
        {match[1]}
        <span className={styles.ox}> )</span>
        {match[2]}
      </>
    );
  }
  return (
    <>
      <span className={styles.ox}>( </span>
      {text}
      <span className={styles.ox}> )</span>
    </>
  );
}

/**
 * Page header inside a 1920×1080 artboard.
 * `label` is already translated. Pass `n` with a bare name ("Selected work")
 * and the component builds "02 — Selected work". Pass a full inner string
 * ("02 — Selected work" or "( 02 — Selected work )") and `n` is ignored
 * when the label already contains an em dash.
 */
export function PageHeader({
  n,
  label,
  right,
  center = "Nikita — Portfolio, Vol. 01",
}: {
  n?: number;
  label: string;
  right: string;
  center?: string;
}) {
  const inner =
    n != null && !label.includes("—")
      ? `${String(n).padStart(2, "0")} — ${label}`
      : label;

  return (
    <>
      <div className={`${styles.rule} ${styles.headerRule}`} aria-hidden />
      <div className={`${styles.mono} ${styles.headerLabel} ${styles.left}`}>
        {withOxParens(inner)}
      </div>
      <div className={`${styles.mono} ${styles.headerLabel} ${styles.center}`}>
        {center}
      </div>
      <div className={`${styles.mono} ${styles.headerLabel} ${styles.right}`}>
        {right}
      </div>
    </>
  );
}
