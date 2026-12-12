"use client";

import { useRef } from "react";
import Image from "next/image";
import { useLang } from "@/components/LangProvider";
import { Artboard } from "@/components/ui/Artboard";
import { Em } from "@/components/ui/Em";
import { PageFooter } from "@/components/ui/PageFooter";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SlashLink } from "@/components/ui/SlashLink";
import { useReveal } from "@/components/ui/useReveal";
import { about, type TextRun } from "@/content/about";
import { desktopSizes, mobileSizes } from "@/lib/breakpoints";
import { BEHANCE_PROFILE, TELEGRAM } from "@/content/links";
import { TouchLens } from "@/components/lens/TouchLens";
import { AboutPet } from "./AboutPet";
import styles from "./About.module.css";

const PETS = [
  {
    halftone: "/img/about-pet-halloween-ht.webp",
    color: "/img/about-pet-halloween-color.webp",
  },
  {
    halftone: "/img/about-pet-siamese-ht.webp",
    color: "/img/about-pet-siamese-color.webp",
  },
  {
    halftone: "/img/about-pet-tortie-ht.webp",
    color: "/img/about-pet-tortie-color.webp",
  },
] as const;

function Runs({ runs }: { runs: TextRun[] }) {
  return runs.map((run, i) =>
    run.em ? <Em key={i}>{run.text}</Em> : <span key={i}>{run.text}</span>
  );
}

function OxWrap({ text }: { text: string }) {
  const match = text.match(/^(\(\s*)([\s\S]*?)(\s*\))([\s\S]*)$/);
  if (!match) {
    return (
      <>
        <span className={styles.ox}>( </span>
        {text}
        <span className={styles.ox}> )</span>
      </>
    );
  }
  const tail = match[4].trim();
  return (
    <>
      <span className={styles.ox}>{match[1]}</span>
      {match[2]}
      <span className={styles.ox}>{match[3]}</span>
      {tail ? <span className={styles.oxTail}>{tail}</span> : null}
    </>
  );
}

function Layers({
  alt,
  sizes,
  lens,
}: {
  alt: string;
  sizes: string;
  lens?: boolean;
}) {
  return (
    <div className={styles.stack}>
      <Image
        className={styles.photo}
        src="/img/about-portrait-halftone.webp"
        alt={alt}
        width={1240}
        height={1550}
        sizes={sizes}
        draggable={false}
      />
      <div className={styles.lens} aria-hidden>
        <Image
          className={`${styles.photo} ${styles.lensImg}`}
          {...(lens ? { "data-lens-img": "" } : {})}
          src="/img/about-portrait-color.webp"
          alt=""
          width={1240}
          height={1550}
          sizes={sizes}
          draggable={false}
        />
      </div>
    </div>
  );
}

function Body({ paragraphs }: { paragraphs: [TextRun[], TextRun[]] }) {
  return (
    <div className={styles.body}>
      {paragraphs.map((runs, i) => (
        <p key={i} data-reveal="">
          <Runs runs={runs} />
        </p>
      ))}
    </div>
  );
}

function Links({ behance, telegram }: { behance: string; telegram: string }) {
  return (
    <>
      <SlashLink href={BEHANCE_PROFILE} external>
        {behance}
      </SlashLink>
      <SlashLink href={TELEGRAM} external>
        {telegram}
      </SlashLink>
    </>
  );
}

export function About() {
  const rootRef = useRef<HTMLElement>(null);
  const { lang } = useLang();
  const t = about[lang];

  useReveal(rootRef);

  const pets = (sizes: string) =>
    PETS.map((pet, i) => (
      <AboutPet
        key={`${sizes}-${pet.halftone}`}
        caption={t.pets[i]}
        halftone={pet.halftone}
        color={pet.color}
        sizes={sizes}
      />
    ));

  return (
    <section id="about" ref={rootRef} className={styles.section}>
      <Artboard as="div" className={styles.desk}>
        <PageHeader
          label={t.headerLeft}
          center={t.headerCenter}
          right={t.headerRight}
        />
        <div className={styles.rule} data-reveal="rule" aria-hidden />

        <div
          className={styles.portrait}
          data-lens="photo"
          data-lens-radius="150"
          data-lens-zoom="1.12"
          data-reveal="clip"
          onClick={(e) => {
            if (window.matchMedia("(pointer: fine)").matches) return;
            e.currentTarget.toggleAttribute("data-developed");
          }}
        >
          <Layers alt={t.figCaption} sizes={desktopSizes("600px")} lens />
        </div>

        <div className={styles.copy}>
          <div className={styles.title} data-reveal="">
            <SectionTitle size={128} em={150}>
              <Runs runs={t.title} />
            </SectionTitle>
          </div>
          <Body paragraphs={t.paragraphs} />
        </div>

        <p className={`${styles.mono} ${styles.off}`} data-reveal="">
          <OxWrap text={t.offScreen} />
        </p>

        <div className={styles.dPets}>{pets(desktopSizes("188px"))}</div>

        <div className={styles.dLinks} data-reveal="">
          <Links behance={t.linkBehance} telegram={t.linkTelegram} />
        </div>

        <p className={`${styles.mono} ${styles.figcap}`} data-reveal="">
          <span className={styles.capHover}>{t.figCaption}</span>
          <span className={styles.capLens}>{t.figCaptionOn}</span>
          <span className={styles.capTap}>{t.figCaptionTouch}</span>
          <span className={styles.capDone}>{t.figCaptionTouchOn}</span>
        </p>

        <PageFooter left={t.footerLeft} next={t.footerRight} />
      </Artboard>

      <div className={styles.mobile}>
        <div className={styles.mRule} data-reveal="rule" aria-hidden />
        <div className={`${styles.mono} ${styles.mHead}`}>
          <span>
            <OxWrap text={t.headerLeft} />
          </span>
          <span className={styles.mHeadRight}>{t.headerRight}</span>
        </div>

        <div className={styles.mTitle} data-reveal="">
          <SectionTitle size={54} em={64}>
            <Runs runs={t.title} />
          </SectionTitle>
        </div>

        <div className={styles.mFrame}>
          <TouchLens
            className={styles.mShot}
            reveal="clip"
            parkX={0.58}
            parkY={0.34}
            parkR={0.18}
            plate={
              <Image
                className={`${styles.photo} ${styles.lensImg}`}
                src="/img/about-portrait-color.webp"
                alt=""
                width={1240}
                height={1550}
                sizes={mobileSizes("100vw")}
                draggable={false}
              />
            }
          >
            <Image
              className={styles.photo}
              src="/img/about-portrait-halftone.webp"
              alt={t.figCaptionTouch}
              width={1240}
              height={1550}
              sizes={mobileSizes("100vw")}
              draggable={false}
            />
          </TouchLens>
          <p
            className={`${styles.mono} ${styles.mCaption}`}
            data-reveal=""
          >
            <span className={styles.mCapOff}>{t.figCaptionTouch}</span>
            <span className={styles.mCapOn}>{t.figCaptionTouchOn}</span>
          </p>
        </div>

        <div className={styles.mBody}>
          <Body paragraphs={t.paragraphs} />
        </div>

        <p className={`${styles.mono} ${styles.mOff}`} data-reveal="">
          <OxWrap text={t.offScreen} />
        </p>

        <div className={styles.mPets}>{pets(mobileSizes("110px"))}</div>

        <div className={styles.mLinks} data-reveal="">
          <Links behance={t.linkBehance} telegram={t.linkTelegram} />
        </div>

        <div className={styles.mFootRule} aria-hidden />
        <p className={`${styles.mono} ${styles.mNext}`}>
          <OxWrap text={t.footerRight} />
        </p>
      </div>
    </section>
  );
}
