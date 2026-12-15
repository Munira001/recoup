"use client";

import { useEffect, useState } from "react";
import type { Stats } from "@/lib/db";

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export default function StatsStrip() {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    fetch("/api/stats").then((r) => r.json()).then((d) => setS(d.stats)).catch(() => {});
  }, []);
  if (!s || s.claims_checked === 0) return null;
  const items: [string, string][] = [
    [s.claims_checked.toLocaleString("en-US"), "claims checked"],
    [usd(s.usd_found), "found for users"],
    [usd(s.usd_recovered), "recovered so far"],
  ].filter(([, l]) => l !== "recovered so far" || s.usd_recovered > 0) as [string, string][];
  return (
    <div className={`mb-12 grid ${items.length === 3 ? "grid-cols-3" : "grid-cols-2"} overflow-hidden rounded-2xl border border-black/[0.07]`}>
      {items.map(([v, l], i) => (
        <div key={l} className={`px-3 py-5 text-center ${i ? "border-l border-black/[0.07]" : ""}`}>
          <div className="text-[22px] font-semibold tracking-[-0.02em] text-emerald">{v}</div>
          <div className="mt-1 text-[12px] text-black/45">{l}</div>
        </div>
      ))}
      <div className="col-span-full border-t border-black/[0.07] py-2 text-center text-[11px] text-black/40">Live from Recoup&apos;s database</div>
    </div>
  );
}
