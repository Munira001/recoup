import { NextResponse } from "next/server";
import { joinWaitlist } from "@/lib/db";

export async function POST(req: Request) {
  const { email, feature } = (await req.json().catch(() => ({}))) as { email?: string; feature?: string };
  const clean = email?.trim().toLowerCase() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean.length > 254) {
    return NextResponse.json({ ok: false, error: "Enter a valid email" }, { status: 400 });
  }
  const ok = await joinWaitlist(clean, feature === "recoup_sends" ? feature : "recoup_sends");
  return NextResponse.json({ ok }, { status: ok ? 200 : 500 });
}
