/** Visual minimum for UI text, in CSS pixels after the artboard scale. */
const MIN_TEXT_PX = 12;

/**
 * Sets `--text-floor` on a scaled frame.
 * Desktop at scale ≥ 1 keeps the designed size (floor 0), so 1920 is unchanged.
 * Below that, font-size: max(designed, var(--text-floor)) stays at least 12px on screen.
 * The mobile hero/manifesto frames are scaled from 390, so they always get 12/scale.
 */
export function applyTypeFloor(
  frame: HTMLElement,
  scale: number,
  mode: "desktop" | "mobile",
) {
  const safe = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const floor = mode === "desktop" && safe >= 1 ? 0 : MIN_TEXT_PX / safe;
  frame.style.setProperty("--text-floor", `${floor}px`);
}
