// Transactional email sender for friend sign-in codes (#526).
// Supports Resend HTTP API (RESEND_API_KEY + MAIL_FROM), generic SMTP (SMTP_URL + MAIL_FROM),
// E2E capture file (URSA_MAIL_CAPTURE_FILE), and dev console fallback.
import { appendFileSync } from "node:fs";
import nodemailer from "nodemailer";

export type CodeEmail = {
  to: string;
  code: string;
  kind: "invite" | "login";
};

function mailFrom(): string {
  return (process.env.MAIL_FROM ?? "").trim();
}

function resendKey(): string {
  return (process.env.RESEND_API_KEY ?? "").trim();
}

function smtpUrl(): string {
  return (process.env.SMTP_URL ?? "").trim();
}

function captureFile(): string {
  return (process.env.URSA_MAIL_CAPTURE_FILE ?? "").trim();
}

/** True when outbound email is configured (or test capture / local dev mode is active). */
export function isMailConfigured(): boolean {
  if (captureFile()) return true;
  if (resendKey() && mailFrom()) return true;
  if (smtpUrl() && mailFrom()) return true;
  return false;
}

/** True when codes can be delivered (configured provider, E2E capture, or non-production dev). */
export function canSendCodes(): boolean {
  return isMailConfigured() || process.env.NODE_ENV !== "production";
}

function compose({ code, kind }: CodeEmail): { subject: string; text: string } {
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  if (kind === "invite") {
    return {
      subject: `${spaced} — Your Ursa invite code`,
      text: `Your code to join Ursa is: ${spaced}\n\nIt expires in 15 minutes. If you did not request this, you can ignore this email.`,
    };
  }
  return {
    subject: `${spaced} — Your Ursa sign-in code`,
    text: `Your sign-in code for Ursa is: ${spaced}\n\nIt expires in 15 minutes. If you did not request this, you can ignore this email.`,
  };
}

let cachedTransport: ReturnType<typeof nodemailer.createTransport> | null = null;
let cachedSmtpUrl = "";

function smtpTransport(url: string) {
  if (cachedTransport && cachedSmtpUrl === url) return cachedTransport;
  cachedSmtpUrl = url;
  cachedTransport = nodemailer.createTransport(url);
  return cachedTransport;
}

export async function sendCodeEmail(msg: CodeEmail): Promise<void> {
  const { subject, text } = compose(msg);
  const capture = captureFile();
  if (capture) {
    appendFileSync(
      capture,
      `${JSON.stringify({ to: msg.to, code: msg.code, kind: msg.kind, subject, text })}\n`,
      "utf8",
    );
    return;
  }

  const key = resendKey();
  const from = mailFrom();
  if (key && from) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [msg.to], subject, text }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("mail (resend):", res.status, detail.slice(0, 200));
      throw new Error("mail_failed");
    }
    return;
  }

  const smtp = smtpUrl();
  if (smtp && from) {
    await smtpTransport(smtp).sendMail({ from, to: msg.to, subject, text });
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[ursa-mail] ${msg.kind} code for ${msg.to}: ${msg.code}`);
    return;
  }

  throw new Error("mail_not_configured");
}
