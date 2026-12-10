"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let wired = false;

export function getLenis() {
  return lenis;
}

export function initLenis() {
  if (typeof window === "undefined") return null;
  if (lenis) return lenis;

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
  wired = false;
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
}
