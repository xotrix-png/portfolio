import type { CSSProperties, ReactNode } from "react";
import styles from "./SectionTitle.module.css";

/** Desktop title size → italic size, from the design system. */
const EM_FOR_SIZE: Record<number, number> = {
  50: 54,
  86: 96,
  94: 112,
  112: 136,
  128: 150,
  200: 236,
};

export function SectionTitle({
  size = 112,
  em,
  sup,
  children,
  className,
}: {
  size?: number;
  /** Italic size in artboard px. Defaults from the known title sizes. */
  em?: number;
  sup?: string;
  children: ReactNode;
  className?: string;
}) {
  const emSize = em ?? EM_FOR_SIZE[size] ?? 136;
  const style = {
    "--ttl-size": `${size}px`,
    "--em-size": `${emSize}px`,
  } as CSSProperties;

  return (
    <h2
      className={className ? `${styles.ttl} ${className}` : styles.ttl}
      style={style}
    >
      {children}
      {sup ? <sup className={styles.sup}>{sup}</sup> : null}
    </h2>
  );
}
