import { Em } from "@/components/ui/Em";
import type { ProcessStep, TextRun } from "@/content/process";
import { ProcessSketch } from "./ProcessSketch";
import styles from "./Process.module.css";

export function Runs({ runs }: { runs: TextRun[] }) {
  return runs.map((run, i) =>
    run.em ? <Em key={i}>{run.text}</Em> : <span key={i}>{run.text}</span>
  );
}

export function ProcessFrame({
  step,
  youGetLabel,
  arrow,
  inked,
}: {
  step: ProcessStep;
  youGetLabel: string;
  arrow: string;
  inked: boolean;
}) {
  const cls = [styles.frame, inked ? styles.frameActive : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.motion} data-frame="" data-frame-motion="">
      <article className={cls} data-active={inked ? "true" : "false"}>
        <div className={styles.frameInner}>
          <div className={styles.num}>{step.num}</div>
          <div className={styles.sketch}>
            <ProcessSketch step={step.num} />
            <span className={`${styles.tick} ${styles.tl}`} />
            <span className={`${styles.tick} ${styles.tr}`} />
            <span className={`${styles.tick} ${styles.bl}`} />
            <span className={`${styles.tick} ${styles.br}`} />
          </div>
          <h3 className={styles.name}>
            <Runs runs={step.name} />
          </h3>
          <p className={styles.desc}>{step.description}</p>
          <div className={styles.get}>
            <div className={styles.getLabel}>{youGetLabel}</div>
            <p className={styles.getValue}>
              <span className={styles.arrow}>{arrow}</span>
              <Em>{step.youGet}</Em>
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
