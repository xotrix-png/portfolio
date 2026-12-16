import { localize } from "@/lib/ruTypograf";

export type TextRun = { text: string; em?: boolean };

export type ServiceRow = {
  num: string;
  name: TextRun[];
  oneLiner: string;
  included: string[];
  secondLabel: string;
  secondChips: string[];
  secondNote: string;
};

export type ServicesCopy = {
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  title: TextRun[];
  titleSup: string;
  serif: string;
  builtLead: string;
  builtPlatforms: [string, string, string];
  subIncluded: string;
  subBuilt: string;
  subNext: string;
  flowDesign: string;
  designChip: string;
  nextText: string;
  nextLink: string;
  footerLeft: string;
  footerRight: string;
  mobileFooterLeft: string;
  mobileFooterRight: string;
  cursorOpen: string;
  cursorClose: string;
  rows: [ServiceRow, ServiceRow, ServiceRow, ServiceRow];
};

export const services: { en: ServicesCopy; ru: ServicesCopy } = localize({
  en: {
    headerLeft: "03 — Services",
    headerCenter: "Nikita — Portfolio, Vol. 01",
    headerRight: "p. 04",
    title: [{ text: "What I " }, { text: "make", em: true }],
    titleSup: "(04)",
    serif: "Every project starts in Figma, by hand.",
    builtLead: "Then it’s built the way it fits best —",
    builtPlatforms: ["Tilda", "Framer", "custom code"],
    subIncluded: "( Included )",
    subBuilt: "( How it’s built )",
    subNext: "( Next step )",
    flowDesign: "Design",
    designChip: "Figma — by hand",
    nextText: "Tell me about your product — I’ll suggest the right build.",
    nextLink: "Discuss",
    footerLeft:
      "No templates · no prices online — every project is quoted individually",
    footerRight: "( 04 — Process ) next ↓",
    mobileFooterLeft: "Quoted per project",
    mobileFooterRight: "( 04 — Process ) ↓",
    cursorOpen: "open",
    cursorClose: "close",
    rows: [
      {
        num: "01",
        name: [{ text: "Branding " }, { text: "& identity", em: true }],
        oneLiner:
          "Logo, type, colour and tone of voice — a system your brand can live in.",
        included: [
          "Brand & competitor research, moodboard",
          "Logo & variations",
          "Brand colours & type",
          "Graphic elements & patterns",
          "Touchpoints: cards, social, packaging (as needed)",
          "Mini brand guidelines",
        ],
        secondLabel: "Deliver",
        secondChips: ["Source files", "PDF guide"],
        secondNote: "all yours to keep and use",
      },
      {
        num: "02",
        name: [{ text: "Landing " }, { text: "pages", em: true }],
        oneLiner: "One page, one goal. Built to convert — and to be remembered.",
        included: [
          "Structure & copy skeleton",
          "Original design in Figma",
          "Desktop & mobile",
          "Motion & interactions",
          "Build, domain, lead forms, analytics",
        ],
        secondLabel: "Build",
        secondChips: ["Tilda", "Framer", "Code"],
        secondNote: "platform chosen per project",
      },
      {
        num: "03",
        name: [{ text: "Multipage " }, { text: "websites", em: true }],
        oneLiner:
          "Company and portfolio sites with clear structure and room to grow.",
        included: [
          "Sitemap & page logic",
          "Design system: components, grid, styles",
          "All key pages, desktop & mobile",
          "Motion & page transitions",
          "Build & launch",
          "Easy editing: change texts, add pages yourself",
        ],
        secondLabel: "Build",
        secondChips: ["Tilda", "Framer", "Code"],
        secondNote: "platform chosen per project",
      },
      {
        num: "04",
        name: [{ text: "E-commerce " }, { text: "stores", em: true }],
        oneLiner:
          "Online stores that feel like the brand, not like a template shop.",
        included: [
          "Catalogue & filters structure",
          "Product cards, cart, checkout",
          "Figma design, desktop & mobile",
          "Payments & delivery",
          "Admin panel to add products yourself",
          "Launch & basic analytics",
        ],
        secondLabel: "Build",
        secondChips: ["Tilda", "Code"],
        secondNote: "platform chosen per project",
      },
    ],
  },
  ru: {
    headerLeft: "03 — Услуги",
    headerCenter: "Nikita — Портфолио, т. 01",
    headerRight: "с. 04",
    title: [{ text: "Что я " }, { text: "делаю", em: true }],
    titleSup: "(04)",
    serif: "Каждый проект начинается в Figma — вручную.",
    builtLead: "Затем собирается так, как подходит лучше всего —",
    builtPlatforms: ["Tilda", "Framer", "свой код"],
    subIncluded: "( Что входит )",
    subBuilt: "( Как собирается )",
    subNext: "( Следующий шаг )",
    flowDesign: "Дизайн",
    designChip: "Figma — вручную",
    nextText: "Расскажите о продукте — я подскажу, как лучше собрать.",
    nextLink: "Обсудить",
    footerLeft:
      "Никаких шаблонов · цен на сайте нет — каждый проект считается индивидуально",
    footerRight: "( 04 — Процесс ) далее ↓",
    mobileFooterLeft: "Расчёт под проект",
    mobileFooterRight: "( 04 — Процесс ) ↓",
    cursorOpen: "открыть",
    cursorClose: "закрыть",
    rows: [
      {
        num: "01",
        name: [{ text: "Брендинг " }, { text: "и айдентика", em: true }],
        oneLiner:
          "Логотип, шрифты, цвет и тон голоса — система, в которой может жить ваш бренд.",
        included: [
          "Исследование бренда и конкурентов, мудборд",
          "Логотип и его вариации",
          "Фирменные цвета и шрифты",
          "Графические элементы и паттерны",
          "Точки контакта: визитки, соцсети, упаковка (по необходимости)",
          "Мини-гайдлайн бренда",
        ],
        secondLabel: "Передача",
        secondChips: ["Исходники", "PDF-гайд"],
        secondNote: "всё остаётся у вас",
      },
      {
        num: "02",
        name: [{ text: "Лендинг-" }, { text: "страницы", em: true }],
        oneLiner:
          "Одна страница, одна цель. Сделана, чтобы конвертировать — и запоминаться.",
        included: [
          "Структура и скелет текста",
          "Авторский дизайн в Figma",
          "Десктоп и мобильная версия",
          "Анимации и взаимодействия",
          "Сборка, домен, формы заявок, аналитика",
        ],
        secondLabel: "Сборка",
        secondChips: ["Tilda", "Framer", "Код"],
        secondNote: "платформа выбирается под проект",
      },
      {
        num: "03",
        name: [{ text: "Многостраничные " }, { text: "сайты", em: true }],
        oneLiner:
          "Сайты компаний и портфолио с понятной структурой и запасом на рост.",
        included: [
          "Карта сайта и логика страниц",
          "Дизайн-система: компоненты, сетка, стили",
          "Все ключевые страницы, десктоп и мобильная версия",
          "Анимации и переходы между страницами",
          "Сборка и запуск",
          "Лёгкое редактирование: меняйте тексты и добавляйте страницы самостоятельно",
        ],
        secondLabel: "Сборка",
        secondChips: ["Tilda", "Framer", "Код"],
        secondNote: "платформа выбирается под проект",
      },
      {
        num: "04",
        name: [{ text: "E-commerce " }, { text: "магазины", em: true }],
        oneLiner:
          "Интернет-магазины, которые ощущаются как бренд, а не как шаблонная витрина.",
        included: [
          "Структура каталога и фильтров",
          "Карточки товаров, корзина, оформление заказа",
          "Дизайн в Figma, десктоп и мобильная версия",
          "Оплата и доставка",
          "Админка, чтобы добавлять товары самостоятельно",
          "Запуск и базовая аналитика",
        ],
        secondLabel: "Сборка",
        secondChips: ["Tilda", "Код"],
        secondNote: "платформа выбирается под проект",
      },
    ],
  },
});
