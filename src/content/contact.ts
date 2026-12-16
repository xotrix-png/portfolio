import { localize } from "@/lib/ruTypograf";
import { EMAIL } from "./links";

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
  sending: string;
  success: string;
  error: string;
  errorFields: string;
  errorContact: string;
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
};

export const contact: { en: ContactCopy; ru: ContactCopy } = localize({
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
    sending: "Sending…",
    success: "Thanks — I’ll reply soon.",
    error: `Couldn’t send. Please write to ${EMAIL}.`,
    errorFields: "Please add your name, a way to reach you, and a note about the project.",
    errorContact: "Use an email, or Telegram as @name or t.me/name.",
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
  },
  ru: {
    headerLeft: "06 — Контакты",
    headerCenter: "Nikita — Портфолио, т. 01",
    headerRight: "с. 07",
    title: [{ text: "Напишите " }, { text: "мне", em: true }],
    status: "Открыт к проектам — 1 кв. 2027",
    lead: "По вопросам брендинга, лендингов, многостраничных сайтов и e-commerce — пишите. Я сам проектирую и собираю.",
    emailLabel: "nucleusdesigncom@gmail.com",
    telegramLabel: "t.me/NucleusDesign",
    fieldName: "Имя",
    fieldContact: "Контакт (почта или Telegram)",
    fieldAbout: "О проекте",
    submit: "Отправить бриф",
    sending: "Отправка…",
    success: "Спасибо — скоро отвечу.",
    error: `Не удалось отправить. Напишите на ${EMAIL}.`,
    errorFields: "Укажите имя, контакт и пару слов о проекте.",
    errorContact: "Нужна почта или Telegram: @name или t.me/name.",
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
  },
});
