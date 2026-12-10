"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

const LIST_SHIFT = -168;
const OPEN_DUR = 0.7;
const CLOSE_DUR = 0.55;

export function useServicesAccordion(
  artboardRef: RefObject<HTMLElement | null>,
  openIndex: number | null,
  enabled: boolean
) {
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const prevOpen = useRef<number | null | undefined>(undefined);

  useLayoutEffect(() => {
    if (!enabled) return;
    const root = artboardRef.current;
    if (!root) return;

    const titleBlock = root.querySelector<HTMLElement>("[data-sv-title]");
    const list = root.querySelector<HTMLElement>("[data-sv-list]");
    if (!titleBlock || !list) return;

    const rows = Array.from(
      root.querySelectorAll<HTMLElement>("[data-sv-row]")
    );
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const prev = prevOpen.current;
    prevOpen.current = openIndex;

    const shut = (body: HTMLElement) => {
      gsap.set(body, { height: 0, opacity: 0, overflow: "hidden" });
    };

    const applyBody = (
      body: HTMLElement,
      open: boolean,
      tl: gsap.core.Timeline | null,
      dur: number
    ) => {
      const inner = body.firstElementChild as HTMLElement | null;
      const target = inner?.offsetHeight ?? 0;
      if (!tl) {
        gsap.set(body, {
          height: open ? target : 0,
          opacity: open ? 1 : 0,
          overflow: "hidden",
        });
        return;
      }
      tl.to(
        body,
        { height: open ? target : 0, opacity: open ? 1 : 0, duration: dur },
        0
      );
      if (open) {
        const panels = body.querySelectorAll<HTMLElement>("[data-sv-panel]");
        if (panels.length) {
          tl.fromTo(
            panels,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: dur * 0.85, stagger: 0.06 },
            dur * 0.12
          );
        }
      }
    };

    // First paint, and a repeat with the same index, stay closed.
    // Animating a close here would cancel the entrance reveal.
    if (prev === openIndex || (prev === undefined && openIndex === null)) {
      if (openIndex === null) {
        rows.forEach((row) => {
          const body = row.querySelector<HTMLElement>("[data-sv-body]");
          if (body) shut(body);
        });
      }
      return;
    }

    tlRef.current?.kill();

    const anyOpen = openIndex !== null;
    const dur = reduce ? 0 : anyOpen ? OPEN_DUR : CLOSE_DUR;
    const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
    tlRef.current = tl;

    tl.to(
      titleBlock,
      {
        opacity: anyOpen ? 0 : 1,
        y: anyOpen ? -16 : 0,
        duration: dur,
      },
      0
    );
    titleBlock.style.pointerEvents = anyOpen ? "none" : "";

    tl.to(list, { y: anyOpen ? LIST_SHIFT : 0, duration: dur }, 0);

    rows.forEach((row, idx) => {
      const dim = anyOpen && idx !== openIndex;
      const dimTargets = row.querySelectorAll<HTMLElement>("[data-sv-dim]");
      if (dimTargets.length) {
        tl.to(dimTargets, { opacity: dim ? 0.45 : 1, duration: dur }, 0);
      }
      const body = row.querySelector<HTMLElement>("[data-sv-body]");
      if (!body) return;
      applyBody(body, idx === openIndex, tl, dur);
    });

    return () => {
      tl.kill();
    };
  }, [openIndex, enabled, artboardRef]);
}