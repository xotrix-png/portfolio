import { COARSE_MQ, REDUCED_MOTION_MQ } from "@/lib/breakpoints";

/**
 * One hold-and-drag colour lens for every halftone on a coarse pointer.
 * Fine pointers never enter this path — desktop lenses stay on SiteCursor.
 */

type LensState = {
  x: number;
  y: number;
  r: number;
  tx: number;
  ty: number;
  hold: boolean;
};

const states = new WeakMap<HTMLElement, LensState>();
const RETURN_K = 0.14;
let raf = 0;
let active: { host: HTMLElement; id: number } | null = null;
let booted = false;

function coarse() {
  return window.matchMedia(COARSE_MQ).matches;
}

function reduced() {
  return window.matchMedia(REDUCED_MOTION_MQ).matches;
}

function num(raw: string | undefined, fallback: number) {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function parkOf(host: HTMLElement) {
  const w = host.offsetWidth || 1;
  const h = host.offsetHeight || 1;
  const r = num(host.dataset.parkR, 0.2) * Math.min(w, h);
  return {
    x: num(host.dataset.parkX, 0.62) * w,
    y: num(host.dataset.parkY, 0.4) * h,
    r: Math.max(18, r),
  };
}

function paint(host: HTMLElement, s: LensState) {
  host.style.setProperty("--tlx", `${s.x}px`);
  host.style.setProperty("--tly", `${s.y}px`);
  host.style.setProperty("--tlr", `${s.r}px`);
}

export function parkTouchLens(host: HTMLElement) {
  if (host.offsetWidth < 2 || host.offsetHeight < 2) return;
  const p = parkOf(host);
  const s = states.get(host) ?? { ...p, tx: p.x, ty: p.y, hold: false };
  s.r = p.r;
  if (!s.hold) {
    s.x = p.x;
    s.y = p.y;
    s.tx = p.x;
    s.ty = p.y;
  }
  states.set(host, s);
  paint(host, s);
}

function localPoint(host: HTMLElement, clientX: number, clientY: number) {
  const rect = host.getBoundingClientRect();
  const w = host.offsetWidth || rect.width || 1;
  const h = host.offsetHeight || rect.height || 1;
  if (rect.width < 1 || rect.height < 1) return { x: w / 2, y: h / 2 };
  return {
    x: ((clientX - rect.left) / rect.width) * w,
    y: ((clientY - rect.top) / rect.height) * h,
  };
}

function hostFrom(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  const host = target.closest<HTMLElement>("[data-touch-lens]");
  if (!host || host.getBoundingClientRect().width < 2) return null;
  return host;
}

function tick() {
  let live = false;
  document.querySelectorAll<HTMLElement>("[data-touch-lens]").forEach((host) => {
    const s = states.get(host);
    if (!s || s.hold) return;
    const dx = s.tx - s.x;
    const dy = s.ty - s.y;
    if (dx * dx + dy * dy < 0.16) {
      s.x = s.tx;
      s.y = s.ty;
      paint(host, s);
      return;
    }
    const k = reduced() ? 1 : RETURN_K;
    s.x += dx * k;
    s.y += dy * k;
    paint(host, s);
    live = true;
  });
  raf = live ? requestAnimationFrame(tick) : 0;
}

function kick() {
  if (!raf) raf = requestAnimationFrame(tick);
}

function release(host: HTMLElement) {
  const s = states.get(host);
  const park = parkOf(host);
  if (!s) return;
  s.hold = false;
  s.r = park.r;
  s.tx = park.x;
  s.ty = park.y;
  if (reduced()) {
    s.x = park.x;
    s.y = park.y;
    paint(host, s);
  }
  kick();
}

export function ensureTouchLens() {
  if (booted || typeof window === "undefined") return;
  booted = true;

  const down = (e: PointerEvent) => {
    if (!coarse() || e.pointerType === "mouse" || !e.isPrimary) return;
    const host = hostFrom(e.target);
    if (!host) return;
    if (e.cancelable) e.preventDefault();
    const p = localPoint(host, e.clientX, e.clientY);
    const park = parkOf(host);
    const s = states.get(host) ?? { ...park, tx: park.x, ty: park.y, hold: false };
    s.hold = true;
    s.r = park.r;
    s.x = p.x;
    s.y = p.y;
    s.tx = p.x;
    s.ty = p.y;
    states.set(host, s);
    paint(host, s);
    active = { host, id: e.pointerId };
    try {
      host.setPointerCapture(e.pointerId);
    } catch {
      // A pointer that is already gone cannot be captured. Window listeners still track it.
    }
  };

  const move = (e: PointerEvent) => {
    if (!active || e.pointerId !== active.id) return;
    if (e.cancelable) e.preventDefault();
    const s = states.get(active.host);
    if (!s) return;
    const p = localPoint(active.host, e.clientX, e.clientY);
    s.tx = p.x;
    s.ty = p.y;
    s.x = p.x;
    s.y = p.y;
    paint(active.host, s);
  };

  const up = (e: PointerEvent) => {
    if (!active || e.pointerId !== active.id) return;
    const host = active.host;
    active = null;
    release(host);
  };

  window.addEventListener("pointerdown", down, { capture: true, passive: false });
  window.addEventListener("pointermove", move, { capture: true, passive: false });
  window.addEventListener("pointerup", up, { capture: true });
  window.addEventListener("pointercancel", up, { capture: true });
  window.addEventListener(
    "touchmove",
    (e) => {
      if (!active) return;
      if (e.cancelable) e.preventDefault();
    },
    { capture: true, passive: false }
  );

  const repark = () => {
    document.querySelectorAll<HTMLElement>("[data-touch-lens]").forEach((host) => {
      const s = states.get(host);
      if (s?.hold) return;
      parkTouchLens(host);
    });
  };

  window.addEventListener("resize", repark);
  window.matchMedia(COARSE_MQ).addEventListener("change", () => {
    requestAnimationFrame(repark);
  });
}
