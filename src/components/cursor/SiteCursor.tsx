"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { DESKTOP_MQ, FINE_POINTER_MQ, REDUCED_MOTION_MQ } from "@/lib/breakpoints";
import styles from "./SiteCursor.module.css";

type Mode =
  | "none"
  | "link"
  | "photo"
  | "text"
  | "zoom"
  | "name"
  | "preview"
  | "label";

/** Lens sizes (radius, px on screen) */
const R_TEXT = 90; // manifesto text lens — 180px
const R_ZOOM = 80; // work thumbnails — 160px
const R_NAME = 80; // oxblood circle over the hero name — 160px
const R_PREVIEW = 150; // work-index preview glass
const LINKS_ZONE_PAD = 40; // extra hit area to the left of the LINKS column
const ZOOM = 2;
const TEXT_PILL = "( read closer ) ×1.16";

const LERP = 0.2;
const LERP_LENS = 0.14;

function isFinePointer() {
  return (
    window.matchMedia(FINE_POINTER_MQ).matches &&
    !window.matchMedia(REDUCED_MOTION_MQ).matches
  );
}

/** Photo colour lens that keeps the ordinary small dot instead of the loupe ring. */
function keepsDotCursor(host: HTMLElement | null) {
  return host?.getAttribute("data-lens-cursor") === "dot";
}

/** One rectangle for the whole LINKS column, plus a pad to its left. */
function linksColumnZone(): {
  left: number;
  right: number;
  top: number;
  bottom: number;
} | null {
  const nodes = document.querySelectorAll("[data-preview-links]");
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  let count = 0;
  nodes.forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    const rect = node.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    // The links sit centered in the row, so the cell box is only as tall as
    // the text. The zone uses the row's full height, border to border.
    const parent = node.parentElement;
    const row =
      parent && getComputedStyle(parent).display === "grid" ? parent : null;
    const vertical = row ? row.getBoundingClientRect() : rect;
    left = Math.min(left, rect.left);
    right = Math.max(right, rect.right);
    top = Math.min(top, vertical.top);
    bottom = Math.max(bottom, vertical.bottom);
    count += 1;
  });
  if (!count) return null;
  return { left: left - LINKS_ZONE_PAD, right, top, bottom };
}

function inLinksZone(clientX: number, clientY: number): boolean {
  const zone = linksColumnZone();
  if (!zone) return false;
  return (
    clientX >= zone.left &&
    clientX <= zone.right &&
    clientY >= zone.top &&
    clientY <= zone.bottom
  );
}

function hitTest(clientX: number, clientY: number): {
  mode: Mode;
  host: HTMLElement | null;
  overLinks: boolean;
} {
  const overLinks = inLinksZone(clientX, clientY);
  const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
  if (!el) {
    return overLinks
      ? { mode: "preview", host: null, overLinks: true }
      : { mode: "none", host: null, overLinks: false };
  }

  // Most specific lenses first (zoom lives inside hero photo scope)
  const zoomHost = el.closest("[data-lens='zoom']") as HTMLElement | null;
  if (zoomHost) return { mode: "zoom", host: zoomHost, overLinks: false };

  const textHost = el.closest(
    "[data-lens='text'], [data-cursor='text-lens']"
  ) as HTMLElement | null;
  if (textHost) return { mode: "text", host: textHost, overLinks: false };

  const photoHost = el.closest("[data-lens='photo']") as HTMLElement | null;
  if (photoHost) return { mode: "photo", host: photoHost, overLinks: false };

  const previewHost = el.closest("[data-lens='preview']") as HTMLElement | null;
  if (previewHost) return { mode: "preview", host: previewHost, overLinks };

  // Column, the gaps between its rows, and the discuss link under it.
  if (overLinks) return { mode: "preview", host: previewHost, overLinks: true };

  const nameHost = el.closest("[data-lens='name']") as HTMLElement | null;
  if (nameHost) return { mode: "name", host: nameHost, overLinks: false };

  const labelHost = el.closest("[data-cursor-label]") as HTMLElement | null;
  if (labelHost && labelHost.hasAttribute("data-cursor-label")) {
    return { mode: "label", host: labelHost, overLinks: false };
  }

  const link = el.closest(
    "a, button, [data-cursor='link']"
  ) as HTMLElement | null;
  if (link) return { mode: "link", host: link, overLinks: false };

  return { mode: "none", host: null, overLinks: false };
}

/** client → layout px inside a transformed artboard frame / element */
function clientToLocal(
  clientX: number,
  clientY: number,
  el: HTMLElement
): { x: number; y: number } {
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return { x: 0, y: 0 };
  const w = el.offsetWidth || rect.width;
  const h = el.offsetHeight || rect.height;
  return {
    x: ((clientX - rect.left) / rect.width) * w,
    y: ((clientY - rect.top) / rect.height) * h,
  };
}

function clearLensSurfaces() {
  document.querySelectorAll("[data-lens-surface][data-active]").forEach((n) => {
    n.removeAttribute("data-active");
  });
  document.querySelectorAll("[data-lens][data-active]").forEach((n) => {
    n.removeAttribute("data-active");
  });
}

function activateTextSurface(host: HTMLElement) {
  host.setAttribute("data-active", "");
  const surface =
    host.parentElement?.querySelector("[data-lens-surface='text']") ||
    document.querySelector("[data-lens-surface='text']");
  surface?.setAttribute("data-active", "");
}

function updateTextLens(lx: number, ly: number, host: HTMLElement) {
  activateTextSurface(host);
  // Use lerped viewport point → local so ring + clip stay locked
  const local = clientToLocal(lx, ly, host);
  // Lens radius in the artboard's local px so it matches the 180px ring on screen
  const rect = host.getBoundingClientRect();
  const scale = rect.width / (host.offsetWidth || rect.width) || 1;
  const lr = `${R_TEXT / scale}px`;
  host.style.setProperty("--lx", `${local.x}px`);
  host.style.setProperty("--ly", `${local.y}px`);
  host.style.setProperty("--lr", lr);
  const surface = host.parentElement?.querySelector(
    "[data-lens-surface='text']"
  ) as HTMLElement | null;
  if (!surface) return;
  surface.style.setProperty("--lx", `${local.x}px`);
  surface.style.setProperty("--ly", `${local.y}px`);
  surface.style.setProperty("--lr", lr);
  const clone = surface.querySelector(
    "[data-lens-clone]"
  ) as HTMLElement | null;
  if (clone) {
    clone.style.transformOrigin = `${local.x}px ${local.y}px`;
  }
}

/** Colour-layer scale. Default stays the stylesheet's 1.1 unless data-lens-zoom is set. */
function applyPhotoZoom(host: HTMLElement, img: HTMLElement | null) {
  const raw = host.getAttribute("data-lens-zoom");
  host.style.setProperty("--lens-zoom", raw ?? "1.1");
  if (raw != null && img) img.style.transform = `scale(${raw})`;
}

function updatePhotoLens(clientX: number, clientY: number, host: HTMLElement) {
  host.setAttribute("data-active", "");
  const scope = host.closest("[data-lens-scope]") as HTMLElement | null;
  const scopeName = scope?.getAttribute("data-lens-scope");

  if (scopeName === "hero" && scope) {
    const desktop = scope.querySelector(
      '[data-cursor-frame="hero-desktop"]'
    ) as HTMLElement | null;
    const mobile = scope.querySelector(
      '[data-cursor-frame="hero-mobile"]'
    ) as HTMLElement | null;
    const useMobile =
      mobile && window.getComputedStyle(mobile).display !== "none";
    const activeFrame = (useMobile ? mobile : desktop) as HTMLElement | null;
    if (!activeFrame) return;
    const local = clientToLocal(clientX, clientY, activeFrame);
    const r = Number(host.getAttribute("data-lens-radius") || "128");
    scope.style.setProperty("--lx", `${local.x}px`);
    scope.style.setProperty("--ly", `${local.y}px`);
    scope.style.setProperty("--lr", `${r}px`);
    scope.style.setProperty("--cx", `${local.x}px`);
    scope.style.setProperty("--cy", `${local.y}px`);
    scope.style.setProperty("--cr", `${r}px`);
    const lensImg = activeFrame.querySelector(
      "[data-lens-img]"
    ) as HTMLElement | null;
    if (lensImg) {
      const photoL = Number(activeFrame.getAttribute("data-photo-l") || "0");
      const photoT = Number(activeFrame.getAttribute("data-photo-t") || "0");
      lensImg.style.transformOrigin = `${local.x - photoL}px ${local.y - photoT}px`;
    }
    applyPhotoZoom(host, host.hasAttribute("data-lens-zoom") ? lensImg : null);
    return;
  }

  const frame = host.closest("[data-cursor-frame]") as HTMLElement | null;
  const local = clientToLocal(clientX, clientY, host);
  const r = Number(host.getAttribute("data-lens-radius") || "96");
  host.style.setProperty("--photo-lx", `${local.x}px`);
  host.style.setProperty("--photo-ly", `${local.y}px`);
  host.style.setProperty("--photo-lr", `${r}px`);
  if (frame) {
    frame.style.setProperty("--photo-lx", `${local.x}px`);
    frame.style.setProperty("--photo-ly", `${local.y}px`);
    frame.style.setProperty("--photo-lr", `${r}px`);
  }
  const img = host.querySelector("[data-lens-img]") as HTMLElement | null;
  if (img) {
    img.style.transformOrigin = `${local.x}px ${local.y}px`;
  }
  applyPhotoZoom(host, host.hasAttribute("data-lens-zoom") ? img : null);
}

/** Oxblood slice of the hero name: drive the hero mask with the cursor circle */
function updateNameLens(clientX: number, clientY: number, host: HTMLElement) {
  const scope = host.closest("[data-lens-scope]") as HTMLElement | null;
  const frame = host.closest("[data-cursor-frame]") as HTMLElement | null;
  if (!scope || !frame) return;
  const local = clientToLocal(clientX, clientY, frame);
  const rect = frame.getBoundingClientRect();
  const scale = rect.width / (frame.offsetWidth || rect.width) || 1;
  scope.style.setProperty("--cx", `${local.x}px`);
  scope.style.setProperty("--cy", `${local.y}px`);
  scope.style.setProperty("--cr", `${R_NAME / scale}px`);
}

function clearNameLens() {
  document
    .querySelectorAll<HTMLElement>("[data-lens-scope='hero']")
    .forEach((n) => n.style.setProperty("--cr", "0px"));
}

function updateZoomLens(
  lx: number,
  ly: number,
  host: HTMLElement,
  glass: HTMLDivElement | null,
  imgEl: HTMLImageElement | null
) {
  if (!glass || !imgEl) return;
  const srcImg = host.querySelector("img") as HTMLImageElement | null;
  if (!srcImg) return;

  // Full-resolution original (next/image serves a ~150px srcset → blurry at ×2)
  const src = new URL(
    host.getAttribute("data-zoom-src") || srcImg.currentSrc || srcImg.src,
    window.location.href
  ).href;
  if (imgEl.src !== src) imgEl.src = src;

  const rect = srcImg.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return;

  const relX = (lx - rect.left) / rect.width;
  const relY = (ly - rect.top) / rect.height;
  const w = rect.width * ZOOM;
  const h = rect.height * ZOOM;

  imgEl.style.width = `${w}px`;
  imgEl.style.height = `${h}px`;
  imgEl.style.objectFit = "cover";
  imgEl.style.transform = `translate3d(${R_ZOOM - relX * w}px, ${R_ZOOM - relY * h}px, 0)`;

  glass.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
}

function subscribeMounted() {
  return () => {};
}

export function SiteCursor() {
  const mounted = useSyncExternalStore(
    subscribeMounted,
    () => true,
    () => false
  );
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const photoRingRef = useRef<HTMLDivElement>(null);
  const textRingRef = useRef<HTMLDivElement>(null);
  const zoomRingRef = useRef<HTMLDivElement>(null);
  const zoomGlassRef = useRef<HTMLDivElement>(null);
  const zoomImgRef = useRef<HTMLImageElement>(null);
  const previewAnchorRef = useRef<HTMLDivElement>(null);
  const previewGlassRef = useRef<HTMLDivElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);
  const previewRingSlotRef = useRef<HTMLDivElement>(null);
  const previewRingRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(HTMLDivElement | null)[]>([]);

  const pointer = useRef({ x: 0, y: 0 });
  const cursor = useRef({ x: 0, y: 0 });
  const lens = useRef({ x: 0, y: 0 });
  const modeRef = useRef<Mode>("none");
  const hostRef = useRef<HTMLElement | null>(null);
  const overLinksRef = useRef(false);
  const raf = useRef(0);
  const running = useRef(false);
  const visible = useRef(false);

  useEffect(() => {
    if (!mounted) return;
    const fineMq = window.matchMedia(FINE_POINTER_MQ);
    const motionMq = window.matchMedia(REDUCED_MOTION_MQ);
    const desktopMq = window.matchMedia(DESKTOP_MQ);
    const sync = () => setEnabled(isFinePointer() && desktopMq.matches);
    sync();
    fineMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    desktopMq.addEventListener("change", sync);
    return () => {
      fineMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
      desktopMq.removeEventListener("change", sync);
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted || !enabled) return;

    const setVisible = (v: boolean) => {
      visible.current = v;
      rootRef.current?.classList.toggle(styles.rootVisible, v);
    };

    const applyMode = (mode: Mode, host: HTMLElement | null) => {
      modeRef.current = mode;
      hostRef.current = host;

      const ring = ringRef.current;
      const photo = photoRingRef.current;
      const text = textRingRef.current;
      const zoom = zoomRingRef.current;
      const zoomGlass = zoomGlassRef.current;
      const previewRing = previewRingRef.current;
      const previewGlass = previewGlassRef.current;

      const lensMode =
        mode === "photo" || mode === "text" || mode === "zoom";
      const quietDot = mode === "photo" && keepsDotCursor(host);

      ring?.classList.toggle(styles.ringLink, mode === "link");
      ring?.classList.toggle(styles.ringName, mode === "name");
      if (mode !== "name") clearNameLens();
      ring?.classList.toggle(
        styles.ringLens,
        (lensMode || mode === "preview") && !quietDot
      );
      ring?.classList.toggle(styles.ringHidden, mode === "label");
      dotRef.current?.classList.toggle(styles.dotLabel, mode === "label");

      // Ring diameter = 2 × data-lens-radius. Hero's narrow-frame photo
      // (radius < 120 inside the hero scope) keeps today's 256px ring.
      if (photo) {
        if (mode === "photo" && host) {
          const photoR = Number(host.getAttribute("data-lens-radius") || "96");
          const isHeroPhoto = !!host.closest('[data-lens-scope="hero"]');
          const legacyHeroSmall = isHeroPhoto && photoR < 120;
          photo.classList.toggle(
            styles.lensRingPhoto,
            legacyHeroSmall || photoR >= 120
          );
          photo.classList.toggle(
            styles.lensRingPhotoSm,
            !legacyHeroSmall && photoR < 120
          );
          if (legacyHeroSmall) {
            photo.style.width = "";
            photo.style.height = "";
            photo.style.margin = "";
          } else {
            photo.style.width = `${photoR * 2}px`;
            photo.style.height = `${photoR * 2}px`;
            photo.style.margin = `${-photoR}px 0 0 ${-photoR}px`;
          }
        } else {
          photo.style.width = "";
          photo.style.height = "";
          photo.style.margin = "";
          photo.classList.add(styles.lensRingPhoto);
          photo.classList.remove(styles.lensRingPhotoSm);
        }
      }
      photo?.classList.toggle(
        styles.lensRingActive,
        mode === "photo" && !quietDot
      );
      text?.classList.toggle(styles.lensRingActive, mode === "text");
      zoom?.classList.toggle(styles.lensRingActive, mode === "zoom");
      zoomGlass?.classList.toggle(styles.zoomGlassActive, mode === "zoom");
      previewRing?.classList.toggle(styles.lensRingActive, mode === "preview");
      previewGlass?.classList.toggle(styles.previewGlassActive, mode === "preview");
      if (mode === "preview") {
        const collapsed = overLinksRef.current;
        previewGlass?.classList.toggle(styles.previewCollapsed, collapsed);
        previewRing?.classList.toggle(styles.previewCollapsed, collapsed);
      }

      const ticksOn = lensMode && !quietDot;
      tickRefs.current.forEach((t, i) => {
        if (!t) return;
        // text: left + bottom only
        if (mode === "text" && (i === 0 || i === 3)) {
          t.classList.remove(styles.ticksActive);
          return;
        }
        t.classList.toggle(styles.ticksActive, ticksOn);
      });

      if (!lensMode || mode === "zoom") {
        clearLensSurfaces();
      }
      if (mode === "photo" && host) {
        document
          .querySelectorAll('[data-lens="photo"][data-active]')
          .forEach((n) => {
            if (n !== host) n.removeAttribute("data-active");
          });
        host.setAttribute("data-active", "");
      }
    };

    const lensRadius = (mode: Mode, host: HTMLElement | null) => {
      if (mode === "text") return R_TEXT;
      if (mode === "zoom") return R_ZOOM;
      if (mode === "photo") {
        return Number(host?.getAttribute("data-lens-radius") || "96");
      }
      return 0;
    };

    const write = () => {
      const cx = cursor.current.x;
      const cy = cursor.current.y;
      const lx = lens.current.x;
      const ly = lens.current.y;
      const mode = modeRef.current;
      const host = hostRef.current;
      const quietDot = mode === "photo" && keepsDotCursor(host);
      const isLens =
        (mode === "photo" ||
          mode === "text" ||
          mode === "zoom" ||
          mode === "preview") &&
        !quietDot;

      if (dotRef.current) {
        const dx = isLens ? lx : cx;
        const dy = isLens ? ly : cy;
        dotRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
      if (ringRef.current && !isLens) {
        // Name mode: ring rides with the (slower) lens point so it matches the mask
        const rx = mode === "name" ? lx : cx;
        const ry = mode === "name" ? ly : cy;
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      if (photoRingRef.current) {
        photoRingRef.current.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      }
      if (textRingRef.current) {
        textRingRef.current.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      }
      if (zoomRingRef.current) {
        zoomRingRef.current.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      }
      if (previewAnchorRef.current) {
        previewAnchorRef.current.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      }
      if (previewRingSlotRef.current) {
        previewRingSlotRef.current.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      }
      if (mode === "preview" && host && previewImgRef.current) {
        const raw = host.getAttribute("data-preview-src");
        if (raw) {
          const src = new URL(raw, window.location.href).href;
          if (previewImgRef.current.src !== src) previewImgRef.current.src = src;
        }
      }

      if (pillRef.current) {
        let show = false;
        let text = TEXT_PILL;
        let x = lx;
        let y = ly;
        let oxblood = false;
        if (mode === "text") {
          show = true;
          text = TEXT_PILL;
          x = lx + R_TEXT * 0.55;
          y = ly + R_TEXT * 0.75;
        } else if (mode === "photo") {
          const pillText = host?.getAttribute("data-lens-pill");
          if (pillText) {
            show = true;
            text = pillText;
            const pr = Number(host?.getAttribute("data-lens-radius") || "96");
            x = lx + pr * 0.6;
            y = ly + pr * 0.85;
          }
        } else if (mode === "preview" && !overLinksRef.current) {
          show = true;
          text = host?.getAttribute("data-preview-label") || "";
          x = lx + R_PREVIEW * 0.55;
          y = ly + R_PREVIEW * 0.85;
        } else if (mode === "label") {
          show = true;
          oxblood = true;
          text = host?.getAttribute("data-cursor-label") || "";
          x = cx + 14;
          y = cy - 10;
        }
        if ((pillRef.current.textContent || "").trim() !== text) {
          pillRef.current.textContent = text;
        }
        pillRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        pillRef.current.classList.toggle(styles.pillActive, show);
        pillRef.current.classList.toggle(styles.pillLabel, oxblood);
      }

      const r = lensRadius(mode, host);
      if (r > 0) {
        const tickPos = [
          { x: lx, y: ly - r - 14 },
          { x: lx, y: ly + r + 14 },
          { x: lx - r - 14, y: ly },
          { x: lx + r + 14, y: ly },
        ];
        tickRefs.current.forEach((t, i) => {
          if (!t) return;
          if (mode === "text" && (i === 0 || i === 3)) return;
          t.style.transform = `translate3d(${tickPos[i].x}px, ${tickPos[i].y}px, 0)`;
        });
      }
      if (mode === "text" && host) {
        updateTextLens(lx, ly, host);
      } else if (mode === "photo" && host) {
        updatePhotoLens(quietDot ? cx : lx, quietDot ? cy : ly, host);
      } else if (mode === "name" && host) {
        updateNameLens(lx, ly, host);
      } else if (mode === "zoom" && host) {
        updateZoomLens(
          lx,
          ly,
          host,
          zoomGlassRef.current,
          zoomImgRef.current
        );
      } else if (mode !== "photo" && mode !== "text") {
        clearLensSurfaces();
      }
    };

    const tick = () => {
      const mode = modeRef.current;
      const cEase = LERP;
      const lEase =
        mode === "photo" ||
        mode === "text" ||
        mode === "zoom" ||
        mode === "name" ||
        mode === "preview"
          ? LERP_LENS
          : LERP;

      cursor.current.x += (pointer.current.x - cursor.current.x) * cEase;
      cursor.current.y += (pointer.current.y - cursor.current.y) * cEase;
      lens.current.x += (pointer.current.x - lens.current.x) * lEase;
      lens.current.y += (pointer.current.y - lens.current.y) * lEase;

      write();
      raf.current = requestAnimationFrame(tick);
    };

    const ensure = () => {
      if (running.current) return;
      running.current = true;
      raf.current = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      setVisible(true);

      const hit = hitTest(e.clientX, e.clientY);
      if (
        hit.mode !== modeRef.current ||
        hit.host !== hostRef.current ||
        hit.overLinks !== overLinksRef.current
      ) {
        overLinksRef.current = hit.overLinks;
        applyMode(hit.mode, hit.host);
      } else {
        hostRef.current = hit.host;
      }
      ensure();
    };

    const onScroll = () => {
      if (!visible.current) return;
      const hit = hitTest(pointer.current.x, pointer.current.y);
      if (
        hit.mode !== modeRef.current ||
        hit.host !== hostRef.current ||
        hit.overLinks !== overLinksRef.current
      ) {
        overLinksRef.current = hit.overLinks;
        applyMode(hit.mode, hit.host);
      }
      ensure();
    };

    const onLeave = () => {
      setVisible(false);
      overLinksRef.current = false;
      applyMode("none", null);
      clearLensSurfaces();
    };

    pointer.current = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
    };
    cursor.current = { ...pointer.current };
    lens.current = { ...pointer.current };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    ensure();

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf.current);
      running.current = false;
      clearLensSurfaces();
    };
  }, [mounted, enabled]);

  if (!mounted || !enabled) return null;

  return createPortal(
    <div
      ref={rootRef}
      className={styles.root}
      aria-hidden
      data-site-cursor
    >
      <div ref={previewAnchorRef} className={styles.previewAnchor}>
        <div ref={previewGlassRef} className={styles.previewGlass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={previewImgRef} alt="" />
        </div>
      </div>
      <div ref={zoomGlassRef} className={styles.zoomGlass}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={zoomImgRef} alt="" />
      </div>
      <div ref={dotRef} className={styles.dot} />
      <div ref={ringRef} className={styles.ring} />
      <div
        ref={photoRingRef}
        className={`${styles.lensRing} ${styles.lensRingPhoto}`}
      />
      <div
        ref={textRingRef}
        className={`${styles.lensRing} ${styles.lensRingText}`}
      />
      <div
        ref={zoomRingRef}
        className={`${styles.lensRing} ${styles.lensRingZoom}`}
      />
      <div ref={previewRingSlotRef} className={styles.previewAnchor}>
        <div
          ref={previewRingRef}
          className={`${styles.lensRing} ${styles.lensRingPreview}`}
        />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          ref={(el) => {
            tickRefs.current[i] = el;
          }}
          className={i < 2 ? styles.tickV : styles.tickH}
        />
      ))}
      <div ref={pillRef} className={styles.pill}>
        ( read closer ) ×1.16
      </div>
    </div>,
    document.body
  );
}
