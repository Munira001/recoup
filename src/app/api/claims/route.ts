import { NextResponse } from "next/server";
import { claimsForUser, deleteClaim, linkClaims, userFromRequest } from "@/lib/db";

export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ error: "Sign in required" }, { status: 401 });

export async function GET(req: Request) {
  const uid = await userFromRequest(req);
  if (!uid) return unauthorized();
  return NextResponse.json({ claims: await claimsForUser(uid) });
}

export async function POST(req: Request) {
  const uid = await userFromRequest(req);
  if (!uid) return unauthorized();
  const body = await req.json().catch(() => ({}));
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x: unknown): x is string => typeof x === "string") : [];
  await linkClaims(uid, ids);
  return NextResponse.json({ claims: await claimsForUser(uid) });
}

export async function DELETE(req: Request) {
  const uid = await userFromRequest(req);
  if (!uid) return unauthorized();
  const id = new URL(req.url).searchParams.get("id");
  if (id) await deleteClaim(uid, id);
  return NextResponse.json({ ok: true });
}
