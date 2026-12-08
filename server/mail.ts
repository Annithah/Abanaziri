import nodemailer, { type Transporter } from "nodemailer";
import { env } from "./env";

/**
 * Email over SMTP: Mailpit in development (http://localhost:8025), Resend SMTP in production.
 * With SMTP_HOST=capture (unit tests) nothing is sent: messages are kept in `outbox`.
 */
export interface Mail {
  to: string | string[];
  subject: string;
  /** Plain-text body. Paragraphs separated by a blank line. */
  text: string;
  replyTo?: string;
  /** A call-to-action button under the text. */
  action?: { label: string; url: string };
  attachments?: { filename: string; content: string | Buffer; contentType?: string }[];
  /** Extra headers, e.g. List-Unsubscribe for the newsletter. */
  headers?: Record<string, string>;
}

export const outbox: (Mail & { html: string })[] = [];

let transport: Transporter | undefined;

function getTransport(): Transporter {
  if (transport) return transport;
  const e = env();
  transport = nodemailer.createTransport({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    secure: e.SMTP_SECURE,
    ...(e.SMTP_USER ? { auth: { user: e.SMTP_USER, pass: e.SMTP_PASS ?? "" } } : {}),
  });
  return transport;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The branded HTML version: ivory page, deep-teal header with the gold logo, one gold button. */
export function renderHtml(mail: Pick<Mail, "subject" | "text" | "action">): string {
  const app = env().APP_URL;
  const paragraphs = mail.text
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font:16px/26px Arial,sans-serif;color:#121414">${escape(p).replace(/\n/g, "<br>")}</p>`,
    )
    .join("");
  const button = mail.action
    ? `<p style="margin:24px 0"><a href="${escape(mail.action.url)}" style="display:inline-block;background:#C9A13B;color:#0E2F34;font:600 16px Arial,sans-serif;padding:14px 26px;border-radius:999px;text-decoration:none">${escape(mail.action.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#F6F4EE">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F4EE"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:28px;overflow:hidden">
<tr><td style="background:#0E2F34;padding:24px 32px"><img src="${app}/brand/logos/abanaziri-logo-gold.svg" alt="Abanaziri Ministry" height="48" style="height:48px"></td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 20px;font:500 26px/32px Georgia,serif;color:#0E2F34">${escape(mail.subject)}</h1>
${paragraphs}${button}
</td></tr>
<tr><td style="padding:20px 32px;background:#EEF6F7;font:13px/20px Arial,sans-serif;color:#1F5C65">Abanaziri Ministry · Yarrabilba · Brisbane · Queensland<br><a href="${app}" style="color:#1F5C65">${app.replace(/^https?:\/\//, "")}</a></td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendMail(mail: Mail): Promise<void> {
  const html = renderHtml(mail);
  const text = mail.action ? `${mail.text}\n\n${mail.action.label}: ${mail.action.url}` : mail.text;
  if (env().SMTP_HOST === "capture") {
    outbox.push({ ...mail, html });
    return;
  }
  await getTransport().sendMail({
    from: env().SMTP_FROM,
    to: mail.to,
    subject: mail.subject,
    text,
    html,
    ...(mail.replyTo ? { replyTo: mail.replyTo } : {}),
    ...(mail.attachments ? { attachments: mail.attachments } : {}),
    ...(mail.headers ? { headers: mail.headers } : {}),
  });
}

/** Sends without failing the caller: a broken mail server must not lose a saved form. */
export async function sendMailSafely(mail: Mail): Promise<boolean> {
  try {
    await sendMail(mail);
    return true;
  } catch (error) {
    console.error("[mail] could not send", mail.subject, error);
    return false;
  }
}
