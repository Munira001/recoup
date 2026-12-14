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
