import { localize } from "@/lib/ruTypograf";

export type TextRun = { text: string; em?: boolean };

export type ProcessStep = {
  num: string;
  name: TextRun[];
  description: string;
  youGet: string;
};

export type ProcessCopy = {
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  title: TextRun[];
  titleSup: string;
  serif: string;
  youGetLabel: string;
  footerRight: string;
  footerRightMobile: string;
  cursorLabel: string;
  swipe: string;
  swipeBoth: string;
  bullet: string;
  arrow: string;
  carousel: string;
  steps: ProcessStep[];
};

export const process: { en: ProcessCopy; ru: ProcessCopy } = localize({
  en: {
    headerLeft: "04 — Process",
    headerCenter: "Nikita — Portfolio, Vol. 01",
    headerRight: "p. 05",
    title: [{ text: "From sketch " }, { text: "to site", em: true }],
    titleSup: "(05)",
    serif: "From the first call to a live site — in five steps.",
    youGetLabel: "( You get )",
    footerRight: "( 05 — About ) next ↓",
    footerRightMobile: "( 05 — About ) ↓",
    cursorLabel: "drag ↔",
    swipe: "Swipe →",
    swipeBoth: "← Swipe →",
    bullet: "●",
    arrow: "→",
    carousel: "carousel",
    steps: [
      {
        num: "01",
        name: [{ text: "Intro " }, { text: "& brief", em: true }],
        description: "A call about your goals, audience and references.",
        youGet: "a clear brief",
      },
      {
        num: "02",
        name: [{ text: "Concept " }, { text: "& direction", em: true }],
        description:
          "Moodboard and style direction — how the project should look and feel.",
        youGet: "the direction",
      },
      {
        num: "03",
        name: [{ text: "Design " }, { text: "in Figma", em: true }],
        description: "First screen, revisions, then all pages — desktop & mobile.",
        youGet: "the full design",
      },
      {
        num: "04",
        name: [{ text: "Development " }, { text: "& motion", em: true }],
        description:
          "Built on Tilda, Framer or code — with animations and interactions.",
        youGet: "a live staging site",
      },
      {
        num: "05",
        name: [{ text: "Launch " }, { text: "& handover", em: true }],
        description:
          "Domain, cross-device QA, handover of access, short post-launch support.",
        youGet: "your site, live",
      },
    ],
  },
  ru: {
    headerLeft: "04 — Процесс",
    headerCenter: "Nikita — Портфолио, т. 01",
    headerRight: "с. 05",
    title: [{ text: "От эскиза " }, { text: "до сайта", em: true }],
    titleSup: "(05)",
    serif: "От первого звонка до живого сайта — за пять шагов.",
    youGetLabel: "( Вы получаете )",
    footerRight: "( 05 — Обо мне ) далее ↓",
    footerRightMobile: "( 05 — Обо мне ) ↓",
    cursorLabel: "тяните ↔",
    swipe: "листайте →",
    swipeBoth: "← листайте →",
    bullet: "●",
    arrow: "→",
    carousel: "карусель",
    steps: [
      {
        num: "01",
        name: [{ text: "Знакомство " }, { text: "и бриф", em: true }],
        description: "Созвон о ваших целях, аудитории и референсах.",
        youGet: "чёткий бриф",
      },
      {
        num: "02",
        name: [{ text: "Концепция " }, { text: "и направление", em: true }],
        description:
          "Мудборд и стилевое направление — как проект должен выглядеть и ощущаться.",
        youGet: "направление",
      },
      {
        num: "03",
        name: [{ text: "Дизайн " }, { text: "в Figma", em: true }],
        description:
          "Первый экран, правки, затем все страницы — десктоп и мобильная версия.",
        youGet: "готовый дизайн",
      },
      {
        num: "04",
        name: [{ text: "Разработка " }, { text: "и анимация", em: true }],
        description:
          "Сборка на Tilda, Framer или коде — с анимациями и взаимодействиями.",
        youGet: "рабочий тестовый сайт",
      },
      {
        num: "05",
        name: [{ text: "Запуск " }, { text: "и передача", em: true }],
        description:
          "Домен, проверка на всех устройствах, передача доступов, короткая поддержка после запуска.",
        youGet: "ваш сайт в сети",
      },
    ],
  },
});
