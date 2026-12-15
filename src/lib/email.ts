export interface OutgoingEmail {
  to: string[];
  cc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  attachments?: { filename: string; path: string }[];
}

export type SendResult = { ok: true; id: string } | { ok: false; error: string };

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);
export const canEmailThirdParties = () => Boolean(process.env.RESEND_FROM);

export async function sendEmail(mail: OutgoingEmail): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: "Email sending is not configured" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "Recoup <onboarding@resend.dev>",
        to: mail.to,
        cc: mail.cc,
        reply_to: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
        attachments: mail.attachments?.length ? mail.attachments : undefined,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: body?.message || `Email failed (${res.status})` };
    return { ok: true, id: body.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Email failed" };
  }
}
