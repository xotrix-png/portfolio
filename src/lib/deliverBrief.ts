import { isEmail, type Brief } from "@/lib/contactFields";

const WEB3_URL = "https://api.web3forms.com/submit";
const SUBJECT = "Новая заявка с сайта портфолио";

/**
 * Posts the brief to Web3Forms (browser) and /api/contact (Telegram) together.
 * One successful channel is enough.
 */
export async function deliverBrief(brief: Brief): Promise<boolean> {
  const [web3, telegram] = await Promise.all([
    sendWeb3(brief),
    sendTelegram(brief),
  ]);
  return web3 || telegram;
}

async function sendWeb3(brief: Brief): Promise<boolean> {
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
  if (!accessKey) return false;

  const payload: Record<string, string> = {
    access_key: accessKey,
    subject: SUBJECT,
    from_name: brief.name,
    name: brief.name,
    contact: brief.contact,
    project: brief.project,
  };
  if (isEmail(brief.contact)) payload.email = brief.contact;

  try {
    const res = await fetch(WEB3_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12000),
    });
    const data = (await res.json()) as { success?: boolean };
    return res.ok && data.success === true;
  } catch {
    return false;
  }
}

async function sendTelegram(brief: Brief): Promise<boolean> {
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: brief.name,
        contact: brief.contact,
        project: brief.project,
      }),
      signal: AbortSignal.timeout(12000),
    });
    const data = (await res.json()) as { ok?: boolean };
    return res.ok && data.ok === true;
  } catch {
    return false;
  }
}
