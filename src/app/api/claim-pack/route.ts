import { NextResponse } from "next/server";
import type { ClaimCard } from "@/lib/engine/types";
import { buildClaimPackPdf, luxorEnabled } from "@/lib/luxor";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  if (!luxorEnabled()) return NextResponse.json({ error: "Sandbox not configured" }, { status: 503 });
  const body = await req.json().catch(() => null);
  const card = body?.card as ClaimCard | undefined;
  if (!card || !/^[A-Z]{2}-[A-Z0-9]{4,12}$/i.test(card.claimId ?? "") || !card.title) {
    return NextResponse.json({ error: "Start a claim first." }, { status: 400 });
  }
  try {
    const run = await buildClaimPackPdf(card);
    return new NextResponse(Buffer.from(run.pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Recoup-claim-${card.claimId}.pdf"`,
        "X-Luxor-Session": run.sessionId,
        "X-Luxor-Seconds": String(run.seconds),
      },
    });
  } catch (e) {
    console.warn(`Luxor claim pack failed: ${(e as Error).message}`);
    return NextResponse.json({ error: "Couldn't build the PDF right now." }, { status: 502 });
  }
}
