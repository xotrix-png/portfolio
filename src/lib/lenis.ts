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

export function initLenis() {
  if (typeof window === "undefined") return null;
  if (lenis) return lenis;

  // Scroll restoration stays manual (also set by an inline script in
  // layout.tsx). Through clearScrollMemory so ScrollTrigger's own refresh does
  // not flip it back to "auto".
  ScrollTrigger.clearScrollMemory("manual");

  lenis = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    anchors: true,
  });

  if (!wired) {
    wired = true;
    lenis.on("scroll", ScrollTrigger.update);
    tickerFn = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.config({ ignoreMobileResize: true });

    // One resize when ScrollTrigger rebuilds pin spacers, so Lenis' scroll
    // limit matches the document in the same turn. No second ticker.
    refreshListener = () => {
      lenis?.resize();
    };
    ScrollTrigger.addEventListener("refresh", refreshListener);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    if (document.readyState === "complete") {
      refresh();
    } else {
      loadListener = refresh;
      window.addEventListener("load", loadListener, { once: true });
    }
  }

  return lenis;
}

/** Smooth-scroll to an element id. Hash prefix is optional. */
export function scrollToId(
  id: string,
  options?: {
    offset?: number;
    immediate?: boolean;
    duration?: number;
    lock?: boolean;
    force?: boolean;
  }
) {
  const raw = id.replace(/^#/, "");
  const hash = `#${raw}`;
  if (lenis) {
    lenis.scrollTo(hash, options);
    return;
  }
  document.getElementById(raw)?.scrollIntoView({ behavior: "smooth" });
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
