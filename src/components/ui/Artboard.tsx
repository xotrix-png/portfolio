"use client";

import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./Artboard.module.css";

gsap.registerPlugin(ScrollTrigger);

type ArtboardProps = {
  id?: string;
  as?: "section" | "div";
  w?: number;
  h?: number;
  className?: string;
  children: ReactNode;
};

/**
 * Desktop artboard scaler for new sections.
 * Hero and Manifesto keep their own copies — do not migrate them.
 * Hidden below 900px by CSS (no render branch), so SSR matches.
 */
export function Artboard({
  id,
  as = "section",
  w = 1920,
  h = 1080,
  className,
  children,
}: ArtboardProps) {
  const outerRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const refreshRaf = useRef(0);

  const measure = useCallback(() => {
    const outer = outerRef.current;
    const frame = frameRef.current;
    if (!outer || !frame) return;

    // Layout width, excludes the scrollbar (same as Hero.measureFrame).
    const vw = document.documentElement.clientWidth || outer.clientWidth;
    const scale = vw / w;
    const nextH = `${h * scale}px`;
    const heightChanged = outer.style.height !== nextH;
    outer.style.height = nextH;
    frame.style.transform = `scale(${scale})`;
    frame.style.transformOrigin = "top left";

    if (heightChanged) {
      cancelAnimationFrame(refreshRaf.current);
      refreshRaf.current = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
  }, [w, h]);

  useLayoutEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    // Scrollbar appearing changes clientWidth without a resize event.
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.documentElement);
    return () => {
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      cancelAnimationFrame(refreshRaf.current);
    };
  }, [measure]);

  const setOuter = useCallback((node: HTMLElement | null) => {
    outerRef.current = node;
  }, []);

  const cls = className ? `${styles.outer} ${className}` : styles.outer;
  const frame = (
    <div
      ref={frameRef}
      className={styles.frame}
      data-cursor-frame=""
      style={{ width: w, height: h }}
    >
      {children}
    </div>
  );

  const cssVars = {
    ["--ab-w" as string]: String(w),
    ["--ab-h" as string]: String(h),
  };

  if (as === "div") {
    return (
      <div id={id} ref={setOuter} className={cls} style={cssVars}>
        {frame}
      </div>
    );
  }

  return (
    <section id={id} ref={setOuter} className={cls} style={cssVars}>
      {frame}
    </section>
  );
}
