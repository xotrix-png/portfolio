"use client";

import { useLayoutEffect, type RefObject } from "react";
import chrome from "@/components/ui/PageChrome.module.css";
import { useReveal } from "@/components/ui/useReveal";

/** Stamp the shared header rule, then run the one entrance per screen. */
export function useScreenReveal(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    ref.current
      ?.querySelector(`.${chrome.headerRule}`)
      ?.setAttribute("data-reveal", "rule");
  }, [ref]);
  useReveal(ref);
}
