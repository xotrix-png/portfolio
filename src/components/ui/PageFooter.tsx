import type { ReactNode } from "react";
import styles from "./PageChrome.module.css";

function withOxParens(text: string): ReactNode {
  const match = text.match(/^\(\s*([\s\S]*?)\s*\)(\s*)([\s\S]*)$/);
  if (!match) return text;
  const gap = match[2].length > 0 ? " " : "";
  return (
    <>
      <span className={styles.ox}>( </span>
      {match[1]}
      <span className={styles.ox}> )</span>
      {gap}
      {match[3].trimStart()}
    </>
  );
}

/** Footer rule + mono labels inside a 1920×1080 artboard. Strings are already translated. */
export function PageFooter({
  left,
  next,
}: {
  left?: ReactNode;
  next?: ReactNode;
}) {
  return (
    <>
      <div className={`${styles.rule} ${styles.footerRule}`} aria-hidden />
      {left != null ? (
        <div className={`${styles.mono} ${styles.footerLabel} ${styles.left}`}>
          {left}
        </div>
      ) : null}
      {next != null ? (
        <div className={`${styles.mono} ${styles.footerLabel} ${styles.right}`}>
          {typeof next === "string" ? withOxParens(next) : next}
        </div>
      ) : null}
    </>
  );
}
