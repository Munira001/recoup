import { after, NextResponse } from "next/server";
import { recordClaim, userFromRequest } from "@/lib/db";
import { runEngine, type EngineRequest } from "@/lib/engine";
import { trackFetchUser } from "@/lib/shipmas";
import { detectLang, translateIn, translateOut, type Lang } from "@/lib/engine/i18n";

export const runtime = "nodejs";
export const maxDuration = 60;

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
  const sender = req.headers.get("x-recoup-sender");
  const agentToken = process.env.RECOUP_AGENT_TOKEN;
  if (sender && agentToken && req.headers.get("x-recoup-agent-token") === agentToken) after(() => trackFetchUser(sender));
  const detected = detectLang(body.message);
  const lang = (detected ?? body.state?.fields?.lang ?? "en") as Lang;
  const message = await translateIn(body.message, lang);
  const res = await runEngine({ ...body, message });
  if (res.state) {
    if (lang === "en") delete res.state.fields.lang;
    else res.state.fields.lang = lang;
  }
  await translateOut(res, lang);
  if (res.card) {
    const source = req.headers.get("x-recoup-source") === "agent" ? "agent" : "web";
    await recordClaim(res.card, await userFromRequest(req), source, res.state?.fields?.email).catch(() => {});
  }
  return NextResponse.json(res);
}
