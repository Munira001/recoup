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
  let sent = 0;
  for (const c of due) {
    const n = Math.min(c.follow_ups_sent, STEP.length - 1);
    const recipient = c.card.recipient ?? "them";
    const r = await sendEmail({
      to: [c.email],
      subject: `Follow-up ${n + 1}: ${c.card.title} (${c.card.claimId})`,
      text: `${STEP[n]}\n\nTo: ${recipient}\nRe: ${c.card.title}, reference ${c.card.claimId}\n\nHello,\n\nI'm following up on my claim${c.card.amountLocal ? ` for ${c.card.amountLocal}` : ""}, reference ${c.card.claimId}. I haven't received a response yet. Please confirm receipt and let me know when I can expect payment.\n\nThank you.\n\n---\nReply "paid" in Recoup when the money arrives so we can close the claim.`,
    });
    if (r.ok) {
      await markFollowUpSent(c.id, c.follow_ups_sent);
      sent++;
    }
  }
  return NextResponse.json({ due: due.length, sent });
}
