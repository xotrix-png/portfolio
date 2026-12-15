import {
  honeypotTripped,
  normalizeBrief,
  validateBrief,
  type Brief,
} from "@/lib/contactFields";

const TELEGRAM_LIMIT = 4096;

/**
 * Server-only Telegram delivery. TELEGRAM_BOT_TOKEN is read here and
 * never sent to the client.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (!payload || typeof payload !== "object") {
    return Response.json({ ok: false }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  if (honeypotTripped(body.botcheck)) return Response.json({ ok: true });

  const brief = normalizeBrief({
    name: asString(body.name),
    contact: asString(body.contact),
    project: asString(body.project),
  });
  if (validateBrief(brief)) return Response.json({ ok: false }, { status: 400 });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return Response.json({ ok: false }, { status: 500 });

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramText(brief),
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(12000),
    });
    const data = (await res.json()) as { ok?: boolean };
    if (!res.ok || data.ok !== true) {
      return Response.json({ ok: false }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }
}

function telegramText(brief: Brief): string {
  const when = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());

  const head = [
    "Новая заявка с сайта портфолио",
    "",
    `Имя: ${brief.name}`,
    `Контакт: ${brief.contact}`,
    "О проекте:",
  ].join("\n");
  const tail = `\n\nВремя: ${when} UTC`;
  const room = TELEGRAM_LIMIT - head.length - tail.length - 1;
  const project =
    brief.project.length > room
      ? `${brief.project.slice(0, Math.max(0, room - 1))}…`
      : brief.project;
  return `${head}\n${project}${tail}`;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}
