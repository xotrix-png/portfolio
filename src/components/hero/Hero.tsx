"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import SplitType from "split-type";
import { useLang } from "@/components/LangProvider";
import { TouchLens } from "@/components/lens/TouchLens";
import { EMAIL, TELEGRAM } from "@/content/links";
import {
  COARSE_MQ,
  DESKTOP_MQ,
  FINE_POINTER_MQ,
  REDUCED_MOTION_MQ,
  desktopSizes,
  isDesktopViewport,
  mobileArtboardOffset,
  mobileArtboardScale,
  mobileSizes,
  safeAreaTop,
} from "@/lib/breakpoints";
import { dictionary } from "@/lib/dictionary";
import { applyTypeFloor } from "@/lib/typeFloor";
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
  lx: 204,
  ly: 144,
  r: 72,
  photoL: 40,
  photoT: 0,
  tickGap: 86,
};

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

function subscribeBangkokTime(onChange: () => void) {
  const id = window.setInterval(onChange, 15000);
  return () => window.clearInterval(id);
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_MQ).matches;
}

function isMobileViewport() {
  return !isDesktopViewport();
}

export function Hero() {
  const { lang, setLang } = useLang();
  const time = useSyncExternalStore(
    subscribeBangkokTime,
    formatBangkokTime,
    () => "00:00"
  );
  const [activeWork, setActiveWork] = useState(0);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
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
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const restoreMenuFocus = useRef(false);

  const t = dictionary[lang];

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
    const scale = mobile
      ? mobileArtboardScale(vw, artboard.current.w)
      : vw / artboard.current.w;
    scaleRef.current = scale;
    const safeTop = mobile ? safeAreaTop() : 0;
    applyTypeFloor(frame, scale, mobile ? "mobile" : "desktop");
    if (mobile) frame.style.height = "auto";
    const layoutH = mobile ? frame.offsetHeight : artboard.current.h;
    heroRef.current.style.height = `${layoutH * scale + safeTop}px`;
    const offset = mobile
      ? mobileArtboardOffset(vw, artboard.current.w, scale)
      : 0;
    frame.style.transform = offset
      ? `translate3d(${offset}px,0,0) scale(${scale})`
      : `scale(${scale})`;
    frame.style.transformOrigin = "top left";

    frameRect.current = frame.getBoundingClientRect();

    const loupeOff =
      window.matchMedia(COARSE_MQ).matches ||
      window.matchMedia(REDUCED_MOTION_MQ).matches;
    // Touch and reduced motion: parked developed circle, no tracking.
    if (mobile && loupeOff) {
      writeLens(MOBILE.lx, MOBILE.ly, MOBILE.lx, MOBILE.ly);
    }
    if (switched && !touching.current && artboard.current === MOBILE && !loupeOff) {
      const park = { x: MOBILE.lx, y: MOBILE.ly };
      pointer.current = park;
      cursorPos.current = park;
      lensPos.current = park;
      writeLens(park.x, park.y, park.x, park.y);
    }
  }, [writeLens]);

  useEffect(() => {
    const fineMq = window.matchMedia(FINE_POINTER_MQ);
    const motionMq = window.matchMedia(REDUCED_MOTION_MQ);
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
    };
  }, [measureFrame, refreshFrameRect]);

  // Mobile touch / wander loupe only — desktop cursor lives in SiteCursor.
  // Coarse pointers, no-hover devices, and reduced motion never attach it.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const touchMq = window.matchMedia(COARSE_MQ);
    const motionMq = window.matchMedia(REDUCED_MOTION_MQ);
    let detach = () => {};

    const connect = () => {
      detach();
      detach = () => {};
      if (touchMq.matches || motionMq.matches) return;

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
        y:
          ((clientY - rect.top) / rect.height) *
          (mobileFrameRef.current?.offsetHeight || MOBILE.h),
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

    const fineMq = window.matchMedia(FINE_POINTER_MQ);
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

    detach = () => {
      hero.removeEventListener("touchstart", onTouchStart);
      hero.removeEventListener("touchmove", onTouchMove);
      hero.removeEventListener("touchend", onTouchEnd);
      hero.removeEventListener("touchcancel", onTouchEnd);
      fineMq.removeEventListener("change", onFineChange);
      window.clearTimeout(armWander);
      stopRaf();
      window.clearTimeout(willChangeTimer.current);
    };
    };

    connect();
    touchMq.addEventListener("change", connect);
    motionMq.addEventListener("change", connect);
    return () => {
      detach();
      touchMq.removeEventListener("change", connect);
      motionMq.removeEventListener("change", connect);
    };
  }, [refreshFrameRect, writeLens]);

  const closeMenu = useCallback((restore: boolean) => {
    restoreMenuFocus.current = restore;
    document.documentElement.classList.remove("menu-open");
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const root = menuRef.current;
    const returnFocus = menuBtnRef.current;
    const main = document.querySelector("main");
    const html = document.documentElement;
    html.classList.add("menu-open");
    main?.setAttribute("inert", "");

    const focusable = () => {
      if (!root) return [];
      return Array.from(
        root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")
      );
    };

    const closeBtn = root?.querySelector<HTMLElement>("[data-menu-close]");
    (closeBtn ?? focusable()[0])?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !root?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !root?.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.classList.remove("menu-open");
      main?.removeAttribute("inert");
      if (restoreMenuFocus.current) {
        restoreMenuFocus.current = false;
        returnFocus?.focus();
      }
    };
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_MQ);
    const onChange = () => {
      if (desktopMq.matches) closeMenu(false);
    };
    desktopMq.addEventListener("change", onChange);
    return () => desktopMq.removeEventListener("change", onChange);
  }, [closeMenu]);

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
      const headEl = desktop ? desktopHeadRef.current : null;
      // Prefer explicit .hLine spans (keeps italic “refuse” in-line). Fall back to SplitType.
      // Mobile headline stays visible immediately — it does not wait on this timeline.
      let lines: NodeListOf<Element> | Element[] | null =
        headEl?.querySelectorAll(`.${styles.hLine}`) ?? null;
      if (headEl && (!lines || lines.length === 0)) {
        new SplitType(headEl, { types: "lines", lineClass: styles.hLine });
        lines = headEl.querySelectorAll(`.${styles.hLine}`);
      }

      ctx = gsap.context(() => {
        const navItems = heroRef.current?.querySelectorAll(`[data-load="nav"]`);
        const name = heroRef.current?.querySelectorAll(
          `.${styles.name}:not(.${styles.nameOx})`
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
  }, []);

  // Re-split headline when lang changes after first paint — keep simple re-render
  // (load-in only once; lang swap just updates text)

  const workItems = [
    {
      src: "/img/work-01-monterre.webp",
      name: t.work1Name,
      sub: t.work1Sub,
      idx: "01",
      href: "#work-monterre",
    },
    {
      src: "/img/work-02-mark-hollis.webp",
      name: t.work2Name,
      sub: t.work2Sub,
      idx: "02",
      href: "#work-mark-hollis",
    },
    {
      src: "/img/work-03-dolce-vita.webp",
      name: t.work3Name,
      sub: t.work3Sub,
      idx: "03",
      href: "#work-dolce-vita",
    },
  ];

  const renderLangControls = (id: string) => (
    <div
      className={styles.langToggle}
      role="group"
      aria-label={t.langLabel}
      data-lang-id={id}
    >
      <button
        type="button"
        className={`${styles.langBtn} ${lang === "en" ? styles.langBtnActive : ""}`}
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
      >
        EN
      </button>
      <span className={styles.langSep}>/</span>
      <button
        type="button"
        className={`${styles.langBtn} ${lang === "ru" ? styles.langBtnActive : ""}`}
        onClick={() => setLang("ru")}
        aria-pressed={lang === "ru"}
      >
        RU
      </button>
    </div>
  );

  const refuseClass = lang === "ru" ? styles.ruItalic : undefined;

  return (
    <section
      id="hero"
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
          data-type-frame=""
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
                <a className={styles.talk} href="#contact">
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
            preload
            sizes={desktopSizes("638px")}
            aria-hidden
          />
          <div className={styles.block}>
            <Image
              className={styles.blockImg}
              src="/img/portrait-halftone-light.webp"
              alt=""
              width={1702}
              height={2560}
              sizes={desktopSizes("638px")}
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
              preload
              sizes={desktopSizes("638px")}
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
              <a href="#contact">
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
                  href={w.href}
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
                      sizes={desktopSizes("150px")}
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
            <a className={`${styles.mono} ${styles.footLink}`} href={`mailto:${EMAIL}`}>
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
          data-type-frame=""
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
                  ref={menuBtnRef}
                  type="button"
                  className={styles.menuBtn}
                  aria-expanded={menuOpen}
                  aria-controls="site-menu"
                  aria-label={t.menu}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  {t.menu}
                </button>
              </div>
            </nav>
          </header>

          <div className={`${styles.rule} ${styles.mRule}`} data-load="nav" aria-hidden />
          <div className={styles.mMeta} data-load="nav">
            <div className={`${styles.mono} ${styles.mIndex}`}>{t.pageIndex}</div>
            <div className={`${styles.mono} ${styles.mPage}`}>{t.pageNum}</div>
          </div>

          <div className={`${styles.serif} ${styles.mName}`}>{t.name}</div>
          <div className={`${styles.mono} ${styles.mDef}`} data-load="mid">
            {t.nameDefMobile}
          </div>

          <h1
            ref={mobileHeadRef}
            className={`${styles.mHead} ${lang === "ru" ? styles.mHeadRu : ""}`}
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

          <div className={styles.mSide} data-load="mid">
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

          <div className={styles.mPortrait}>
            <Image
              className={styles.mPhoto}
              src="/img/portrait-halftone.webp"
              alt=""
              width={1702}
              height={2560}
              preload
              sizes={mobileSizes("400px")}
              aria-hidden
            />
            <div className={styles.mBlock}>
              <Image
                className={styles.mBlockImg}
                src="/img/portrait-halftone-light.webp"
                alt=""
                width={1702}
                height={2560}
                sizes={mobileSizes("400px")}
                aria-hidden
              />
            </div>

            <div
              className={styles.lensHit}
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
                preload
                sizes={mobileSizes("400px")}
              />
            </div>

            <TouchLens
              chromeOnly
              className={styles.mTouch}
              parkX={164 / 280}
              parkY={144 / 320}
              parkR={72 / 280}
              plate={
                <Image
                  className={styles.mTouchImg}
                  src="/img/portrait-color.webp"
                  alt=""
                  width={1702}
                  height={2560}
                  sizes={mobileSizes("400px")}
                  draggable={false}
                />
              }
            />

            <div ref={mRingRef} className={`${styles.ring} ${styles.mRing}`} aria-hidden />
            {[0, 1, 2, 3].map((i) => (
              <div
                key={`mt-${i}`}
                ref={(el) => {
                  mTickRefs.current[i] = el;
                }}
                className={i < 2 ? styles.tickV : styles.tickH}
                aria-hidden
              />
            ))}
            <div ref={mCursorRef} className={styles.cursor} aria-hidden>
              <div className={styles.mCursorDot} />
            </div>
            <div className={`${styles.crop} ${styles.cropTl} ${styles.mCropTl}`} aria-hidden />
            <div className={`${styles.crop} ${styles.cropBl} ${styles.mCropBl}`} aria-hidden />
          </div>

          <div className={`${styles.mono} ${styles.mFig}`} data-load="mid">
            <b style={{ color: "var(--ink)", fontWeight: 400 }}>{t.figMobilePrefix}</b>
            {t.figMobileRest}
          </div>

          <div className={`${styles.mSlash} ${styles.sl}`} data-load="mid">
            <a href="#work">
              <b>/</b>
              {t.linkWorkMobile}
            </a>
            <a href="#contact">
              <b>/</b>
              {t.linkDiscussMobile}
            </a>
          </div>

          <div className={styles.mFoot} data-load="foot">
            <span className={`${styles.mono} ${styles.mFootOpen}`}>
              <span className={styles.dot} aria-hidden />
              {t.openFor}
            </span>
            <a className={styles.mono} href="#manifesto">
              {t.scrollMobile}
            </a>
          </div>
        </div>
      </div>
      {menuOpen
        ? createPortal(
            <div
              ref={menuRef}
              id="site-menu"
              className={styles.menu}
              role="dialog"
              aria-modal="true"
              aria-label={t.menuLabel}
            >
              <div className={styles.menuBar}>
                <span className={styles.menuBrand}>{t.name}</span>
                <div className={styles.menuBarRight}>
                  {renderLangControls("menu")}
                  <button
                    type="button"
                    className={styles.menuClose}
                    data-menu-close=""
                    onClick={() => closeMenu(true)}
                  >
                    {t.menuClose}
                  </button>
                </div>
              </div>
              <div className={styles.menuRule} aria-hidden />
              <nav className={styles.menuNav}>
                <a href="#work" onClick={() => closeMenu(false)}>
                  <b>/</b>
                  {t.navWork}
                </a>
                <a href="#services" onClick={() => closeMenu(false)}>
                  <b>/</b>
                  {t.navServices}
                </a>
                <a href="#about" onClick={() => closeMenu(false)}>
                  <b>/</b>
                  {t.navAbout}
                </a>
                <a href="#contact" onClick={() => closeMenu(false)}>
                  <b>/</b>
                  {t.navContact}
                </a>
              </nav>
            </div>,
            document.body
          )
        : null}
    </section>
  );
}
