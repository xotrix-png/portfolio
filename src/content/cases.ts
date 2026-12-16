// src/content/cases.ts — single source of truth for Work. New case = one object here + two cover files.
// Do not hard-code project names anywhere in the Work components.

import { ecommerceHyphenDeep, ruTypografDeep } from "@/lib/ruTypograf";

export type Case = {
  slug: string;
  title: string; // brand name, never translated
  order: number; // 1 = first
  featured: boolean; // true → full spread; every case is also in the "/ All work" index
  cover: string; // colour cover, 2080×1440
  coverHt: string; // halftone cover (transparent PNG-in-WebP), same size
  behance: string | null; // null → show "(coming soon)" next to the Behance link
  live: string | null; // null → show the "concept project" tag instead of "Live site"
  concept: boolean; // true for Dolce Vita
  hasDev: boolean; // true if Nikita did the development (affects "Done by" copy)
  en: { niche: string; scope: string[]; built: string; caption: string };
  ru: { niche: string; scope: string[]; built: string; caption: string };
};

const caseList: Case[] = [
  {
    slug: "monterre",
    title: "Montérre",
    order: 1,
    featured: true,
    cover: "/covers/monterre.webp",
    coverHt: "/covers/monterre-ht.webp",
    behance: null, // TODO Nikita: paste the Behance URL when the case is published
    live: "https://monttere.vercel.app",
    concept: false,
    hasDev: true,
    en: {
      niche: "Luxury brand website",
      scope: ["Brand & web design", "Development"],
      built: "Figma → custom code, Vercel",
      caption: "Montérre — luxury brand website",
    },
    ru: {
      niche: "Сайт люксового бренда",
      scope: ["Бренд и веб-дизайн", "Разработка"],
      built: "Figma → свой код, Vercel",
      caption: "Montérre — сайт люксового бренда",
    },
  },
  {
    slug: "mark-hollis",
    title: "Mark Hollis",
    order: 2,
    featured: true,
    cover: "/covers/mark-hollis.webp",
    coverHt: "/covers/mark-hollis-ht.webp",
    behance: "https://www.behance.net/gallery/259302021/MARK-HOLLIS-Landscape-Architect",
    live: "https://mark-hollis.vercel.app",
    concept: false,
    hasDev: true,
    en: {
      niche: "Landscape architect",
      scope: ["Web design", "Development"],
      built: "Figma → custom code, Vercel",
      caption: "Mark Hollis — landscape architect",
    },
    ru: {
      niche: "Ландшафтный архитектор",
      scope: ["Веб-дизайн", "Разработка"],
      built: "Figma → свой код, Vercel",
      caption: "Mark Hollis — ландшафтный архитектор",
    },
  },
  {
    slug: "dolce-vita",
    title: "Dolce Vita",
    order: 3,
    featured: true,
    cover: "/covers/dolce-vita.webp",
    coverHt: "/covers/dolce-vita-ht.webp",
    behance: "https://www.behance.net/gallery/241223169/Dolce-Vita-Vitamins-website",
    live: null, // concept project, Behance only
    concept: true,
    hasDev: false,
    en: {
      niche: "Natural vitamins website",
      scope: ["Web design"],
      built: "Figma — concept project",
      caption: "Dolce Vita — natural vitamins",
    },
    ru: {
      niche: "Сайт натуральных витаминов",
      scope: ["Веб-дизайн"],
      built: "Figma — концепт-проект",
      caption: "Dolce Vita — натуральные витамины",
    },
  },
];

export const cases: Case[] = caseList.map((item) => ({
  ...item,
  en: ecommerceHyphenDeep(item.en),
  ru: ruTypografDeep(item.ru),
}));
