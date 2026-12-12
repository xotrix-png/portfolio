"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import Image from "next/image";
import { TouchLens } from "@/components/lens/TouchLens";
import { Em } from "@/components/ui/Em";
import { COARSE_MQ } from "@/lib/breakpoints";
import styles from "./About.module.css";

function setDeveloped(el: HTMLElement) {
  const on = el.toggleAttribute("data-developed");
  el.setAttribute("aria-pressed", on ? "true" : "false");
}

export function AboutPet({
  caption,
  halftone,
  color,
  sizes,
}: {
  caption: string;
  halftone: string;
  color: string;
  sizes: string;
}) {
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia(COARSE_MQ).matches) return;
    const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (e.detail > 0 && fineHover) return;
    setDeveloped(e.currentTarget);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    setDeveloped(e.currentTarget);
  };

  return (
    <div
      className={styles.pet}
      role="button"
      tabIndex={0}
      aria-pressed="false"
      onClick={onClick}
      onKeyDown={onKeyDown}
      data-reveal=""
    >
      <span
        className={styles.im}
        data-lens="photo"
        data-lens-radius="96"
        data-lens-zoom="1.1"
        data-lens-cursor="dot"
      >
        <Image
          className={styles.photo}
          src={halftone}
          alt=""
          width={600}
          height={750}
          sizes={sizes}
          draggable={false}
        />
        <span className={styles.petLens} aria-hidden>
          <Image
            className={`${styles.photo} ${styles.petLensImg}`}
            data-lens-img=""
            src={color}
            alt=""
            width={600}
            height={750}
            sizes={sizes}
            draggable={false}
          />
        </span>
        <TouchLens
          chromeOnly
          fill
          parkX={0.55}
          parkY={0.4}
          parkR={0.22}
          plate={
            <Image
              className={styles.photo}
              src={color}
              alt=""
              width={600}
              height={750}
              sizes={sizes}
              draggable={false}
            />
          }
        />
      </span>
      <span className={styles.cap}>
        <Em>{caption}</Em>
      </span>
    </div>
  );
}
