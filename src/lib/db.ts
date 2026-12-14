import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ClaimCard } from "./engine/types";

let admin: SupabaseClient | null | undefined;

function db(): SupabaseClient | null {
  if (admin !== undefined) return admin;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  admin = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return admin;
}

export const dbConfigured = () => Boolean(db());

export async function userFromRequest(req: Request): Promise<string | null> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const client = db();
  if (!token || !client) return null;
  const { data } = await client.auth.getUser(token);
  return data.user?.id ?? null;
}

export async function recordClaim(card: ClaimCard, userId: string | null, source: string) {
  const client = db();
  if (!client) return;
  const row: Record<string, unknown> = {
    id: card.claimId,
    type: card.type,
    status: card.status,
    amount_usd: card.amountUsd,
    recovered_usd: card.status === "paid" ? card.amountUsd : null,
    card,
    source,
    updated_at: new Date().toISOString(),
  };
  if (userId) row.user_id = userId;
  const { error } = await client.from("claims").upsert(row, { onConflict: "id" });
  if (error) console.error("recordClaim", error.message);
}

export interface Stats {
  claims_checked: number;
  claims_eligible: number;
  usd_found: number;
  claims_filed: number;
  claims_paid: number;
  usd_recovered: number;
  users: number;
}

let cache: { at: number; stats: Stats | null } | null = null;

export async function getStats(): Promise<Stats | null> {
  if (cache && Date.now() - cache.at < 30_000) return cache.stats;
  const client = db();
  if (!client) return null;
  const { data, error } = await client.from("recoup_stats").select("*").single();
  const stats = error || !data ? null : (Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Number(v)])) as unknown as Stats);
  cache = { at: Date.now(), stats };
  return stats;
}

export async function claimsForUser(userId: string) {
  const client = db();
  if (!client) return [];
  const { data } = await client
    .from("claims")
    .select("card, created_at, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(200);
  return (data ?? []).map((r) => ({ card: r.card as ClaimCard, createdAt: r.created_at as string, updatedAt: r.updated_at as string }));
}

export async function linkClaims(userId: string, ids: string[]) {
  const client = db();
  if (!client || ids.length === 0) return;
  await client.from("claims").update({ user_id: userId }).in("id", ids.slice(0, 200)).is("user_id", null);
}

export async function deleteClaim(userId: string, id: string) {
  const client = db();
  if (!client) return;
  await client.from("claims").delete().eq("id", id).eq("user_id", userId);
}
