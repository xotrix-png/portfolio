"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/components/LangProvider";
import { Artboard } from "@/components/ui/Artboard";
import { Em } from "@/components/ui/Em";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SlashLink } from "@/components/ui/SlashLink";
import { useReveal } from "@/components/ui/useReveal";
import { contact, type ContactCopy, type TextRun } from "@/content/contact";
import { BEHANCE_PROFILE, EMAIL, TELEGRAM } from "@/content/links";
import { getLenis } from "@/lib/lenis";
import { ContactForm } from "./ContactForm";
import styles from "./Contact.module.css";

gsap.registerPlugin(ScrollTrigger);

function OxWrap({ text }: { text: string }) {
  return (
    <>
      <span className={styles.ox}>( </span>
      {text}
      <span className={styles.ox}> )</span>
    </>
  );
}

function TitleRuns({ runs }: { runs: TextRun[] }) {
  return runs.map((run, i) =>
    run.em ? (
      <span key={i} className={styles.word} data-title-line="">
        <Em>{run.text}</Em>
      </span>
    ) : (
      <span key={i} className={styles.word} data-title-line="">
        {run.text}
      </span>
    )
  );
}

function ContactTitle({
  t,
  size,
  em,
  onCopy,
}: {
  t: ContactCopy;
  size: number;
  em: number;
  onCopy: (button: HTMLButtonElement) => void;
}) {
  return (
    <SectionTitle size={size} em={em}>
      <button
        type="button"
        className={styles.titleBtn}
        data-cursor-label={t.cursorCopy}
        aria-label={t.copyAria}
        onClick={(event) => onCopy(event.currentTarget)}
      >
        <TitleRuns runs={t.title} />
      </button>
    </SectionTitle>
  );
}

function StatusPill({ text }: { text: string }) {
  return (
    <p className={styles.pill}>
      <span className={styles.dot} aria-hidden="true">
        <span className={styles.dotCore} />
        <span className={styles.dotRing} />
      </span>
      <span className={styles.pillText}>{text}</span>
    </p>
  );
}

function ContactLinks({ t }: { t: ContactCopy }) {
  return (
    <>
      <div data-reveal="">
        <SlashLink className={styles.nudge} href={`mailto:${EMAIL}`}>
          {t.emailLabel}
        </SlashLink>
      </div>
      <div data-reveal="">
        <SlashLink className={styles.nudge} href={TELEGRAM} external>
          {t.telegramLabel}
        </SlashLink>
      </div>
    </>
  );
}

function LangSwitch({
  t,
  lang,
  setLang,
}: {
  t: ContactCopy;
  lang: "en" | "ru";
  setLang: (next: "en" | "ru") => void;
}) {
  return (
    <div className={styles.lang} role="group" aria-label={t.langLabel}>
      <button
        type="button"
        className={lang === "en" ? styles.langOn : undefined}
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
      >
        {t.langEn}
      </button>
      <span className={styles.langSep}>{t.langSep}</span>
      <button
        type="button"
        className={lang === "ru" ? styles.langOn : undefined}
        aria-pressed={lang === "ru"}
        onClick={() => setLang("ru")}
      >
        {t.langRu}
      </button>
    </div>
  );
}

function SiteFooter({
  t,
  lang,
  setLang,
  onTop,
  stacked,
}: {
  t: ContactCopy;
  lang: "en" | "ru";
  setLang: (next: "en" | "ru") => void;
  onTop: () => void;
  stacked?: boolean;
}) {
  return (
    <footer className={stacked ? styles.mFoot : styles.footRow}>
      <p className={styles.copy}>{t.copyright}</p>
      <SlashLink
        className={`${styles.behance} ${styles.nudge}`}
        href={BEHANCE_PROFILE}
        external
      >
        {t.behance}
      </SlashLink>
      <LangSwitch t={t} lang={lang} setLang={setLang} />
      <Em className={styles.colophon}>{t.colophon}</Em>
      <button type="button" className={styles.top} onClick={onTop}>
        {t.backToTop}
      </button>
    </footer>
  );
}

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the textarea path */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Title lines slide in on their own curve. The footer rule draws after
 * the shared reveal so it finishes last. Transform is cleared at rest
 * so the 200px type stays sharp inside the scaled artboard.
 */
function useContactMotion(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lines = Array.from(
      root.querySelectorAll<HTMLElement>("[data-title-line]")
    );
    const footRules = Array.from(
      root.querySelectorAll<HTMLElement>("[data-foot-rule]")
    );
    if (lines.length === 0 && footRules.length === 0) return;

    const ctx = gsap.context(() => {
      if (lines.length) gsap.set(lines, { opacity: 0, y: 40 });
      if (footRules.length) {
        gsap.set(footRules, { scaleX: 0, transformOrigin: "left center" });
      }

      ScrollTrigger.create({
        trigger: root,
        start: "top 75%",
        once: true,
        onEnter: () => {
          if (lines.length) {
            gsap.to(lines, {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.12,
              onComplete: () => {
                gsap.set(lines, { clearProps: "transform" });
              },
            });
          }
          if (footRules.length) {
            gsap.to(footRules, {
              scaleX: 1,
              duration: 1,
              ease: "power3.inOut",
              delay: 0.7,
            });
          }
        },
      });
    }, root);

    return () => ctx.revert();
  }, [ref]);
}

export function Contact() {
  const rootRef = useRef<HTMLElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const labels = useRef({ copy: "", copied: "" });
  const timers = useRef(new Map<HTMLButtonElement, number>());
  const { lang, setLang } = useLang();
  const t = contact[lang];

  useReveal(rootRef);
  useContactMotion(rootRef);

  useEffect(() => {
    labels.current = { copy: t.cursorCopy, copied: t.cursorCopied };
  }, [t.cursorCopy, t.cursorCopied, labels]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  function onCopy(button: HTMLButtonElement) {
    const live = liveRef.current;
    void copyText(EMAIL).then((ok) => {
      if (!ok || !button.isConnected) return;
      const copied = labels.current.copied;
      button.setAttribute("data-cursor-label", copied);
      if (live) live.textContent = copied;
      const prev = timers.current.get(button);
      if (prev) window.clearTimeout(prev);
      const id = window.setTimeout(() => {
        if (button.isConnected) {
          button.setAttribute("data-cursor-label", labels.current.copy);
        }
        if (live && live.textContent === copied) live.textContent = "";
        timers.current.delete(button);
      }, 1600);
      timers.current.set(button, id);
    });
  }

  function onTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, reduce ? { immediate: true } : { duration: 1.6 });
      return;
    }
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <section id="contact" ref={rootRef} className={styles.section}>
      <div className={styles.sr} aria-live="polite" ref={liveRef} />

      <Artboard as="div" className={styles.desk}>
        <PageHeader
          label={t.headerLeft}
          center={t.headerCenter}
          right={t.headerRight}
        />
        <div className={styles.rule} data-reveal="rule" aria-hidden="true" />

        <div className={styles.dTitle}>
          <ContactTitle t={t} size={200} em={236} onCopy={onCopy} />
        </div>

        <div className={styles.dPill} data-reveal="">
          <StatusPill text={t.status} />
        </div>

        <p className={styles.dLead} data-reveal="">
          {t.lead}
        </p>

        <div className={styles.dLinks}>
          <ContactLinks t={t} />
        </div>

        <ContactForm t={t} className={styles.dForm} />

        <div className={styles.footRule} data-foot-rule="" aria-hidden="true" />
        <SiteFooter t={t} lang={lang} setLang={setLang} onTop={onTop} />
      </Artboard>

      <div className={styles.mobile}>
        <div className={styles.mRule} data-reveal="rule" aria-hidden="true" />
        <div className={styles.mHead}>
          <span>
            <OxWrap text={t.headerLeft} />
          </span>
          <span>{t.headerRight}</span>
        </div>

        <div className={styles.mTitle}>
          <ContactTitle t={t} size={64} em={76} onCopy={onCopy} />
        </div>

        <div className={styles.mPill} data-reveal="">
          <StatusPill text={t.status} />
        </div>

        <p className={styles.mLead} data-reveal="">
          {t.lead}
        </p>

        <div className={styles.mLinks}>
          <ContactLinks t={t} />
        </div>

        <ContactForm t={t} className={styles.mForm} />

        <div className={styles.mFootRule} data-foot-rule="" aria-hidden="true" />
        <SiteFooter t={t} lang={lang} setLang={setLang} onTop={onTop} stacked />
      </div>
    </section>
  );
}
