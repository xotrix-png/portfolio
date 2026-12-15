"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ensureTouchLens, parkTouchLens } from "./lensMotion";
import styles from "./TouchLens.module.css";

type Props = {
  className?: string;
  /** Lens chrome only. Hidden until a coarse pointer, so a fine pointer never sees it. */
  chromeOnly?: boolean;
  /** Cover the positioned parent. Pets use this; the hero supplies its own box. */
  fill?: boolean;
  /** Parked centre, as a fraction of the host box. */
  parkX?: number;
  parkY?: number;
  /**
   * Unused for the coarse lens. Every touch picture shares one diameter
   * in lensMotion: about 150px, and at most ~45% of the picture width.
   */
  parkR?: number;
  reveal?: string;
  plate: ReactNode;
  children?: ReactNode;
};

export function TouchLens({
  className,
  chromeOnly = false,
  fill = false,
  parkX = 0.62,
  parkY = 0.4,
  parkR = 0.2,
  reveal,
  plate,
  children,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    ensureTouchLens();
    parkTouchLens(el);
  }, [parkX, parkY, parkR]);

  return (
    <div
      ref={ref}
      className={[
        styles.host,
        chromeOnly ? styles.chromeOnly : "",
        fill ? styles.fill : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-touch-lens=""
      data-park-x={parkX}
      data-park-y={parkY}
      data-park-r={parkR}
      {...(reveal ? { "data-reveal": reveal } : {})}
    >
      {children}
      <div className={styles.plate} aria-hidden>
        {plate}
      </div>
      <span className={styles.ring} aria-hidden />
      <span className={styles.dot} aria-hidden />
    </div>
  );
}
