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

function refreshAfterFonts() {
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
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
