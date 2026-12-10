"use client";

import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * One entrance for new sections. Mark targets with data-reveal,
 * data-reveal="rule" (scaleX), or data-reveal="clip" (image reveal).
 * Hidden state is applied only when motion is allowed, before paint.
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]")
    );
    if (nodes.length === 0) return;

    const fades: HTMLElement[] = [];
    const rules: HTMLElement[] = [];
    const clips: HTMLElement[] = [];
    for (const el of nodes) {
      const kind = el.getAttribute("data-reveal");
      if (kind === "rule") rules.push(el);
      else if (kind === "clip") clips.push(el);
      else fades.push(el);
    }

    const ctx = gsap.context(() => {
      if (fades.length) gsap.set(fades, { opacity: 0, y: 24 });
      if (rules.length) {
        gsap.set(rules, { scaleX: 0, transformOrigin: "left center" });
      }
      for (const el of clips) {
        gsap.set(el, { clipPath: "inset(0 0 100% 0)" });
        const img = el.tagName === "IMG" ? el : el.querySelector("img");
        if (img) gsap.set(img, { scale: 1.08, transformOrigin: "center center" });
      }

      ScrollTrigger.create({
        trigger: root,
        start: "top 75%",
        once: true,
        onEnter: () => {
          if (fades.length) {
            gsap.fromTo(
              fades,
              { opacity: 0, y: 24 },
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power3.out",
                stagger: 0.07,
              }
            );
          }
          if (rules.length) {
            gsap.to(rules, {
              scaleX: 1,
              duration: 1,
              ease: "power3.inOut",
              transformOrigin: "left",
            });
          }
          if (clips.length) {
            gsap.to(clips, {
              clipPath: "inset(0)",
              duration: 1.1,
              ease: "power3.inOut",
            });
            for (const el of clips) {
              const img = el.tagName === "IMG" ? el : el.querySelector("img");
              if (!img) continue;
              gsap.to(img, {
                scale: 1,
                duration: 1.4,
                ease: "power3.inOut",
                transformOrigin: "center center",
              });
            }
          }
        },
      });
    }, root);

    return () => ctx.revert();
  }, [ref]);
}
