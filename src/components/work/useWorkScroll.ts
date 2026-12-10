"use client";

import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Cover parallax: both layers ride one mover, yPercent −3 → +3
 * across the screen. Off for touch, reduced motion, and below 900.
 */
export function useWorkScroll(
  ref: RefObject<HTMLElement | null>,
  desktop: boolean
) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !desktop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const movers = Array.from(
      root.querySelectorAll<HTMLElement>("[data-parallax]")
    );
    if (movers.length === 0) return;

    const ctx = gsap.context(() => {
      for (const el of movers) {
        const trigger = el.closest("[data-screen]") ?? root;
        gsap.fromTo(
          el,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [ref, desktop]);
}
