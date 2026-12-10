"use client";

import { useRef } from "react";
import { useLang } from "@/components/LangProvider";
import { useIsDesktop } from "@/components/ui/useIsDesktop";
import { cases } from "@/content/cases";
import { work } from "@/content/work";
import { sortCases } from "./format";
import { useWorkScroll } from "./useWorkScroll";
import { WorkIndex } from "./WorkIndex";
import { MobileIntro } from "./WorkMobile";
import { WorkSpread } from "./WorkSpread";
import styles from "./Work.module.css";

export function Work() {
  const rootRef = useRef<HTMLElement>(null);
  const desktop = useIsDesktop();
  useWorkScroll(rootRef, desktop);

  const { lang } = useLang();
  const t = work[lang];
  const sorted = sortCases(cases);
  const featured = sorted.filter((item) => item.featured);

  return (
    <section id="work" ref={rootRef} className={styles.section}>
      <div className={styles.mobileOnly}>
        <MobileIntro t={t} featuredCount={featured.length} />
      </div>
      {featured.map((item, index) => (
        <WorkSpread
          key={item.slug}
          item={item}
          index={index}
          featuredCount={featured.length}
          totalCases={sorted.length}
          next={featured[index + 1] ?? null}
          t={t}
          lang={lang}
        />
      ))}
      <WorkIndex
        cases={sorted}
        featuredCount={featured.length}
        t={t}
        lang={lang}
      />
    </section>
  );
}
