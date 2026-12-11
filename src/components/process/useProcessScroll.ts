"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import chrome from "@/components/ui/PageChrome.module.css";
import { getLenis } from "@/lib/lenis";

gsap.registerPlugin(ScrollTrigger);

const PITCH = 544;
const REST_X = 64;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

/**
 * Pixel travel of the row. Progress 0 leaves frame 01 in the left slot.
 * Progress 1 brings the last frame into that same slot. x only decreases,
 * so the first card never rides right toward the centre.
 */
function travelOf(count: number) {
  return Math.max(1, count - 1) * PITCH;
}

function poseX(progress: number, count: number) {
  return REST_X - clamp(progress, 0, 1) * travelOf(count);
}

/** 0 = no inked frame. 1…count = the frame sitting in the left slot. */
function activeIndex(progress: number, count: number) {
  if (progress <= 0.02) return 0;
  const steps = Math.max(1, count - 1);
  const nearest = Math.round(clamp(progress, 0, 1) * steps) + 1;
  return nearest > count ? count : nearest;
}

function artboardScale() {
  const vw = document.documentElement.clientWidth || window.innerWidth;
  return vw / 1920 || 1;
}

/**
 * Scroll distance of the pin, in screen pixels. Measured from the track's
 * layout size (offsetLeft / offsetWidth), never getBoundingClientRect —
 * that rect is wrong while the section is position:fixed and makes the
 * next refresh jump the scroll position.
 */
function pinDistance(track: HTMLElement, count: number) {
  const scale = artboardScale();
  const frames = track.querySelectorAll<HTMLElement>("[data-frame]");
  const first = frames[0];
  const last = frames[frames.length - 1];
  if (!first || !last || last.offsetWidth === 0) return travelOf(count) * scale;
  const travel = last.offsetLeft - first.offsetLeft;
  return Math.max(1, travel) * scale;
}

/** GSAP sets this at runtime; the public types omit it. */
function setScrub(pin: ScrollTrigger, value: number) {
  const withScrub = pin as ScrollTrigger & {
    scrubDuration?: (next: number) => void;
  };
  withScrub.scrubDuration?.(value);
}

type Opts = {
  sectionRef: RefObject<HTMLElement | null>;
  trackRef: RefObject<HTMLElement | null>;
  count: number;
  enabled: boolean;
  setActive: (index: number) => void;
};

/**
 * Pins the section the same way the Manifesto does and scrubs the film track
 * from the resting left slot. The row never travels right. Drag maps pointer
 * movement back into that pin scroll.
 */
export function useProcessScroll({
  sectionRef,
  trackRef,
  count,
  enabled,
  setActive,
}: Opts) {
  const setActiveRef = useRef(setActive);
  const activeRef = useRef(0);

  useEffect(() => {
    setActiveRef.current = setActive;
  }, [setActive]);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!enabled || !section || !track) return;

    let cancelled = false;
    let trigger: ScrollTrigger | null = null;

    // Context exists before any await so unmount / hot reload always reverts,
    // even when the pin itself is created on a later fonts tick.
    const ctx = gsap.context(() => {}, section);

    const setup = () => {
      if (cancelled) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.innerWidth < 900) return;

      // Drop a pin left behind by a hot reload that missed its cleanup.
      ScrollTrigger.getAll()
        .filter((item) => item.trigger === section && item.pin)
        .forEach((item) => item.kill());

      ctx.add(() => {
        const motions = track.querySelectorAll<HTMLElement>("[data-frame-motion]");
        if (motions.length) {
          gsap.fromTo(
            motions,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.08,
              scrollTrigger: {
                trigger: section,
                start: "top 75%",
                once: true,
              },
            }
          );
        }

        const rule = section.querySelector<HTMLElement>(`.${chrome.headerRule}`);
        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              duration: 1,
              ease: "power3.inOut",
              transformOrigin: "left center",
              scrollTrigger: {
                trigger: section,
                start: "top 75%",
                once: true,
              },
            }
          );
        }

        const proxy = { p: 0 };
        const setX = gsap.quickSetter(track, "x", "px");

        const publish = (progress: number) => {
          setX(poseX(progress, count));
          const next = activeIndex(progress, count);
          if (next === activeRef.current) return;
          activeRef.current = next;
          setActiveRef.current(next);
        };

        const tween = gsap.to(proxy, {
          p: 1,
          ease: "none",
          duration: 1,
          paused: true,
          onUpdate: () => {
            // Refresh renders this tween at the end and back to 0 to measure
            // the pin. Following that would flash the row to the last frame.
            if ((ScrollTrigger as { isRefreshing?: boolean }).isRefreshing) return;
            publish(proxy.p);
          },
        });

        // Below the default so the Manifesto pin, higher on the page, is measured first.
        trigger = ScrollTrigger.create({
          id: "process-pin",
          trigger: section,
          animation: tween,
          start: "top top",
          end: () => "+=" + pinDistance(track, count),
          pin: true,
          pinSpacing: true,
          scrub: true,
          invalidateOnRefresh: true,
          refreshPriority: -1,
          onRefresh: (self) => publish(self.progress),
        });

        publish(trigger.progress || 0);
      });

      ScrollTrigger.refresh();
    };

    // Queue behind the Manifesto setup, which also waits on fonts.ready.
    // A resolved promise still yields, so this pin is created after it.
    document.fonts.ready.then(setup);

    let drag: { x: number; scroll: number; id: number } | null = null;

    const scrollTo = (y: number, immediate: boolean) => {
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(y, immediate ? { immediate: true } : { duration: 0.7 });
        return;
      }
      window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
    };

    const onDown = (e: PointerEvent) => {
      const pin = trigger;
      if (!pin || e.button !== 0) return;
      if (e.pointerType === "touch") return;
      if (!window.matchMedia("(pointer: fine)").matches) return;
      e.preventDefault();
      drag = {
        x: e.clientX,
        scroll: getLenis()?.scroll ?? window.scrollY,
        id: e.pointerId,
      };
      setScrub(pin, 0);
      track.setPointerCapture(e.pointerId);
      track.focus({ preventScroll: true });
    };

    const onMove = (e: PointerEvent) => {
      const pin = trigger;
      if (!pin || !drag || e.pointerId !== drag.id) return;
      const dx = (e.clientX - drag.x) / artboardScale();
      const pinLength = pin.end - pin.start;
      const span = travelOf(count) || 1;
      let next = drag.scroll - (dx * pinLength) / span;
      if (next < pin.start) next = pin.start;
      if (next > pin.end) next = pin.end;
      scrollTo(next, true);
    };

    const endDrag = (e: PointerEvent) => {
      const pin = trigger;
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
        if (pin) setScrub(pin, 0);
      if (track.hasPointerCapture(e.pointerId)) {
        track.releasePointerCapture(e.pointerId);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      const pin = trigger;
      if (!pin) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const span = pin.end - pin.start;
      const steps = Math.max(1, count - 1);
      const current = Math.round(clamp(pin.progress, 0, 1) * steps);
      const nextStop =
        e.key === "ArrowRight"
          ? Math.min(steps, current + 1)
          : Math.max(0, current - 1);
      scrollTo(pin.start + (nextStop / steps) * span, false);
    };

    track.addEventListener("pointerdown", onDown);
    track.addEventListener("pointermove", onMove);
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      trigger = null;
      track.removeEventListener("pointerdown", onDown);
      track.removeEventListener("pointermove", onMove);
      track.removeEventListener("pointerup", endDrag);
      track.removeEventListener("pointercancel", endDrag);
      track.removeEventListener("keydown", onKey);
      ctx.revert();
    };
  }, [sectionRef, trackRef, count, enabled]);
}
