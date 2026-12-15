"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DESKTOP_MQ, REDUCED_MOTION_MQ, isDesktopViewport } from "@/lib/breakpoints";

gsap.registerPlugin(ScrollTrigger);

/**
 * Reading edge R: at progress 0 the first 4 words are already ink (reference
 * "default" frame), at progress 1 all N words are ink. Word i is solid when
 * R ≥ i + 1 and develops dots → ink while R passes i … i+1.
 */
const R_START = 4;
const PIN_SCREENS = 2.4; // pin length in viewport heights (was 1.2 → developed in a few wheel notches)
const ITEM_THRESHOLDS = [0, 18, 24]; // item 02 lights on "Tilda", 03 on "clean code"

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_MQ).matches;
}

/** Pin / dots off below the desktop artboard, where the single mobile layer is shown. */
function isCompactViewport() {
  return !isDesktopViewport();
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function smoothstep(t: number) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

type Opts = {
  sectionRef: RefObject<HTMLElement | null>;
  getFrame: () => HTMLElement | null;
  getWords: () => (HTMLElement | null)[];
  getItems: () => (HTMLElement | null)[];
  getProgress: () => HTMLElement | null;
  getArrow: () => HTMLElement | null;
  wordCount: number;
  /** Rebuild the pin when the headline is re-split for another language. */
  lang: string;
  onProgress?: (progress: number) => void;
};

export function useManifestoScroll({
  sectionRef,
  getFrame,
  getWords,
  getItems,
  getProgress,
  getArrow,
  wordCount,
  lang,
  onProgress,
}: Opts) {
  const bobTween = useRef<gsap.core.Tween | null>(null);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let cancelled = false;

    const killSectionTriggers = () => {
      ScrollTrigger.getAll().forEach((st) => {
        const trigger = st.trigger;
        if (
          trigger === section ||
          (trigger instanceof Element && section.contains(trigger))
        ) {
          st.kill();
        }
      });
    };

    const setup = async () => {
      await document.fonts.ready;
      if (cancelled) return;
      killSectionTriggers();

      const frame = getFrame();
      if (!frame) return;

      const reduced = prefersReducedMotion();
      const compact = isCompactViewport();
      const N = Math.max(1, wordCount);

      const applyProgress = (progress: number) => {
        const words = getWords();
        const R = R_START + clamp(progress, 0, 1) * (N - R_START);
        for (let i = 0; i < N; i++) {
          const el = words[i];
          if (!el) continue;
          el.style.setProperty("--p", String(clamp(R - i, 0, 1)));
        }

        // Items develop mute → ink as the reading edge reaches them
        const items = getItems();
        for (let k = 0; k < 3; k++) {
          const it = items[k];
          if (!it) continue;
          const amount = smoothstep((R - ITEM_THRESHOLDS[k]) / 2);
          const op = 0.38 + amount * 0.62;
          it.style.setProperty("--it-op", String(op));
          if (op < 0.99) it.setAttribute("data-dim", "1");
          else it.removeAttribute("data-dim");
        }

        const bar = getProgress();
        if (bar) gsap.set(bar, { scaleX: R / N });

        onProgressRef.current?.(progress);

        const arrow = getArrow();
        if (arrow && !reduced && !compact) {
          if (progress >= 0.98) {
            if (!bobTween.current) {
              bobTween.current = gsap.to(arrow, {
                y: 4,
                duration: 1.4,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              });
            }
          } else if (bobTween.current) {
            bobTween.current.kill();
            bobTween.current = null;
            gsap.set(arrow, { y: 0 });
          }
        }
      };

      // Reduced motion: every word already ink, no scrub.
      if (reduced) {
        section.setAttribute("data-solid", "1");
        applyProgress(1);
        getItems().forEach((it) => {
          if (!it) return;
          it.removeAttribute("data-dim");
          it.style.setProperty("--it-op", "1");
        });
        const bar = getProgress();
        if (bar) gsap.set(bar, { scaleX: 1 });
        return () => {};
      }

      // Phone: no pin. Ink tracks the text block, done before the list below.
      if (compact) {
        section.removeAttribute("data-solid");
        applyProgress(0);
        const text = frame.querySelector("[data-m='text']");
        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: text ?? section,
            start: "top 85%",
            end: "bottom 55%",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => applyProgress(self.progress),
          });
        }, section);
        ScrollTrigger.refresh();
        return () => ctx.revert();
      }

      section.removeAttribute("data-solid");
      applyProgress(0);

      const ctx = gsap.context(() => {
        const topRule = frame.querySelector("[data-m='top-rule']");
        const labels = frame.querySelectorAll("[data-m='label']");
        const fig = frame.querySelector("[data-m='fig']");
        const figImg = frame.querySelector("[data-m='fig-img']");
        const crops = frame.querySelectorAll("[data-m='crop']");
        const textBlock = frame.querySelector("[data-m='text']");
        const captionBits = frame.querySelectorAll("[data-m='split']");
        const items = frame.querySelectorAll("[data-m='item']");
        const itemBorders = frame.querySelectorAll("[data-m='item-border']");
        const bottomRule = frame.querySelector("[data-m='bottom-rule']");
        const footBits = frame.querySelectorAll("[data-m='foot']");

        gsap.set(topRule, { scaleX: 0 });
        gsap.set(labels, { opacity: 0, y: 8 });
        if (fig) gsap.set(fig, { clipPath: "inset(100% 0 0 0)" });
        if (figImg)
          gsap.set(figImg, { scale: 1.12, transformOrigin: "50% 50%" });
        gsap.set(textBlock, { y: 20, opacity: 0 });
        gsap.set(crops, { opacity: 0, scale: 0.8 });
        gsap.set(items, { opacity: 0, y: 14 });
        gsap.set(itemBorders, { scaleX: 0 });
        gsap.set(bottomRule, { scaleX: 0 });
        gsap.set(footBits, { opacity: 0, y: 8 });
        captionBits.forEach((el) => {
          gsap.set(el.querySelectorAll("[data-line-inner]"), { yPercent: 100 });
        });

        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power3.out" },
        });
        tl.to(topRule, { scaleX: 1, duration: 0.9, ease: "power3.inOut" }, 0);
        tl.to(
          labels,
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power2.out" },
          0.1
        );
        if (fig) {
          tl.to(
            fig,
            { clipPath: "inset(0% 0 0 0)", duration: 1, ease: "power3.inOut" },
            0.2
          );
        }
        if (figImg) {
          tl.to(figImg, { scale: 1, duration: 1.3, ease: "power3.out" }, 0.2);
        }
        tl.to(textBlock, { y: 0, opacity: 1, duration: 0.9 }, 0.45);
        tl.to(
          crops,
          { opacity: 1, scale: 1, duration: 0.4, stagger: 0.05 },
          0.55
        );
        captionBits.forEach((el, i) => {
          tl.to(
            el.querySelectorAll("[data-line-inner]"),
            { yPercent: 0, duration: 0.7, stagger: 0.08 },
            0.7 + i * 0.08
          );
        });
        tl.to(items, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, 0.9);
        tl.to(
          itemBorders,
          { scaleX: 1, duration: 0.7, ease: "power3.inOut", stagger: 0.1 },
          0.9
        );
        tl.to(
          bottomRule,
          { scaleX: 1, duration: 0.7, ease: "power3.inOut" },
          1.2
        );
        tl.to(footBits, { opacity: 1, y: 0, duration: 0.5 }, 1.2);

        // Start as soon as the section peeks in under the hero, so its header
        // rule/labels are never seen as an empty paper band ("gap").
        ScrollTrigger.create({
          trigger: section,
          start: "top 92%",
          once: true,
          onEnter: () => tl.play(),
        });

        // Pin PIN_SCREENS viewports; scrub ink develop
        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => "+=" + window.innerHeight * PIN_SCREENS,
          pin: true,
          pinSpacing: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyProgress(self.progress),
        });
      }, section);

      ScrollTrigger.refresh();

      return () => {
        bobTween.current?.kill();
        bobTween.current = null;
        ctx.revert();
      };
    };

    let cleanup: (() => void) | undefined;
    setup().then((fn) => {
      cleanup = fn;
    });

    const desktopMq = window.matchMedia(DESKTOP_MQ);
    const onBreakpoint = () => {
      cleanup?.();
      cleanup = undefined;
      setup().then((fn) => {
        if (cancelled) {
          fn?.();
          return;
        }
        cleanup = fn;
      });
    };
    desktopMq.addEventListener("change", onBreakpoint);

    return () => {
      cancelled = true;
      desktopMq.removeEventListener("change", onBreakpoint);
      bobTween.current?.kill();
      bobTween.current = null;
      cleanup?.();
      killSectionTriggers();
    };
  }, [
    sectionRef,
    getFrame,
    getWords,
    getItems,
    getProgress,
    getArrow,
    wordCount,
    lang,
  ]);
}
