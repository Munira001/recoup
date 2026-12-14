import { NextResponse } from "next/server";
import { recordClaim, userFromRequest } from "@/lib/db";
import { runEngine, type EngineRequest } from "@/lib/engine";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  let body: EngineRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (typeof body?.message !== "string" || !body.message.trim()) {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }
  if (body.message.length > 4000) {
    return NextResponse.json({ error: "message too long" }, { status: 413 });
  }
  const res = await runEngine(body);
  if (res.card) {
    const source = req.headers.get("x-recoup-source") === "agent" ? "agent" : "web";
    await recordClaim(res.card, await userFromRequest(req), source, res.state?.fields?.email).catch(() => {});
  }
  return NextResponse.json(res);
}
