/** Shared brief shape and checks. Safe to import from the browser and the route. */

export const HONEYPOT_FIELD = "botcheck";

export const BRIEF_LIMITS = {
  name: 100,
  contact: 200,
  project: 4000,
} as const;

export type Brief = {
  name: string;
  contact: string;
  project: string;
};

export type BriefField = "name" | "contact" | "project";
export type BriefIssue = "required" | "contact";

const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

/** Telegram usernames are 5–32 chars, start with a letter. */
const TELEGRAM_USER_RE = /^[a-z][a-z0-9_]{4,31}$/i;

export function honeypotTripped(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export function normalizeBrief(raw: Brief): Brief {
  return {
    name: oneLine(raw.name),
    contact: oneLine(raw.contact),
    project: raw.project
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/\r\n/g, "\n")
      .trim(),
  };
}

export function isEmail(value: string): boolean {
  return value.length <= BRIEF_LIMITS.contact && EMAIL_RE.test(value);
}

export function isTelegram(value: string): boolean {
  if (value.startsWith("@")) return TELEGRAM_USER_RE.test(value.slice(1));

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return false;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host !== "t.me" && host !== "telegram.me") return false;
  const parts = url.pathname.split("/").filter(Boolean);
  return parts.length === 1 && TELEGRAM_USER_RE.test(parts[0]);
}

export function isReachable(value: string): boolean {
  return isEmail(value) || isTelegram(value);
}

export function validateBrief(
  raw: Brief
): { field: BriefField; issue: BriefIssue } | null {
  const brief = normalizeBrief(raw);
  if (!brief.name || brief.name.length > BRIEF_LIMITS.name) {
    return { field: "name", issue: "required" };
  }
  if (!brief.contact || brief.contact.length > BRIEF_LIMITS.contact) {
    return { field: "contact", issue: "required" };
  }
  if (!isReachable(brief.contact)) return { field: "contact", issue: "contact" };
  if (!brief.project || brief.project.length > BRIEF_LIMITS.project) {
    return { field: "project", issue: "required" };
  }
  return null;
}

function oneLine(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/ {2,}/g, " ")
    .trim();
}
