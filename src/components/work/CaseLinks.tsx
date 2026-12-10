import type { ReactNode } from "react";
import type { Case } from "@/content/cases";
import type { WorkCopy } from "@/content/work";
import slash from "@/components/ui/SlashLink.module.css";
import styles from "./Work.module.css";

type Size = "spread" | "index" | "mobile";

export function MarkLink({
  href,
  children,
  note,
  size = "spread",
}: {
  href?: string | null;
  children: ReactNode;
  note?: string;
  size?: Size;
}) {
  const className = [
    slash.link,
    styles.nudge,
    size === "index" ? styles.linkIndex : "",
    size === "mobile" ? styles.linkMobile : "",
  ]
    .filter(Boolean)
    .join(" ");

  const body = (
    <>
      <b className={size === "index" ? styles.slashIndex : slash.slash}>/</b>
      {children}
      <span className={`${slash.arrow} ${styles.arrow}`}>↗</span>
      {note ? <span className={styles.soon}>{note}</span> : null}
    </>
  );

  if (!href) return <span className={className}>{body}</span>;

  const external = href.startsWith("http");
  return (
    <a
      className={className}
      href={href}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {body}
    </a>
  );
}

export function CaseLinks({
  item,
  t,
  size = "spread",
}: {
  item: Case;
  t: WorkCopy;
  size?: Size;
}) {
  const full = size === "spread" || size === "mobile";
  const soon = full ? t.comingSoon : t.indexSoon;
  const concept = full ? t.conceptTag : t.indexConcept;
  const behance = full ? t.linkBehance : t.indexBehance;
  const live = full ? t.linkLive : t.indexLive;

  return (
    <>
      <MarkLink
        href={item.behance}
        note={item.behance ? undefined : soon}
        size={size}
      >
        {behance}
      </MarkLink>
      {item.concept || !item.live ? (
        <span className={styles.tag}>{concept}</span>
      ) : (
        <MarkLink href={item.live} size={size}>
          {live}
        </MarkLink>
      )}
    </>
  );
}
