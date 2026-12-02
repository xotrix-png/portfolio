"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import { dictionary, type Lang } from "@/lib/dictionary";
import styles from "./Hero.module.css";

const DESKTOP = {
  w: 1920,
  h: 1080,
  lx: 1440,
  ly: 438,
  r: 128,
  photoL: 1030,
  photoT: 128,
  tickGap: 152,
};
const MOBILE = {
  w: 390,
  h: 844,
  lx: 278,
  ly: 476,
  r: 72,
  photoL: 90,
  photoT: 311,
  tickGap: 86,
};

const EMAIL = "mailto:nucleusdesigncom@gmail.com";
const TELEGRAM = "https://t.me/NucleusDesign";
const LANG_KEY = "nikita-lang";

function formatBangkokTime() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isMobileViewport() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 900;
}

export function Hero() {
  const [lang, setLang] = useState<Lang>("en");
  const [time, setTime] = useState("00:00");
  const [activeWork, setActiveWork] = useState(0);
  const [loading, setLoading] = useState(true);

  const heroRef = useRef<HTMLElement>(null);
  const refreshRaf = useRef(0);
  const desktopFrameRef = useRef<HTMLDivElement>(null);
  const mobileFrameRef = useRef<HTMLDivElement>(null);
  const desktopHeadRef = useRef<HTMLHeadingElement>(null);
  const mobileHeadRef = useRef<HTMLHeadingElement>(null);

  const mRingRef = useRef<HTMLDivElement>(null);
  const mCursorRef = useRef<HTMLDivElement>(null);
  const mLensImgRef = useRef<HTMLImageElement>(null);
  const mTickRefs = useRef<(HTMLDivElement | null)[]>([]);

  const pointer = useRef({ x: MOBILE.lx, y: MOBILE.ly });
  const cursorPos = useRef({ x: MOBILE.lx, y: MOBILE.ly });
  const lensPos = useRef({ x: MOBILE.lx, y: MOBILE.ly });
  const frameRect = useRef<DOMRect | null>(null);
  const scaleRef = useRef(1);
  const artboard = useRef(DESKTOP);
  const touching = useRef(false);
  const wandering = useRef(false);
  const rafId = useRef(0);
  const rafRunning = useRef(false);
  const willChangeTimer = useRef(0);
  const animPlayed = useRef(false);
  const readyForWander = useRef(false);
  const isFineRef = useRef(false);
  const reducedRef = useRef(false);

  const t = dictionary[lang];

  const setLangPersist = useCallback((next: Lang) => {
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  /** Mobile-only loupe chrome + CSS vars (desktop uses global SiteCursor) */
  const writeLens = useCallback((lx: number, ly: number, cx: number, cy: number) => {
    const hero = heroRef.current;
    if (!hero) return;
    const ab = MOBILE;

    hero.style.setProperty("--lx", `${lx}px`);
    hero.style.setProperty("--ly", `${ly}px`);
    hero.style.setProperty("--lr", `${ab.r}px`);
    hero.style.setProperty("--cx", `${cx}px`);
    hero.style.setProperty("--cy", `${cy}px`);
    hero.style.setProperty("--cr", `${ab.r}px`);

    const ring = mRingRef.current;
    const cursor = mCursorRef.current;
    const lensImg = mLensImgRef.current;
    const ticks = mTickRefs.current;
    const gap = ab.tickGap;

    if (ring) {
      ring.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      ring.style.willChange = "transform";
      window.clearTimeout(willChangeTimer.current);
      willChangeTimer.current = window.setTimeout(() => {
        if (ring) ring.style.willChange = "auto";
      }, 1000);
    }
    if (cursor) {
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    }
    if (lensImg) {
      lensImg.style.transformOrigin = `${lx - ab.photoL}px ${ly - ab.photoT}px`;
    }

    const tickPos = [
      { x: lx, y: ly - gap },
      { x: lx, y: ly + gap },
      { x: lx - gap, y: ly },
      { x: lx + gap, y: ly },
    ];
    ticks.forEach((el, i) => {
      if (!el) return;
      el.style.transform = `translate3d(${tickPos[i].x}px, ${tickPos[i].y}px, 0)`;
    });
  }, []);

  const refreshFrameRect = useCallback(() => {
    const mobile = artboard.current === MOBILE;
    const frame = mobile ? mobileFrameRef.current : desktopFrameRef.current;
    if (!frame) return null;
    const rect = frame.getBoundingClientRect();
    frameRect.current = rect;
    return rect;
  }, []);

  const measureFrame = useCallback(() => {
    const mobile = isMobileViewport();
    const next = mobile ? MOBILE : DESKTOP;
    const switched = artboard.current !== next;
    artboard.current = next;
    const frame = mobile ? mobileFrameRef.current : desktopFrameRef.current;
    if (!frame || !heroRef.current) return;

    const vw = document.documentElement.clientWidth || heroRef.current.clientWidth;
    const scale = vw / artboard.current.w;
    scaleRef.current = scale;
    const nextH = `${artboard.current.h * scale}px`;
    const heightChanged = heroRef.current.style.height !== nextH;
    heroRef.current.style.height = nextH;
    frame.style.transform = `scale(${scale})`;
    frame.style.transformOrigin = "top left";

    frameRect.current = frame.getBoundingClientRect();

    // The Manifesto pin starts right under the hero: its ScrollTrigger
    // positions must be recomputed whenever the hero height changes,
    // otherwise the pin starts late/early and leaves a paper gap.
    if (heightChanged) {
      cancelAnimationFrame(refreshRaf.current);
      refreshRaf.current = requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    if (switched && !touching.current && artboard.current === MOBILE) {
      const park = { x: MOBILE.lx, y: MOBILE.ly };
      pointer.current = park;
      cursorPos.current = park;
      lensPos.current = park;
      writeLens(park.x, park.y, park.x, park.y);
    }
  }, [writeLens]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "ru") {
        setLang(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      /* ignore */
    }
    setTime(formatBangkokTime());
    const id = window.setInterval(() => setTime(formatBangkokTime()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const fineMq = window.matchMedia("(pointer: fine)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const reduced = motionMq.matches;
      reducedRef.current = reduced;
      const fine = fineMq.matches && !reduced;
      isFineRef.current = fine;
    };
    update();
    fineMq.addEventListener("change", update);
    motionMq.addEventListener("change", update);
    return () => {
      fineMq.removeEventListener("change", update);
      motionMq.removeEventListener("change", update);
    };
  }, []);

  useLayoutEffect(() => {
    measureFrame();
    const onResize = () => measureFrame();
    const onScroll = () => refreshFrameRect();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    // Scrollbar appearing/disappearing changes clientWidth without a resize event
    const ro = new ResizeObserver(() => measureFrame());
    ro.observe(document.documentElement);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(refreshRaf.current);
    };
  }, [measureFrame, refreshFrameRect]);

  // Mobile touch / wander loupe only — desktop cursor lives in SiteCursor
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    pointer.current = { x: MOBILE.lx, y: MOBILE.ly };
    cursorPos.current = { x: MOBILE.lx, y: MOBILE.ly };
    lensPos.current = { x: MOBILE.lx, y: MOBILE.ly };
    if (!isFineRef.current) {
      writeLens(MOBILE.lx, MOBILE.ly, MOBILE.lx, MOBILE.ly);
    }
    wandering.current = false;
    rafRunning.current = false;

    const NEAR = 0.35;
    let wanderT0 = performance.now();

    const toLocal = (clientX: number, clientY: number) => {
      artboard.current = MOBILE;
      const rect = refreshFrameRect();
      if (!rect || rect.width < 1 || rect.height < 1) {
        return { x: MOBILE.lx, y: MOBILE.ly };
      }
      return {
        x: ((clientX - rect.left) / rect.width) * MOBILE.w,
        y: ((clientY - rect.top) / rect.height) * MOBILE.h,
      };
    };

    const stopRaf = () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = 0;
      rafRunning.current = false;
    };

    const tick = (now: number) => {
      // Desktop fine pointer: SiteCursor owns the lens — stop local loop
      if (isFineRef.current) {
        rafRunning.current = false;
        rafId.current = 0;
        return;
      }

      const reduced = reducedRef.current;

      if (
        !touching.current &&
        readyForWander.current &&
        wandering.current &&
        !reduced
      ) {
        const period = 12000;
        const amp = 32;
        const tsec = (now - wanderT0) / period;
        pointer.current = {
          x: MOBILE.lx + Math.sin(tsec * Math.PI * 2) * amp,
          y: MOBILE.ly + Math.cos(tsec * Math.PI * 2 * 0.85) * (amp * 0.7),
        };
      }

      if (reduced) {
        lensPos.current = { ...pointer.current };
        cursorPos.current = { ...pointer.current };
        writeLens(
          lensPos.current.x,
          lensPos.current.y,
          cursorPos.current.x,
          cursorPos.current.y
        );
        rafId.current = requestAnimationFrame(tick);
        return;
      }

      const cEase = touching.current ? 0.32 : 0.28;
      const lEase = touching.current ? 0.3 : 0.14;

      cursorPos.current.x += (pointer.current.x - cursorPos.current.x) * cEase;
      cursorPos.current.y += (pointer.current.y - cursorPos.current.y) * cEase;
      lensPos.current.x += (pointer.current.x - lensPos.current.x) * lEase;
      lensPos.current.y += (pointer.current.y - lensPos.current.y) * lEase;

      writeLens(
        lensPos.current.x,
        lensPos.current.y,
        cursorPos.current.x,
        cursorPos.current.y
      );

      const catchingUp =
        Math.abs(pointer.current.x - lensPos.current.x) > NEAR ||
        Math.abs(pointer.current.y - lensPos.current.y) > NEAR ||
        Math.abs(pointer.current.x - cursorPos.current.x) > NEAR ||
        Math.abs(pointer.current.y - cursorPos.current.y) > NEAR;

      const keepGoing =
        touching.current || catchingUp || wandering.current;

      if (keepGoing) {
        rafId.current = requestAnimationFrame(tick);
      } else {
        lensPos.current = { ...pointer.current };
        cursorPos.current = { ...pointer.current };
        writeLens(
          lensPos.current.x,
          lensPos.current.y,
          cursorPos.current.x,
          cursorPos.current.y
        );
        rafRunning.current = false;
        rafId.current = 0;
      }
    };

    const ensureRaf = () => {
      if (isFineRef.current || rafRunning.current) return;
      rafRunning.current = true;
      rafId.current = requestAnimationFrame(tick);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!e.touches[0] || isFineRef.current) return;
      touching.current = true;
      wandering.current = false;
      const local = toLocal(e.touches[0].clientX, e.touches[0].clientY);
      pointer.current = local;
      if (reducedRef.current) {
        lensPos.current = { ...local };
        cursorPos.current = { ...local };
        writeLens(local.x, local.y, local.x, local.y);
        return;
      }
      ensureRaf();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0] || !touching.current || isFineRef.current) return;
      pointer.current = toLocal(e.touches[0].clientX, e.touches[0].clientY);
      if (reducedRef.current) {
        lensPos.current = { ...pointer.current };
        cursorPos.current = { ...pointer.current };
        writeLens(
          pointer.current.x,
          pointer.current.y,
          pointer.current.x,
          pointer.current.y
        );
        return;
      }
      ensureRaf();
    };

    const onTouchEnd = () => {
      touching.current = false;
      ensureRaf();
    };

    hero.addEventListener("touchstart", onTouchStart, { passive: true });
    hero.addEventListener("touchmove", onTouchMove, { passive: true });
    hero.addEventListener("touchend", onTouchEnd);
    hero.addEventListener("touchcancel", onTouchEnd);

    const fineMq = window.matchMedia("(pointer: fine)");
    const onFineChange = () => {
      isFineRef.current = fineMq.matches && !prefersReducedMotion();
      if (isFineRef.current) stopRaf();
      else ensureRaf();
    };
    fineMq.addEventListener("change", onFineChange);

    const armWander = window.setTimeout(() => {
      if (!isFineRef.current && !touching.current && !prefersReducedMotion()) {
        readyForWander.current = true;
        wandering.current = true;
        wanderT0 = performance.now();
        ensureRaf();
      }
    }, 1600);

    if (!isFineRef.current) ensureRaf();

    return () => {
      hero.removeEventListener("touchstart", onTouchStart);
      hero.removeEventListener("touchmove", onTouchMove);
      hero.removeEventListener("touchend", onTouchEnd);
      hero.removeEventListener("touchcancel", onTouchEnd);
      fineMq.removeEventListener("change", onFineChange);
      window.clearTimeout(armWander);
      stopRaf();
      window.clearTimeout(willChangeTimer.current);
    };
  }, [refreshFrameRect, writeLens]);

  // Load-in (once)
  useEffect(() => {
    if (animPlayed.current) return;
    let ctx: gsap.Context | undefined;
    let cancelled = false;

    const run = async () => {
      await document.fonts.ready;
      if (cancelled) return;

      if (prefersReducedMotion()) {
        setLoading(false);
        animPlayed.current = true;
        readyForWander.current = false;
        return;
      }

      const desktop = !isMobileViewport();
      const headEl = desktop ? desktopHeadRef.current : mobileHeadRef.current;
      // Prefer explicit .hLine spans (keeps italic “refuse” in-line). Fall back to SplitType.
      let lines: NodeListOf<Element> | Element[] | null =
        headEl?.querySelectorAll(`.${styles.hLine}`) ?? null;
      if (headEl && (!lines || lines.length === 0)) {
        new SplitType(headEl, { types: "lines", lineClass: styles.hLine });
        lines = headEl.querySelectorAll(`.${styles.hLine}`);
      }

      ctx = gsap.context(() => {
        const navItems = heroRef.current?.querySelectorAll(`[data-load="nav"]`);
        const name = heroRef.current?.querySelectorAll(
          `.${styles.name}:not(.${styles.nameOx}), .${styles.mName}`
        );
        const nameOx = heroRef.current?.querySelectorAll(`.${styles.nameOxWrap}`);
        const photoStack = heroRef.current?.querySelectorAll(
          `.${styles.block}, .${styles.mBlock}, .${styles.photo}, .${styles.mPhoto}, .${styles.lensColor}`
        );
        const mid = heroRef.current?.querySelectorAll(`[data-load="mid"]`);
        const lensBits = heroRef.current?.querySelectorAll(
          `.${styles.mRing}, .${styles.scaleTag}`
        );
        const foot = heroRef.current?.querySelectorAll(`[data-load="foot"]`);

        gsap.set([navItems, name, nameOx, photoStack, mid, lensBits, foot], {
          opacity: 0,
        });
        if (lines && lines.length) {
          gsap.set(lines, { opacity: 0, y: 24 });
        } else if (headEl) {
          gsap.set(headEl, { opacity: 0 });
        }
        if (name) gsap.set(name, { y: 16 });
        if (photoStack) gsap.set(photoStack, { scale: 1.04, transformOrigin: "50% 40%" });
        gsap.set(`.${styles.mRing}`, { scale: 0.86 });
        setLoading(false);

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.fromTo(
          navItems ?? [],
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.03 },
          0.18
        );
        tl.to(name ?? [], { opacity: 1, y: 0, duration: 0.9 }, 0.32);
        tl.to(nameOx ?? [], { opacity: 1, duration: 0.9 }, 0.32);
        tl.to(photoStack ?? [], { opacity: 1, scale: 1, duration: 0.8 }, 0.46);
        if (lines && lines.length) {
          tl.to(lines, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.62);
        } else if (headEl) {
          tl.to(headEl, { opacity: 1, duration: 0.7 }, 0.62);
        }
        tl.to(mid ?? [], { opacity: 1, duration: 0.5, stagger: 0.04 }, 0.92);
        tl.to(lensBits ?? [], { opacity: 1, duration: 0.5 }, 1.12);
        tl.to(`.${styles.mRing}`, { scale: 1, duration: 0.5 }, 1.12);
        tl.to(foot ?? [], { opacity: 1, duration: 0.4 }, 1.28);
        tl.add(() => {
          readyForWander.current = true;
          // Soft idle wander on touch devices until the first drag
          if (!isFineRef.current) {
            wandering.current = true;
          }
        }, 1.5);
      }, heroRef);

      animPlayed.current = true;
    };

    run();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-split headline when lang changes after first paint — keep simple re-render
  // (load-in only once; lang swap just updates text)

  const workItems = [
    {
      src: "/img/work-01-monterre.webp",
      name: t.work1Name,
      sub: t.work1Sub,
      idx: "01",
    },
    {
      src: "/img/work-02-mark-hollis.webp",
      name: t.work2Name,
      sub: t.work2Sub,
      idx: "02",
    },
    {
      src: "/img/work-03-dolce-vita.webp",
      name: t.work3Name,
      sub: t.work3Sub,
      idx: "03",
    },
  ];

  const renderLangControls = (id: string) => (
    <div
      className={styles.langToggle}
      role="group"
      aria-label="Language"
      data-lang-id={id}
    >
      <button
        type="button"
        className={`${styles.langBtn} ${lang === "en" ? styles.langBtnActive : ""}`}
        onClick={() => setLangPersist("en")}
        aria-pressed={lang === "en"}
      >
        EN
      </button>
      <span className={styles.langSep}>/</span>
      <button
        type="button"
        className={`${styles.langBtn} ${lang === "ru" ? styles.langBtnActive : ""}`}
        onClick={() => setLangPersist("ru")}
        aria-pressed={lang === "ru"}
      >
        RU
      </button>
    </div>
  );

  const refuseClass = lang === "ru" ? styles.ruItalic : undefined;

  return (
    <main
      ref={heroRef}
      className={`${styles.hero} ${loading ? styles.isLoading : ""}`}
      data-lens-scope="hero"
    >
      <div className={styles.stage}>
        {/* ========== DESKTOP FRAME ========== */}
        <div
          ref={desktopFrameRef}
          className={`${styles.frame} ${styles.desktop}`}
          data-cursor-frame="hero-desktop"
          data-photo-l={DESKTOP.photoL}
          data-photo-t={DESKTOP.photoT}
        >
          <header>
            <nav className={styles.nav} data-load="nav">
              <div className={styles.brand}>
                <span className={styles.brandName}>{t.name}</span>
                <span className={styles.mono}>{t.brandRole}</span>
              </div>
              <div className={styles.links}>
                <a href="#work">
                  <span className={styles.linksSlash}>/</span>
                  {t.navWork}
                  <sup className={styles.linksSup}>{t.navWorkSup}</sup>
                </a>
                <a href="#services">
                  <span className={styles.linksSlash}>/</span>
                  {t.navServices}
                </a>
                <a href="#about">
                  <span className={styles.linksSlash}>/</span>
                  {t.navAbout}
                </a>
                <a href="#contact">
                  <span className={styles.linksSlash}>/</span>
                  {t.navContact}
                </a>
              </div>
              <div className={styles.nr}>
                {renderLangControls("desktop")}
                <span className={styles.mono}>
                  <span className={styles.dot} aria-hidden />
                  <b>{t.openFor}</b>
                </span>
                <a className={styles.talk} href={EMAIL}>
                  {t.letsTalk} <span className={styles.talkArrow}>↗</span>
                </a>
              </div>
            </nav>
          </header>

          <div
            className={styles.rule}
            style={{ left: 64, right: 64, top: 78 }}
            data-load="nav"
            aria-hidden
          />
          <div className={`${styles.a} ${styles.mono} ${styles.indexLabel}`} data-load="nav">
            {t.pageIndex}
          </div>
          <div className={`${styles.a} ${styles.mono} ${styles.vol}`} data-load="nav">
            {t.vol}
          </div>
          <div className={`${styles.a} ${styles.mono} ${styles.pageNum}`} data-load="nav">
            {t.pageNum}
          </div>

          <Image
            className={styles.photo}
            src="/img/portrait-halftone.webp"
            alt=""
            width={1702}
            height={2560}
            priority
            sizes="638px"
            aria-hidden
          />
          <div className={styles.block}>
            <Image
              className={styles.blockImg}
              src="/img/portrait-halftone-light.webp"
              alt=""
              width={1702}
              height={2560}
              priority
              sizes="638px"
              aria-hidden
            />
          </div>

          <div className={`${styles.crop} ${styles.cropTl}`} style={{ left: 1172, top: 160 }} data-load="mid" aria-hidden />
          <div className={`${styles.crop} ${styles.cropTr}`} style={{ left: 1690, top: 160 }} data-load="mid" aria-hidden />
          <div className={`${styles.crop} ${styles.cropBl}`} style={{ left: 1172, top: 830 }} data-load="mid" aria-hidden />
          <div className={`${styles.crop} ${styles.cropBr}`} style={{ left: 1690, top: 830 }} data-load="mid" aria-hidden />

          {/* Lens hit area: only the portrait develops colour (256px loupe) */}
          <div
            className={styles.lensHit}
            style={{ left: 1030, top: 128, width: 660, height: 720 }}
            data-lens="photo"
            data-lens-radius="128"
            aria-hidden
          />

          <div className={styles.lensColor} aria-hidden>
            <Image
              className={styles.lensImg}
              data-lens-img
              src="/img/portrait-color.webp"
              alt=""
              width={1702}
              height={2560}
              priority
              sizes="638px"
            />
          </div>

          <div className={`${styles.a} ${styles.mono} ${styles.scaleTag}`} aria-hidden>
            {t.scaleTag}
          </div>

          <div className={`${styles.a} ${styles.serif} ${styles.name}`} data-lens="name">
            {t.name}
          </div>
          <div className={styles.nameOxWrap} aria-hidden>
            <div className={`${styles.a} ${styles.serif} ${styles.name} ${styles.nameOx}`}>
              {t.name}
            </div>
          </div>
          <div className={`${styles.a} ${styles.mono} ${styles.def}`} data-load="mid">
            {t.nameDef[0]}
            <br />
            {t.nameDef[1]}
            <br />
            <span className={styles.ox}>{t.nameDef[2]}</span>
          </div>

          <h1
            ref={desktopHeadRef}
            className={`${styles.a} ${styles.head} ${lang === "ru" ? styles.headRu : ""}`}
          >
            <span className={styles.hLine}>{t.h1a}</span>
            <span className={styles.hLine}>
              {t.h1bBefore}
              <em className={refuseClass}>{t.h1Refuse}</em>
            </span>
            <span className={styles.hLine}>{t.h1c}</span>
          </h1>

          <div
            className={styles.rule}
            style={{ left: 64, width: 1046, top: 770 }}
            data-load="mid"
            aria-hidden
          />

          <div className={`${styles.a} ${styles.sub}`} data-load="mid">
            {t.sub}
            <div className={`${styles.slash} ${styles.sl}`}>
              <a href="#work">
                <b>/</b>
                {t.linkWork}
              </a>
              <a href={EMAIL}>
                <b>/</b>
                {t.linkDiscuss}
              </a>
            </div>
          </div>

          <div className={`${styles.a} ${styles.works}`} data-load="mid">
            <div className={styles.mono}>{t.worksLabel}</div>
            <div className={styles.wrow}>
              {workItems.map((w, i) => (
                <a
                  key={w.idx}
                  href="#work"
                  className={`${styles.w} ${activeWork === i || i === 0 ? styles.wOn : ""}`}
                  onMouseEnter={() => setActiveWork(i)}
                  onFocus={() => setActiveWork(i)}
                  onMouseLeave={() => setActiveWork(0)}
                >
                  <div className={styles.wIm} data-lens="zoom" data-zoom-src={w.src}>
                    <Image
                      src={w.src}
                      alt={w.name}
                      width={640}
                      height={480}
                      sizes="150px"
                    />
                  </div>
                  <p className={styles.wTitle}>
                    <i className={styles.wIdx}>{w.idx}</i>
                    {w.name}
                    <span className={styles.wSub}>{w.sub}</span>
                  </p>
                </a>
              ))}
            </div>
          </div>

          <ul className={`${styles.a} ${styles.svc}`} data-load="mid">
            <li className={`${styles.mono} ${styles.svcLabel}`}>{t.svcLabel}</li>
            <li>
              <i className={styles.svcIdx}>01</i>
              {t.svc1}
            </li>
            <li>
              <i className={styles.svcIdx}>02</i>
              {t.svc2}
            </li>
            <li>
              <i className={styles.svcIdx}>03</i>
              {t.svc3}
            </li>
            <li>
              <i className={styles.svcIdx}>04</i>
              {t.svc4}
            </li>
          </ul>

          <svg
            className={`${styles.a} ${styles.calloutSvg}`}
            width="180"
            height="120"
            data-load="mid"
            aria-hidden
          >
            <path
              d="M3 3 L46 3 L146 100"
              fill="none"
              stroke="#9C958A"
              strokeWidth="1"
            />
            <circle cx="3" cy="3" r="3" fill="#7A1F1A" />
            <circle cx="146" cy="100" r="3" fill="#7A1F1A" />
          </svg>
          <div className={`${styles.a} ${styles.callout}`} data-load="mid">
            <div className={`${styles.serif} ${styles.pov} ${lang === "ru" ? styles.ruItalic : ""}`}>
              {t.povLine1}
              <br />
              {t.povLine2}
            </div>
            <div className={`${styles.mono} ${styles.lensHint}`}>{t.lensHint}</div>
          </div>

          <div className={`${styles.a} ${styles.mono} ${styles.fig}`} data-load="mid">
            <span>
              <b>{t.figPrefix}</b>
              {t.figRest}
            </span>
            <span>{t.lpi}</span>
          </div>

          <div
            className={styles.rule}
            style={{ left: 64, right: 64, top: 1018 }}
            data-load="foot"
            aria-hidden
          />
          <div className={`${styles.a} ${styles.foot}`} data-load="foot">
            <span className={`${styles.mono} ${styles.clock}`}>
              {t.gmtPrefix} <b>{time}</b>
            </span>
            <a className={`${styles.mono} ${styles.footLink}`} href={EMAIL}>
              {t.email}
            </a>
            <a
              className={`${styles.mono} ${styles.footTg}`}
              href={TELEGRAM}
              target="_blank"
              rel="noreferrer"
            >
              <b>/</b>
              <b className={styles.footTgText}>{t.telegram} ↗</b>
            </a>
            <a className={styles.mono} href="#manifesto">
              {lang === "en" ? (
                <>
                  ( scroll ) ↓ — <b>manifesto</b>
                </>
              ) : (
                <>
                  ( листайте ) ↓ — <b>манифест</b>
                </>
              )}
            </a>
          </div>

        </div>

        {/* ========== MOBILE FRAME ========== */}
        <div
          ref={mobileFrameRef}
          className={`${styles.frame} ${styles.mobile}`}
          data-cursor-frame="hero-mobile"
          data-photo-l={MOBILE.photoL}
          data-photo-t={MOBILE.photoT}
        >
          <header>
            <nav className={styles.mNav} data-load="nav">
              <div className={styles.brand}>
                <span className={styles.brandName} style={{ fontSize: 20, marginRight: 0 }}>
                  {t.name}
                </span>
              </div>
              <div className={styles.mNavRight}>
                {renderLangControls("mobile")}
                <button
                  type="button"
                  className={styles.menuBtn}
                  aria-expanded="false"
                  aria-label={t.menu}
                >
                  {t.menu}
                </button>
              </div>
            </nav>
          </header>

          <div className={`${styles.rule} ${styles.mRule}`} data-load="nav" aria-hidden />
          <div className={`${styles.a} ${styles.mono} ${styles.mIndex}`} data-load="nav">
            {t.pageIndex}
          </div>
          <div className={`${styles.a} ${styles.mono} ${styles.mPage}`} data-load="nav">
            {t.pageNum}
          </div>

          <Image
            className={styles.mPhoto}
            src="/img/portrait-halftone.webp"
            alt=""
            width={1702}
            height={2560}
            priority
            sizes="320px"
            aria-hidden
          />
          <div className={styles.mBlock}>
            <Image
              className={styles.mBlockImg}
              src="/img/portrait-halftone-light.webp"
              alt=""
              width={1702}
              height={2560}
              priority
              sizes="320px"
              aria-hidden
            />
          </div>

          <div
            className={styles.lensHit}
            style={{ left: 90, top: 311, width: 320, height: 360 }}
            data-lens="photo"
            data-lens-radius="72"
            aria-hidden
          />

          <div className={styles.lensColor} aria-hidden>
            <Image
              ref={mLensImgRef}
              className={styles.mLensImg}
              data-lens-img
              src="/img/portrait-color.webp"
              alt=""
              width={1702}
              height={2560}
              priority
              sizes="320px"
            />
          </div>

          <div ref={mRingRef} className={`${styles.ring} ${styles.mRing}`} aria-hidden />
          {[0, 1, 2, 3].map((i) => (
            <div
              key={`mt-${i}`}
              ref={(el) => {
                mTickRefs.current[i] = el;
              }}
              className={i < 2 ? styles.tickV : styles.tickH}
              style={{ left: 0, top: 0 }}
              aria-hidden
            />
          ))}

          <div className={`${styles.a} ${styles.serif} ${styles.mName}`}>{t.name}</div>
          <div className={`${styles.a} ${styles.mono} ${styles.mDef}`} data-load="mid">
            {t.nameDefMobile}
          </div>

          <h1
            ref={mobileHeadRef}
            className={`${styles.a} ${styles.mHead} ${lang === "ru" ? styles.mHeadRu : ""}`}
          >
            {lang === "en" ? (
              <>
                <span className={styles.hLine}>Designs &amp; builds brands and</span>
                <span className={styles.hLine}>
                  websites that <em>{t.h1Refuse}</em> to look
                </span>
                <span className={styles.hLine}>like a template.</span>
              </>
            ) : (
              <>
                <span className={styles.hLine}>
                  {t.h1a} {t.h1bBefore.trim()}
                </span>
                <span className={styles.hLine}>
                  <em className={styles.ruItalic}>{t.h1Refuse}</em>
                </span>
                <span className={styles.hLine}>{t.h1c}</span>
              </>
            )}
          </h1>

          <div className={`${styles.a} ${styles.mSide}`} data-load="mid">
            <div className={`${styles.mono} ${styles.mSvc}`}>
              {t.svcLabel}
              <div className={styles.mSvcItems}>
                01 {t.svc1}
                <br />
                02 {t.svc2}
                <br />
                03 {t.svc3short}
                <br />
                04 {t.svc4}
              </div>
            </div>
            <div
              className={`${styles.serif} ${styles.mPov} ${lang === "ru" ? styles.ruItalic : ""}`}
            >
              {t.povLine1}
              <br />
              {t.povLine2}
            </div>
            <div className={`${styles.mono} ${styles.mHint}`}>{t.lensHintMobile}</div>
          </div>

          <div ref={mCursorRef} className={styles.cursor} aria-hidden>
            <div className={styles.mCursorDot} />
          </div>

          <div className={`${styles.a} ${styles.mono} ${styles.mFig}`} data-load="mid">
            <b style={{ color: "var(--ink)", fontWeight: 400 }}>{t.figMobilePrefix}</b>
            {t.figMobileRest}
          </div>

          <div className={`${styles.a} ${styles.mSlash} ${styles.sl}`} data-load="mid">
            <a href="#work">
              <b>/</b>
              {t.linkWorkMobile}
            </a>
            <a href={EMAIL}>
              <b>/</b>
              {t.linkDiscussMobile}
            </a>
          </div>

          <div className={`${styles.a} ${styles.mFoot}`} data-load="foot">
            <span className={`${styles.mono} ${styles.mFootOpen}`}>
              <span className={styles.dot} aria-hidden />
              {t.openFor}
            </span>
            <a className={styles.mono} href="#manifesto">
              {t.scrollMobile}
            </a>
          </div>

          <div className={`${styles.crop} ${styles.cropTl} ${styles.mCropTl}`} data-load="mid" aria-hidden />
          <div className={`${styles.crop} ${styles.cropBl} ${styles.mCropBl}`} data-load="mid" aria-hidden />
        </div>
      </div>
    </main>
  );
}
