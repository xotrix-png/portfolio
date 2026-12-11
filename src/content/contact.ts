export type TextRun = { text: string; em?: boolean };

export type ContactCopy = {
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  title: TextRun[];
  status: string;
  lead: string;
  emailLabel: string;
  telegramLabel: string;
  fieldName: string;
  fieldContact: string;
  fieldAbout: string;
  submit: string;
  success: string;
  error: string;
  copyright: string;
  behance: string;
  colophon: string;
  backToTop: string;
  cursorCopy: string;
  cursorCopied: string;
  copyAria: string;
  langEn: string;
  langRu: string;
  langSep: string;
  langLabel: string;
  briefFrom: string;
};

export const contact: { en: ContactCopy; ru: ContactCopy } = {
  en: {
    headerLeft: "06 — Contact",
    headerCenter: "Nikita — Portfolio, Vol. 01",
    headerRight: "p. 07",
    title: [{ text: "Let’s " }, { text: "talk", em: true }],
    status: "Open for projects — Q1 2027",
    lead: "For branding, landing pages, multipage sites and e-commerce — write me. I design and build it myself.",
    emailLabel: "nucleusdesigncom@gmail.com",
    telegramLabel: "t.me/NucleusDesign",
    fieldName: "Name",
    fieldContact: "Contact (email or Telegram)",
    fieldAbout: "About the project",
    submit: "Send brief",
    success:
      "Thanks — your mail app should open. If it doesn’t, write to nucleusdesigncom@gmail.com.",
    error: "Please leave a way to reach you.",
    copyright: "© 2026 Nikita — Nucleus Design",
    behance: "Behance",
    colophon: "Designed by hand in Figma. Built in code.",
    backToTop: "Back to top ↑",
    cursorCopy: "click to copy email",
    cursorCopied: "copied ✓",
    copyAria: "Copy email address",
    langEn: "EN",
    langRu: "RU",
    langSep: "/",
    langLabel: "Language",
    briefFrom: "Brief from",
  },
  ru: {
    headerLeft: "06 — Контакты",
    headerCenter: "Nikita — Портфолио, т. 01",
    headerRight: "с. 07",
    title: [{ text: "Напиши " }, { text: "мне", em: true }],
    status: "Открыт к проектам — 1 кв. 2027",
    lead: "По вопросам брендинга, лендингов, многостраничных сайтов и e-commerce — пишите. Я сам проектирую и собираю.",
    emailLabel: "nucleusdesigncom@gmail.com",
    telegramLabel: "t.me/NucleusDesign",
    fieldName: "Имя",
    fieldContact: "Контакт (почта или Telegram)",
    fieldAbout: "О проекте",
    submit: "Отправить бриф",
    success:
      "Спасибо — должно открыться почтовое приложение. Если нет, напишите на nucleusdesigncom@gmail.com.",
    error: "Оставьте, пожалуйста, способ связаться.",
    copyright: "© 2026 Nikita — Nucleus Design",
    behance: "Behance",
    colophon: "Нарисовано вручную в Figma. Собрано кодом.",
    backToTop: "Наверх ↑",
    cursorCopy: "скопировать почту",
    cursorCopied: "скопировано ✓",
    copyAria: "Скопировать адрес почты",
    langEn: "EN",
    langRu: "RU",
    langSep: "/",
    langLabel: "Язык",
    briefFrom: "Brief from",
  },
};
