"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import ClaimCardView, { StatusSteps } from "@/components/ClaimCardView";
import AccountLink from "@/components/AccountLink";
import Nav from "@/components/Nav";
import { loadClaims, mergeClaims, removeClaim, type StoredClaim } from "@/components/claimsStore";
import { authHeaders, useSession } from "@/lib/supabaseBrowser";

const STATUS_LABEL: Record<string, string> = {
  needs_info: "Needs info", eligible: "Eligible", not_eligible: "Not eligible",
  drafted: "Letter ready", filed: "Filed, awaiting reply", paid: "Paid",
};

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export default function DashboardClient() {
  const [claims, setClaims] = useState<StoredClaim[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const { session, ready, enabled } = useSession();
  useEffect(() => setClaims(loadClaims()), []);
  useEffect(() => {
    if (!session) return;
    (async () => {
      const res = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ ids: loadClaims().map((c) => c.card.claimId) }),
      });
      if (res.ok) setClaims(mergeClaims((await res.json()).claims ?? []));
    })().catch(() => {});
  }, [session]);

  const live = claims.filter((c) => c.card.status !== "not_eligible");
  const identified = live.reduce((s, c) => s + (c.card.amountUsd ?? 0), 0);
  const recovered = live.filter((c) => c.card.status === "paid").reduce((s, c) => s + (c.card.amountUsd ?? 0), 0);
  const active = live.filter((c) => !["paid"].includes(c.card.status)).length;
  const filed = live.filter((c) => ["filed", "paid"].includes(c.card.status)).length;
  const paid = live.filter((c) => c.card.status === "paid").length;

  return (
    <div className="min-h-screen bg-white">
      <Nav />
      <main className="mx-auto max-w-5xl px-5 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[40px] font-semibold tracking-[-0.035em]">My claims</h1>
            <p className="mt-2 text-black/50">Everything Recoup is chasing for you.</p>
            {ready && enabled && (
              <p className="mt-1 text-[13px] text-black/45">
                {session ? <>Synced to {session.user.email} · <AccountLink className="font-medium text-emerald" /></> : <><Link href="/signin" className="font-medium text-emerald">Sign in</Link> to keep these claims on every device.</>}
              </p>
            )}
          </div>
          <div className="flex items-center gap-4">
            {claims.length > 0 && <a href="/tracker" className="text-sm font-medium text-black/55 hover:text-ink">Open tracker</a>}
            <Link href="/chat" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald">
              <Plus size={15} /> New claim
            </Link>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            ["Identified", usd(identified)],
            ["Recovered", usd(recovered)],
            ["Active claims", String(active)],
            paid ? ["Success rate", `${Math.round((paid / filed) * 100)}%`] : ["Filed", String(filed)],
          ].map(([l, v]) => (
            <div key={l} className="rounded-3xl bg-[#f6f7f5] p-5">
              <div className="text-xs font-medium text-black/45">{l}</div>
              <div className="mt-2 text-3xl font-semibold tracking-tight text-emerald">{v}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 space-y-3">
          {claims.length === 0 && (
            <div className="rounded-3xl border border-dashed border-black/10 p-12 text-center text-black/50">
              No claims yet. <Link href="/chat" className="font-medium text-emerald">Check what you&apos;re owed →</Link>
            </div>
          )}
          {claims.map(({ card, updatedAt }) => (
            <div key={card.claimId} className="rounded-[28px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_10px_30px_-18px_rgba(0,0,0,0.18)]">
              <button onClick={() => setOpen(open === card.claimId ? null : card.claimId)} className="grid w-full grid-cols-[1fr_auto] items-center gap-4 p-5 text-left md:grid-cols-[1.4fr_1fr_auto]">
                <div>
                  <div className="font-semibold tracking-tight">{card.title}</div>
                  <div className="mt-0.5 text-xs text-black/45">{card.claimId} · {card.status === "filed" && card.escalated ? "Escalated" : card.status === "filed" && card.submittedBy === "you" ? "Claim pack sent to you" : STATUS_LABEL[card.status]} · updated {new Date(updatedAt).toLocaleDateString()}</div>
                </div>
                <div className="hidden md:block">{card.status !== "not_eligible" && <StatusSteps steps={card.steps} />}</div>
                <span className="text-xs text-black/40">{card.deadline ? `Due ${card.deadline}` : ""}</span>
              </button>
              {open === card.claimId && (
                <div className="space-y-3 px-5 pb-5">
                  <ClaimCardView card={card} />
                  <button
                    onClick={async () => {
                      removeClaim(card.claimId);
                      setClaims(loadClaims());
                      if (session) fetch(`/api/claims?id=${encodeURIComponent(card.claimId)}`, { method: "DELETE", headers: await authHeaders() }).catch(() => {});
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-black/45 hover:text-red-600"
                  >
                    <Trash2 size={13} /> Delete claim
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
