import { ecommerceHyphenDeep, ruTypografDeep } from "./ruTypograf";

export type Lang = "en" | "ru";

export type ManifestoWord = {
  text: string;
  kind: "normal" | "em" | "ser";
  struck?: boolean;
};

export type Dictionary = {
  brandRole: string;
  navWork: string;
  navWorkSup: string;
  navServices: string;
  navAbout: string;
  navContact: string;
  openFor: string;
  letsTalk: string;
  pageIndex: string;
  pageNum: string;
  vol: string;
  name: string;
  nameDef: [string, string, string];
  nameDefMobile: string;
  h1a: string;
  h1bBefore: string;
  h1Refuse: string;
  h1c: string;
  /** Mobile: single flowing sentence with refuse mid-line */
  h1MobileBefore: string;
  h1MobileAfter: string;
  sub: string;
  linkWork: string;
  linkDiscuss: string;
  linkWorkMobile: string;
  linkDiscussMobile: string;
  worksLabel: string;
  work1Name: string;
  work1Sub: string;
  work2Name: string;
  work2Sub: string;
  work3Name: string;
  work3Sub: string;
  svcLabel: string;
  svc1: string;
  svc2: string;
  svc3: string;
  svc3short: string;
  svc4: string;
  povLine1: string;
  povLine2: string;
  lensHint: string;
  lensHintMobile: string;
  fig: string;
  figPrefix: string;
  figRest: string;
  figMobilePrefix: string;
  figMobileRest: string;
  lpi: string;
  scaleTag: string;
  email: string;
  telegram: string;
  scroll: string;
  scrollMobile: string;
  gmtPrefix: string;
  menu: string;
  menuClose: string;
  menuLabel: string;
  /* Manifesto */
  mHeaderLeft: string;
  mHeaderCenter: string;
  mHeaderRight: string;
  mWords: ManifestoWord[];
  mFigCaptionBold: string;
  mFigCaptionRest: string;
  mFigNote: string;
  mItem1Label: string;
  mItem1Title: string;
  mItem1Em: string;
  mItem1Text: string;
  mItem2Label: string;
  mItem2TitleA: string;
  mItem2Em: string;
  mItem2TitleB: string;
  mItem2Text: string;
  mItem3Label: string;
  mItem3Title: string;
  mItem3Em: string;
  mItem3Text: string;
  mLinkWork: string;
  mBottomRight: string;
  mBottomRightMobile: string;
  mLensPill: string;
  langLabel: string;
  mFigAlt: string;
  /** Word indices that start a new line (after previous word). Empty = natural wrap. */
  mBreakBefore: number[];
};

export const dictionary: Record<Lang, Dictionary> = {
  en: {
    brandRole: "designer & developer",
    navWork: "Work",
    navWorkSup: "03",
    navServices: "Services",
    navAbout: "About",
    navContact: "Contact",
    openFor: "Open for projects",
    letsTalk: "Let’s talk",
    pageIndex: "( 00 — Index )",
    pageNum: "p. 01",
    vol: "Portfolio — Vol. 01 — 2026/27",
    name: "Nikita",
    nameDef: [
      "(n.) — independent",
      "designer & developer",
      "working worldwide",
    ],
    nameDefMobile: "(n.) — independent designer & developer",
    h1a: "Designs & builds brands",
    h1bBefore: "and websites that ",
    h1Refuse: "refuse",
    h1c: "to look like a template.",
    h1MobileBefore: "Designs & builds brands and websites that ",
    h1MobileAfter: " to look like a template.",
    sub: "Branding, landing pages, multipage websites and e-commerce — from the first sketch to live code, for clients anywhere in the world.",
    linkWork: "see selected work",
    linkDiscuss: "discuss a project",
    linkWorkMobile: "selected work",
    linkDiscussMobile: "discuss a project",
    worksLabel: "( Selected work — 03 )",
    work1Name: "Montérre",
    work1Sub: "luxury brand website",
    work2Name: "Mark Hollis",
    work2Sub: "landscape architect",
    work3Name: "Dolce Vita",
    work3Sub: "natural vitamins",
    svcLabel: "( Services )",
    svc1: "Branding",
    svc2: "Landing pages",
    svc3: "Multipage websites",
    svc3short: "Multipage sites",
    svc4: "E-commerce",
    povLine1: "a different point",
    povLine2: "of view",
    lensHint: "The lens develops colour — hover anything",
    lensHintMobile: "tap & hold — the lens develops colour",
    fig: "Fig. 01 — the author, developed",
    figPrefix: "Fig. 01",
    figRest: " — the author, developed",
    figMobilePrefix: "fig. 01",
    figMobileRest: " — the author, developed",
    lpi: "halftone / 65 lpi",
    scaleTag: "×1.1",
    email: "nucleusdesigncom@gmail.com",
    telegram: "Telegram",
    scroll: "( scroll ) ↓ — manifesto",
    scrollMobile: "( scroll ) ↓",
    gmtPrefix: "GMT+7 —",
    menu: "MENU +",
    menuClose: "CLOSE",
    menuLabel: "Menu",
    mHeaderLeft: "01 — Manifesto",
    mHeaderCenter: "Nikita — Portfolio, Vol. 01",
    mHeaderRight: "p. 02",
    mWords: [
      { text: "Every", kind: "normal" },
      { text: "layout", kind: "normal" },
      { text: "is", kind: "normal" },
      { text: "drawn", kind: "normal" },
      { text: "by", kind: "em" },
      { text: "hand", kind: "em" },
      { text: "in", kind: "normal" },
      { text: "Figma", kind: "normal" },
      { text: "—", kind: "normal" },
      { text: "no", kind: "normal" },
      { text: "templates,", kind: "normal" },
      { text: "no", kind: "normal" },
      { text: "AI", kind: "normal", struck: true },
      { text: "slop.", kind: "normal", struck: true },
      { text: "Then", kind: "normal" },
      { text: "I", kind: "normal" },
      { text: "build", kind: "normal" },
      { text: "it", kind: "normal" },
      { text: "myself:", kind: "em" },
      { text: "in", kind: "normal" },
      { text: "Tilda,", kind: "normal" },
      { text: "in", kind: "normal" },
      { text: "Framer,", kind: "normal" },
      { text: "or", kind: "normal" },
      { text: "in", kind: "normal" },
      { text: "clean", kind: "normal" },
      { text: "code.", kind: "normal" },
      { text: "One", kind: "ser" },
      { text: "person,", kind: "ser" },
      { text: "from", kind: "normal" },
      { text: "first", kind: "normal" },
      { text: "sketch", kind: "normal" },
      { text: "to", kind: "normal" },
      { text: "live", kind: "normal" },
      { text: "site.", kind: "normal" },
    ],
    mFigCaptionBold: "Fig. 02",
    mFigCaptionRest: " — the hand that draws / every layout. Halftone, 65 lpi.",
    mFigNote: "no templates were / harmed in the making",
    mItem1Label: "Design",
    mItem1Title: "Drawn",
    mItem1Em: "by hand",
    mItem1Text:
      "Original layouts, made in Figma. No templates, no generated filler.",
    mItem2Label: "No-code",
    mItem2TitleA: "Tilda",
    mItem2Em: "&",
    mItem2TitleB: "Framer",
    mItem2Text: "Fast to launch, easy for you to edit and update yourself.",
    mItem3Label: "Code",
    mItem3Title: "Custom",
    mItem3Em: "builds",
    mItem3Text:
      "Hand-built sites with AI-assisted development. Clean, fast, alive.",
    mLinkWork: "Selected work",
    mBottomRight: "02 — Selected work, 03 projects",
    mBottomRightMobile: "03 projects",
    mLensPill: "( read closer ) ×1.16",
    langLabel: "Language",
    mFigAlt: "Fig. 02 — the hand that draws every layout",
    // Lines: DRAWN by hand | … NO AI | … myself: IN | … CLEAN | CODE. One… FIRST | SKETCH…
    mBreakBefore: [6, 13, 20, 26, 31],
  },
  ru: {
    brandRole: "дизайнер и разработчик",
    navWork: "Работы",
    navWorkSup: "03",
    navServices: "Услуги",
    navAbout: "Обо мне",
    navContact: "Контакты",
    openFor: "Открыт к проектам",
    letsTalk: "Давайте поговорим",
    pageIndex: "( 00 — Титул )",
    pageNum: "с. 01",
    vol: "Портфолио — т. 01 — 2026/27",
    name: "Nikita",
    nameDef: [
      "(сущ.) — независимый",
      "дизайнер и разработчик",
      "работает по всему миру",
    ],
    nameDefMobile: "(сущ.) — независимый дизайнер и разработчик",
    h1a: "Проектирует и собирает бренды",
    h1bBefore: "и сайты, которые ",
    h1Refuse: "отказываются",
    h1c: "выглядеть как шаблон.",
    h1MobileBefore: "Проектирует и собирает бренды и сайты, которые ",
    h1MobileAfter: " выглядеть как шаблон.",
    sub: "Брендинг, лендинги, многостраничные сайты и e-commerce — от первого эскиза до живого кода, для клиентов в любой точке мира.",
    linkWork: "смотреть избранные работы",
    linkDiscuss: "обсудить проект",
    linkWorkMobile: "избранные работы",
    linkDiscussMobile: "обсудить проект",
    worksLabel: "( Избранные работы — 03 )",
    work1Name: "Montérre",
    work1Sub: "сайт люксового бренда",
    work2Name: "Mark Hollis",
    work2Sub: "ландшафтный архитектор",
    work3Name: "Dolce Vita",
    work3Sub: "натуральные витамины",
    svcLabel: "( Услуги )",
    svc1: "Брендинг",
    svc2: "Лендинги",
    svc3: "Многостраничные сайты",
    svc3short: "Многостраничные",
    svc4: "E-commerce",
    povLine1: "иная точка",
    povLine2: "зрения",
    lensHint: "Линза проявляет цвет — наведите на что угодно",
    lensHintMobile: "нажмите и держите — линза проявляет цвет",
    fig: "Фиг. 01 — автор, проявлен",
    figPrefix: "Фиг. 01",
    figRest: " — автор, проявлен",
    figMobilePrefix: "фиг. 01",
    figMobileRest: " — автор, проявлен",
    lpi: "растр / 65 lpi",
    scaleTag: "×1.1",
    email: "nucleusdesigncom@gmail.com",
    telegram: "Telegram",
    scroll: "( листайте ) ↓ — манифест",
    scrollMobile: "( листайте ) ↓",
    gmtPrefix: "GMT+7 —",
    menu: "МЕНЮ +",
    menuClose: "ЗАКРЫТЬ",
    menuLabel: "Меню",
    mHeaderLeft: "01 — Манифест",
    mHeaderCenter: "Nikita — Портфолио, т. 01",
    mHeaderRight: "с. 02",
    mWords: [
      { text: "Каждый", kind: "normal" },
      { text: "макет", kind: "normal" },
      { text: "нарисован", kind: "em" },
      { text: "вручную", kind: "em" },
      { text: "в", kind: "normal" },
      { text: "Figma", kind: "normal" },
      { text: "—", kind: "normal" },
      { text: "никаких", kind: "normal" },
      { text: "шаблонов,", kind: "normal" },
      { text: "никакого", kind: "normal" },
      { text: "ИИ-мусора.", kind: "normal", struck: true },
      { text: "Потом", kind: "normal" },
      { text: "я", kind: "normal" },
      { text: "собираю", kind: "normal" },
      { text: "его", kind: "normal" },
      { text: "сам:", kind: "em" },
      { text: "в", kind: "normal" },
      { text: "Tilda,", kind: "normal" },
      { text: "в", kind: "normal" },
      { text: "Framer", kind: "normal" },
      { text: "или", kind: "normal" },
      { text: "на", kind: "normal" },
      { text: "чистом", kind: "normal" },
      { text: "коде.", kind: "normal" },
      { text: "Один", kind: "ser" },
      { text: "человек,", kind: "ser" },
      { text: "от", kind: "normal" },
      { text: "первого", kind: "normal" },
      { text: "эскиза", kind: "normal" },
      { text: "до", kind: "normal" },
      { text: "живого", kind: "normal" },
      { text: "сайта.", kind: "normal" },
    ],
    mFigCaptionBold: "Фиг. 02",
    mFigCaptionRest: " — рука, которая рисует / каждый макет. Растр, 65 lpi.",
    mFigNote: "ни один шаблон не пострадал / при создании",
    mItem1Label: "Дизайн",
    mItem1Title: "Нарисовано",
    mItem1Em: "вручную",
    mItem1Text:
      "Авторские макеты, сделанные в Figma. Никаких шаблонов и сгенерированной воды.",
    mItem2Label: "No-code",
    mItem2TitleA: "Tilda",
    mItem2Em: "и",
    mItem2TitleB: "Framer",
    mItem2Text: "Быстрый запуск, и вам легко самим править и обновлять.",
    mItem3Label: "Код",
    mItem3Title: "Своя",
    mItem3Em: "сборка",
    mItem3Text:
      "Сайты, собранные вручную с помощью ИИ-разработки. Чисто, быстро, живо.",
    mLinkWork: "Избранные работы",
    mBottomRight: "02 — Избранные работы, 3 проекта",
    mBottomRightMobile: "3 проекта",
    mLensPill: "( читать ближе ) ×1.16",
    langLabel: "Язык",
    mFigAlt: "Фиг. 02 — рука, которая рисует каждый макет",
    // Six lines, same beats as EN, inside the 1436px column.
    mBreakBefore: [4, 9, 13, 20, 26],
  },
};

dictionary.en = ecommerceHyphenDeep(dictionary.en);
dictionary.ru = ruTypografDeep(dictionary.ru);
