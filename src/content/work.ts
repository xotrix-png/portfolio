import { localize } from "@/lib/ruTypograf";

export type TextRun = { text: string; em?: boolean };

export type WorkCopy = {
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  titleA: TextRun[];
  titleSup: string;
  introA1: string;
  introA2Before: string;
  introA2Link: string;
  introA2After: string;
  figCaptionPrefix: string;
  figCaptionRest: string;
  figHint: string;
  figHintOn: string;
  specNiche: string;
  specScope: string;
  specBuilt: string;
  specDone: string;
  doneWithDev: string;
  doneDesignOnly: string;
  linkBehance: string;
  linkLive: string;
  comingSoon: string;
  conceptTag: string;
  footerBLeftLead: string;
  footerBRightBefore: string;
  footerBRightLink: string;
  footerCLeftLead: string;
  footerCLeftLink: string;
  footerCRight: string;
  titleD: TextRun[];
  introD1: string;
  introD2: string;
  indexHead: [string, string, string, string, string];
  indexBehance: string;
  indexSoon: string;
  indexLive: string;
  indexConcept: string;
  ghostTitle: string;
  ghostNiche: string;
  ghostScope: string;
  ghostLink: string;
  hint: string;
  discuss: string;
  footerDFeatured: string;
  footerDIndex: string;
  footerDProjects: string;
  footerDNext: string;
  titleSlash: string;
  doneName: string;
  lensPillCover: string;
  lensPillIndexBefore: string;
  lensPillIndexAfter: string;
};

export const work: { en: WorkCopy; ru: WorkCopy } = localize({
  en: {
    headerLeft: "02 — Selected work",
    headerCenter: "Nikita — Portfolio, Vol. 01",
    headerRight: "p. 03",
    titleA: [{ text: "Selected " }, { text: "work", em: true }],
    titleSup: "(03)",
    introA1: "Featured cases — full spreads.",
    introA2Before: "Everything else lives in ",
    introA2Link: "/ all work",
    introA2After: " below.",
    figCaptionPrefix: "Fig. 03.",
    figCaptionRest: " — ",
    figHint: "halftone — hover to develop",
    figHintOn: "developed — full colour",
    specNiche: "Niche",
    specScope: "Scope",
    specBuilt: "Built with",
    specDone: "Done by",
    doneWithDev: "— design & development, solo",
    doneDesignOnly: "— design, solo",
    linkBehance: "Behance",
    linkLive: "Live site",
    comingSoon: "(coming soon)",
    conceptTag: "concept project",
    footerBLeftLead: "Next —",
    footerBRightBefore: "( scroll ) — then ",
    footerBRightLink: "/ all work (03)",
    footerCLeftLead: "Next —",
    footerCLeftLink: "/ all work (03)",
    footerCRight: "( scroll ) — the full index",
    titleD: [{ text: "All " }, { text: "work", em: true }],
    introD1: "The full index. New cases are added here first —",
    introD2: "featured ones also get a spread above.",
    indexHead: ["No.", "Project", "Niche", "Scope", "Links"],
    indexBehance: "Behance",
    indexSoon: "(soon)",
    indexLive: "Live",
    indexConcept: "concept",
    ghostTitle: "Your project",
    ghostNiche: "Next case — slot open",
    ghostScope: "Brand · Website · Store",
    ghostLink: "Discuss a project",
    hint: "hover a row — the lens previews the cover",
    discuss: "Discuss a project",
    footerDFeatured: "Featured:",
    footerDIndex: "· full index:",
    footerDProjects: "projects",
    footerDNext: "( 03 — Services ) next ↓",
    titleSlash: "/",
    doneName: "Nikita",
    lensPillCover: "( hover ) developing — ×1.1",
    lensPillIndexBefore: "( preview )",
    lensPillIndexAfter: "— open case ↗",
  },
  ru: {
    headerLeft: "02 — Избранные работы",
    headerCenter: "Nikita — Портфолио, т. 01",
    headerRight: "с. 03",
    titleA: [{ text: "Избранные " }, { text: "работы", em: true }],
    titleSup: "(03)",
    introA1: "Ключевые кейсы — на полный разворот.",
    introA2Before: "Всё остальное — ниже, в ",
    introA2Link: "/ все работы",
    introA2After: ".",
    figCaptionPrefix: "Фиг. 03.",
    figCaptionRest: " — ",
    figHint: "растр — наведите, чтобы проявить",
    figHintOn: "проявлено — полный цвет",
    specNiche: "Ниша",
    specScope: "Состав работ",
    specBuilt: "Сборка",
    specDone: "Автор",
    doneWithDev: "— дизайн и разработка, соло",
    doneDesignOnly: "— дизайн, соло",
    linkBehance: "Behance",
    linkLive: "Живой сайт",
    comingSoon: "(скоро)",
    conceptTag: "концепт-проект",
    footerBLeftLead: "Далее —",
    footerBRightBefore: "( листайте ) — затем ",
    footerBRightLink: "/ все работы (03)",
    footerCLeftLead: "Далее —",
    footerCLeftLink: "/ все работы (03)",
    footerCRight: "( листайте ) — полный список",
    titleD: [{ text: "Все " }, { text: "работы", em: true }],
    introD1: "Полный список. Новые кейсы появляются здесь первыми —",
    introD2: "избранные получают ещё и разворот выше.",
    indexHead: ["№", "Проект", "Ниша", "Состав", "Ссылки"],
    indexBehance: "Behance",
    indexSoon: "(скоро)",
    indexLive: "Сайт",
    indexConcept: "концепт",
    ghostTitle: "Ваш проект",
    ghostNiche: "Следующий кейс — место свободно",
    ghostScope: "Бренд · Сайт · Магазин",
    ghostLink: "Обсудить проект",
    hint: "наведите на строку — линза покажет обложку",
    discuss: "Обсудить проект",
    footerDFeatured: "Избранное:",
    footerDIndex: "· всего:",
    footerDProjects: "проекта",
    footerDNext: "( 03 — Услуги ) далее ↓",
    titleSlash: "/",
    doneName: "Nikita",
    lensPillCover: "( наведите ) проявляется — ×1.1",
    lensPillIndexBefore: "( превью )",
    lensPillIndexAfter: "— открыть ↗",
  },
});
