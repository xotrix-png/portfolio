import { localize } from "@/lib/ruTypograf";

export type TextRun = { text: string; em?: boolean };

export type AboutCopy = {
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  title: TextRun[];
  paragraphs: [TextRun[], TextRun[]];
  figCaption: string;
  figCaptionOn: string;
  figCaptionTouch: string;
  figCaptionTouchOn: string;
  offScreen: string;
  pets: [string, string, string];
  linkBehance: string;
  linkTelegram: string;
  footerLeft: string;
  footerRight: string;
};

export const about: { en: AboutCopy; ru: AboutCopy } = localize({
  en: {
    headerLeft: "05 — About",
    headerCenter: "Nikita — Portfolio, Vol. 01",
    headerRight: "p. 06",
    title: [{ text: "Hi, I’m " }, { text: "Nikita", em: true }],
    paragraphs: [
      [
        { text: "Independent designer & developer. I design everything " },
        { text: "by hand", em: true },
        {
          text: " in Figma and build it myself — in Tilda, Framer or code. I’m also a design curator who teaches other designers Figma, and the founder of ",
        },
        { text: "Nucleus Design", em: true },
        { text: " studio." },
      ],
      [
        { text: "Outside the screen: two cats, new cities, and a job I " },
        { text: "genuinely love", em: true },
        { text: "." },
      ],
    ],
    figCaption: "Fig. 06 — hover to develop",
    figCaptionOn: "Fig. 06 — developed under the lens",
    figCaptionTouch: "Fig. 06 — tap to develop",
    figCaptionTouchOn: "Fig. 06 — developed",
    offScreen: "( Off the screen )",
    pets: [
      "Oct 31 — a little makeup",
      "The Siamese — chief art director",
      "The tortie — quality control",
    ],
    linkBehance: "Behance",
    linkTelegram: "Telegram channel",
    footerLeft: "Nikita — designer & developer",
    footerRight: "( 06 — Contact ) next ↓",
  },
  ru: {
    headerLeft: "05 — Обо мне",
    headerCenter: "Nikita — Портфолио, т. 01",
    headerRight: "с. 06",
    title: [{ text: "Привет, я " }, { text: "Nikita", em: true }],
    paragraphs: [
      [
        { text: "Независимый дизайнер и разработчик. Я рисую всё " },
        { text: "вручную", em: true },
        {
          text: " в Figma и сам собираю — на Tilda, Framer или коде. Ещё я куратор по дизайну: учу других дизайнеров Figma, и основатель студии ",
        },
        { text: "Nucleus Design", em: true },
        { text: "." },
      ],
      [
        { text: "Вне экрана: два кота, новые города и работа, которую я " },
        { text: "по\u2011настоящему люблю", em: true },
        { text: "." },
      ],
    ],
    figCaption: "Фиг. 06 — наведите, чтобы проявить",
    figCaptionOn: "Фиг. 06 — проявлено под линзой",
    figCaptionTouch: "Фиг. 06 — нажмите, чтобы проявить",
    figCaptionTouchOn: "Фиг. 06 — проявлено",
    offScreen: "( Вне экрана )",
    pets: [
      "31 октября — немного макияжа",
      "Сиамка — главный арт\u2011директор",
      "Черепаховая — отдел контроля качества",
    ],
    linkBehance: "Behance",
    linkTelegram: "Телеграм-канал",
    footerLeft: "Nikita — дизайнер и разработчик",
    footerRight: "( 06 — Контакты ) далее ↓",
  },
});
