import type { MouseEventHandler, ReactNode } from "react";
import styles from "./SlashLink.module.css";

export function SlashLink({
  href,
  children,
  note,
  external,
  className,
  onClick,
}: {
  href: string;
  children: ReactNode;
  note?: string;
  external?: boolean;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <a
      className={className ? `${styles.link} ${className}` : styles.link}
      href={href}
      onClick={onClick}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      <b className={styles.slash}>/</b>
      {children}
      <span className={styles.arrow}>↗</span>
      {note ? <span className={styles.note}>{note}</span> : null}
    </a>
  );
}
