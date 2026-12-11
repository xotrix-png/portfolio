"use client";

/**
 * Native scroll (Lenis removed: smooth-wheel inertia kept gliding the page
 * after the wheel stopped, which read as "the page jumps back").
 * File name and exports are kept so existing imports keep working.
 * GSAP ScrollTrigger reads the native scroll position directly.
 */
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

gsap.registerPlugin(ScrollTrigger);

let started = false;
let clickListener: ((e: MouseEvent) => void) | null = null;
let loadListener: (() => void) | null = null;

/** Always null now: callers fall back to window.scrollY / window.scrollTo. */
export function getLenis(): null {
  return null;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initLenis() {
  if (typeof window === "undefined" || started) return null;
  started = true;

  // Keep the browser from re-applying an old offset while pin spacers are built.
  ScrollTrigger.clearScrollMemory("manual");
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Same-page #anchors glide with the browser's own smooth scroll.
  clickListener = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.("a[href^='#']");
    if (!a) return;
    const id = (a.getAttribute("href") || "").slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({
      behavior: reducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  };
  document.addEventListener("click", clickListener);

  // One refresh once fonts and the window have loaded.
  const refresh = () => ScrollTrigger.refresh();
  document.fonts.ready.then(() => {
    if (document.readyState === "complete") refresh();
    else {
      loadListener = refresh;
      window.addEventListener("load", loadListener, { once: true });
    }
  });

  return null;
}

/** Smooth-scroll to an element id. Hash prefix is optional. */
export function scrollToId(
  id: string,
  options?: { offset?: number; immediate?: boolean }
) {
  const el = document.getElementById(id.replace(/^#/, ""));
  if (!el) return;
  const behavior: ScrollBehavior =
    options?.immediate || reducedMotion() ? "auto" : "smooth";
  if (options?.offset) {
    const top = el.getBoundingClientRect().top + window.scrollY + options.offset;
    window.scrollTo({ top, behavior });
    return;
  }
  el.scrollIntoView({ behavior, block: "start" });
}

export function destroyLenis() {
  if (clickListener) document.removeEventListener("click", clickListener);
  if (loadListener) window.removeEventListener("load", loadListener);
  clickListener = null;
  loadListener = null;
  started = false;
}
