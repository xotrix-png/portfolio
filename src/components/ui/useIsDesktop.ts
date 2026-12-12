"use client";

import { useSyncExternalStore } from "react";
import { DESKTOP_MQ } from "@/lib/breakpoints";

const QUERY = DESKTOP_MQ;

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * True at the Hero/Manifesto breakpoint. For effects and ScrollTriggers only.
 * Never branch markup on this — use CSS `@media (min-width: 900px)`.
 */
export function useIsDesktop() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
