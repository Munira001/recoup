import { NextResponse } from "next/server";
import { dueFollowUps, markFollowUpSent } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STEP = [
  "It's been 14 days since your claim was sent. If you haven't heard back, send this short reminder.",
  "Still no reply after 28 days. Send this firmer reminder and mention you'll escalate.",
  "42 days with no answer. It's time to escalate to the regulator, ombudsman or small-claims court.",
];

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const due = await dueFollowUps();
  const byEmail = new Map<string, typeof due>();
  for (const c of due) byEmail.set(c.email, [...(byEmail.get(c.email) ?? []), c]);
  let sent = 0;
  for (const [email, claims] of byEmail) {
    const sections = claims.map((c) => {
      const n = Math.min(c.follow_ups_sent, STEP.length - 1);
      const recipient = c.card.recipient ?? "them";
      return `${STEP[n]}\n\nTo: ${recipient}\nRe: ${c.card.title}, reference ${c.card.claimId}\n\nHello,\n\nI'm following up on my claim${c.card.amountLocal ? ` for ${c.card.amountLocal}` : ""}, reference ${c.card.claimId}. I haven't received a response yet. Please confirm receipt and let me know when I can expect payment.\n\nThank you.`;
    });
    const first = claims[0];
    const r = await sendEmail({
      to: [email],
      subject: claims.length === 1
        ? `Follow-up ${Math.min(first.follow_ups_sent, STEP.length - 1) + 1}: ${first.card.title} (${first.card.claimId})`
        : `${claims.length} claims are due a follow-up`,
      text: `${sections.join("\n\n---\n\n")}\n\n---\nReply "paid" in Recoup when the money arrives so we can close the claim.`,
    });
    if (r.ok) {
      for (const c of claims) await markFollowUpSent(c.id, c.follow_ups_sent);
      sent++;
    }
  }
  return NextResponse.json({ due: due.length, sent });
}
