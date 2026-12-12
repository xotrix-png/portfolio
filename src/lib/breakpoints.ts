/**
 * The only layout switch. Desktop is `(min-width: 900px)`.
 * CSS writes that query by hand — custom media needs a preprocessor —
 * and `--bp-desktop` in globals.css records the same number.
 */

export const DESKTOP_MIN_PX = 900;

/**
 * Below 900 the hero and manifesto are a 390-wide frame.
 * Past this width the frame stays 390-at-430 and centres,
 * so 600–899 does not become a blown-up phone.
 */
export const MOBILE_FRAME_MAX_PX = 430;

export const DESKTOP_MQ = `(min-width: ${DESKTOP_MIN_PX}px)`;

/** Custom cursor and pointer lenses. Touch stays on the native cursor. */
export const FINE_POINTER_MQ = "(hover: hover) and (pointer: fine)";

/** Phones and most tablets. Comma is OR, matching the cursor gate. */
export const COARSE_MQ = "(hover: none), (pointer: coarse)";

export const REDUCED_MOTION_MQ = "(prefers-reduced-motion: reduce)";

export function isDesktopViewport() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(DESKTOP_MQ).matches;
}

/** `sizes` for a picture painted only on the desktop artboard. */
export function desktopSizes(width: string) {
  return `${DESKTOP_MQ} ${width}, 32px`;
}

/** `sizes` for a picture painted only below 900px. */
export function mobileSizes(width: string) {
  return `(max-width: ${DESKTOP_MIN_PX - 1}px) ${width}, 32px`;
}

/** Scale of a 390-wide frame. Full width up to 430, then capped. */
export function mobileArtboardScale(viewportWidth: number, frameWidth: number) {
  return Math.min(viewportWidth, MOBILE_FRAME_MAX_PX) / frameWidth;
}

/** Horizontal centre once the frame is capped. Zero while it still fills the width. */
export function mobileArtboardOffset(
  viewportWidth: number,
  frameWidth: number,
  scale: number
) {
  return Math.max(0, (viewportWidth - frameWidth * scale) / 2);
}

export function safeAreaTop() {
  if (typeof window === "undefined") return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--sat");
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : 0;
}
