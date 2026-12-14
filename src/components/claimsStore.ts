"use client";

import type { ClaimCard } from "@/lib/engine/types";

const KEY = "recoup.claims.v1";

export interface StoredClaim {
  card: ClaimCard;
  createdAt: string;
  updatedAt: string;
}

export function loadClaims(): StoredClaim[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveClaim(card: ClaimCard) {
  const all = loadClaims();
  const now = new Date().toISOString();
  const i = all.findIndex((c) => c.card.claimId === card.claimId);
  if (i >= 0) all[i] = { ...all[i], card, updatedAt: now };
  else all.unshift({ card, createdAt: now, updatedAt: now });
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function removeClaim(id: string) {
  localStorage.setItem(KEY, JSON.stringify(loadClaims().filter((c) => c.card.claimId !== id)));
}

export function mergeClaims(remote: StoredClaim[]) {
  const byId = new Map(loadClaims().map((c) => [c.card.claimId, c]));
  for (const r of remote) {
    const l = byId.get(r.card.claimId);
    if (!l || r.updatedAt > l.updatedAt) byId.set(r.card.claimId, r);
  }
  const all = [...byId.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  localStorage.setItem(KEY, JSON.stringify(all));
  return all;
}
