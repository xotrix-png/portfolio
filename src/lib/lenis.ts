"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let refreshListener: (() => void) | null = null;
let loadListener: (() => void) | null = null;
let wired = false;

export function getLenis() {
  return lenis;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initLenis() {
  if (typeof window === "undefined") return null;
  if (lenis) return lenis;

  // Short lerp: the wheel eases for a fraction of a second and then stops.
  // A long glide was still moving when a pin refresh ran, so the page
  // slid back into the section the user had already left.
  lenis = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    anchors: true,
    lerp: 0.22,
    syncTouch: false,
  });

  if (!wired) {
    wired = true;
    lenis.on("scroll", ScrollTrigger.update);
    tickerFn = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.clearScrollMemory("manual");
    ScrollTrigger.config({ ignoreMobileResize: true });

    refreshListener = () => {
      lenis?.resize();
    };
    ScrollTrigger.addEventListener("refresh", refreshListener);

    const refresh = () => {
      if (ScrollTrigger.isScrolling()) return;
      ScrollTrigger.refresh();
    };
    document.fonts.ready.then(() => {
      if (document.readyState === "complete") refresh();
      else {
        loadListener = refresh;
        window.addEventListener("load", loadListener, { once: true });
      }
    });
  }

  return lenis;
}

/** Smooth-scroll to an element id. Hash prefix is optional. */
export function scrollToId(
  id: string,
  options?: { offset?: number; immediate?: boolean }
) {
  const el = document.getElementById(id.replace(/^#/, ""));
  if (!el) return;
  const immediate = options?.immediate || reducedMotion();
  const top =
    el.getBoundingClientRect().top +
    window.scrollY +
    (options?.offset ?? 0);
  if (lenis) {
    lenis.scrollTo(top, immediate ? { immediate: true } : { duration: 0.9 });
    return;
  }
  window.scrollTo({ top, behavior: immediate ? "auto" : "smooth" });
}

export function destroyLenis() {
  if (tickerFn) {
    gsap.ticker.remove(tickerFn);
    tickerFn = null;
  }
  if (refreshListener) {
    ScrollTrigger.removeEventListener("refresh", refreshListener);
    refreshListener = null;
  }
  if (loadListener) {
    window.removeEventListener("load", loadListener);
    loadListener = null;
  }
  wired = false;
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
}
