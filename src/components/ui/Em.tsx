"use client";

import type { ReactNode } from "react";
import { useLang } from "@/components/LangProvider";
import styles from "./Em.module.css";

const CYRILLIC = /[\u0400-\u04FF]/;

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return "";
}

/** Italic accent. Cyrillic in RU uses Cormorant; Latin (e.g. "Nikita") stays Fraunces. */
export function Em({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { lang } = useLang();
  const ruFace = lang === "ru" && CYRILLIC.test(textOf(children));
  const cls = [styles.em, ruFace ? styles.ru : "", className]
    .filter(Boolean)
    .join(" ");
  return <em className={cls}>{children}</em>;
}
