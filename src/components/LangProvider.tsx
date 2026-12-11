"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Lang } from "@/lib/dictionary";

gsap.registerPlugin(ScrollTrigger);

const LANG_KEY = "nikita-lang";
const LANG_EVENT = "nikita-lang-change";

type LangContextValue = {
  lang: Lang;
  setLang: (next: Lang) => void;
};

const LangContext = createContext<LangContextValue | null>(null);

function readStoredLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ru") return "ru";
  } catch {
    /* ignore */
  }
  return "en";
}

function subscribe(onChange: () => void) {
  window.addEventListener(LANG_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(LANG_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Scroll position captured in the click, before React re-renders.
 * Rebuilding the Manifesto pin removes its spacer for a moment; the browser
 * clamps the scroll while that spacer is gone, then the spacer comes back
 * and the reader would be left inside the Process pin. Restores keep the
 * position from the click until the spacer exists again.
 */
let langAnchor: number | null = null;

function restoreLangAnchor() {
  if (langAnchor == null) return;
  if (Math.abs(window.scrollY - langAnchor) > 1) window.scrollTo(0, langAnchor);
}

function refreshAfterFonts() {
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
    restoreLangAnchor();
    // The Manifesto pin spacer returns a frame or two later. Keep putting
    // the reader back until it does, then stop so a real scroll is left alone.
    const started = performance.now();
    const tick = () => {
      restoreLangAnchor();
      if (langAnchor != null && performance.now() - started < 160) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
    window.setTimeout(() => {
      restoreLangAnchor();
      langAnchor = null;
    }, 200);
  });
}

export function LangProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readStoredLang, () => "en" as const);
  const skipFirstRefresh = useRef(true);

  useEffect(() => {
    document.documentElement.lang = lang;
    // The first English paint matches SSR. Refreshing ScrollTrigger then
    // can cut off an anchor glide that starts during font load.
    if (skipFirstRefresh.current) {
      skipFirstRefresh.current = false;
      if (lang === "en") return;
    }
    refreshAfterFonts();
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    langAnchor = window.scrollY;
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = next;
    window.dispatchEvent(new Event(LANG_EVENT));
    refreshAfterFonts();
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) {
    throw new Error("useLang must be used within LangProvider");
  }
  return ctx;
}
