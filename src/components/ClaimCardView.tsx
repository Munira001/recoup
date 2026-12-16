"use client";

import Link from "next/link";
import { Check, Copy, Download, ExternalLink, Send, Share2 } from "lucide-react";
import { useState } from "react";
import type { ClaimAction, ClaimCard } from "@/lib/engine/types";
import BrandLogo, { logoFor } from "./BrandLogo";

const TYPE_META = {
  flight: { label: "Flight compensation", found: "What I checked" },
  invoice: { label: "Unpaid invoice", found: "What you're owed" },
  subscription: { label: "Subscription refund", found: "Refund details" },
  order: { label: "Order refund", found: "Refund details" },
  food: { label: "Food order refund", found: "Refund details" },
  freelance: { label: "Freelance payment", found: "Payment details" },
  accommodation: { label: "Accommodation refund", found: "Refund details" },
} as const;

function downloadPack(card: ClaimCard) {
  const lines = [
    `RECOUP CLAIM PACK · ${card.claimId}`,
    card.title,
    card.legalBasis ? `Legal basis: ${card.legalBasis}` : "",
    card.deadline ? `Deadline: ${card.deadline}` : "",
    "",
    "DETAILS",
    ...card.evidence.map((e) => `- ${e.label}: ${e.value}`),
    "",
    `HOW TO SEND IT TO ${(card.recipient ?? "the company").toUpperCase()}`,
    ...(card.links ?? []).filter((l) => !l.href.startsWith("mailto:")).map((l) => `- ${l.label}: ${l.href}`),
    "- Or email the letter below from your own email address, and keep the sent email as proof.",
    "- If there's no reply in 14 days, come back to Recoup and tap \"They refused or didn't reply\" for the next step.",
    "",
    "LETTER",
    card.letter ?? "",
    "",
    "Recoup isn't a law firm. Check the letter before sending.",
  ];
  saveBlob(new Blob([lines.filter((l, i) => l || lines[i - 1]).join("\n")], { type: "text/plain" }), `Recoup-claim-${card.claimId}.txt`);
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type PackReceipt = { session: string; seconds: string } | null;

async function downloadPdfPack(card: ClaimCard): Promise<PackReceipt> {
  try {
    const res = await fetch("/api/claim-pack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ card }),
    });
    if (!res.ok || res.headers.get("Content-Type") !== "application/pdf") throw new Error();
    saveBlob(await res.blob(), `Recoup-claim-${card.claimId}.pdf`);
    return { session: res.headers.get("X-Luxor-Session") ?? "", seconds: res.headers.get("X-Luxor-Seconds") ?? "" };
  } catch {
    downloadPack(card);
    return null;
  }
}

export function StatusSteps({ steps }: { steps: ClaimCard["steps"] }) {
  const current = steps.findIndex((x) => !x.done);
  return (
    <ol className="flex items-start">
      {steps.map((s, i) => {
        const reached = s.done || i === current;
        return (
          <li key={s.label} className="relative flex flex-1 flex-col items-center gap-2">
            {i > 0 && <span className={`absolute top-[3.5px] right-1/2 h-px w-full ${reached ? "bg-emerald/50" : "bg-black/10"}`} />}
            <span className={`relative h-2 w-2 rounded-full ${s.done ? "bg-emerald" : i === current ? "bg-white ring-[1.5px] ring-ink" : "bg-black/15"}`} />
            <span className={`text-[11px] whitespace-nowrap ${reached ? "text-black/75" : "text-black/35"}`}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function ClaimCardView({
  card,
  onAction,
  compact = false,
}: {
  card: ClaimCard;
  onAction?: (a: ClaimAction) => void;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [soonNote, setSoonNote] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyState, setNotifyState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [packState, setPackState] = useState<"idle" | "building">("idle");
  const [packReceipt, setPackReceipt] = useState<PackReceipt>(null);
  async function joinWaitlist(e: React.FormEvent) {
    e.preventDefault();
    setNotifyState("saving");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: notifyEmail, feature: "recoup_sends" }),
    }).catch(() => null);
    setNotifyState(res?.ok ? "done" : "error");
  }
  const canShare = !compact && (card.amountUsd ?? 0) > 0 && card.status !== "not_eligible";
  async function share() {
    const q = new URLSearchParams({ a: String(Math.round(card.amountUsd ?? 0)), k: card.type, s: card.status === "paid" ? "paid" : "found" });
    const url = `${window.location.origin}/win?${q}`;
    const text = card.status === "paid" ? "Recoup got me my money back. Check what you're owed:" : "Recoup found money I'm owed. Check yours:";
    try {
      if (navigator.share) await navigator.share({ title: "Recoup", text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {}
  }
  const [showLetter, setShowLetter] = useState(true);
  const meta = TYPE_META[card.type === "subscription" && card.subtype ? card.subtype : card.type];
  const negative = card.status === "not_eligible";
  const meta_line = [card.legalBasis && card.type !== "subscription" ? card.legalBasis.split(":")[0] : null, card.deadline ? `${card.type === "invoice" ? "Escalation by" : "Claim by"} ${card.deadline}` : null].filter(Boolean);

  return (
    <div className="animate-rise overflow-hidden rounded-[22px] border border-black/[0.08] bg-white">
      <div className="px-5 pt-5">
        <div className="flex items-center justify-between text-[11.5px] text-black/45">
          <span className="font-medium">{meta.label}</span>
          <span className="font-mono text-[10.5px] tracking-tight text-black/35">{card.claimId}</span>
        </div>
        <h3 className={`mt-4 font-semibold tracking-[-0.035em] ${compact ? "text-[24px]" : "text-[30px]"} leading-[1.08] ${negative ? "text-black/80" : "text-ink"}`}>
          {card.title}
        </h3>
        <p className="mt-1.5 text-[13px] text-black/50">{card.subtitle}</p>
        {meta_line.length > 0 && (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[12px] text-black/45">
            {meta_line.map((m, i) => (
              <span key={m} className="inline-flex items-center gap-2">{i > 0 && <span className="h-[3px] w-[3px] rounded-full bg-black/25" />}{m}</span>
            ))}
          </p>
        )}
      </div>

      {!compact && card.evidence.length > 0 && (
        <div className="mx-5 mt-5 border-t border-black/[0.07] pt-4">
          <h4 className="text-[11.5px] font-medium text-black/45">{meta.found}</h4>
          <dl className="mt-1">
            {card.evidence.map((e) => {
              const brand = /^(flight|merchant|store|platform|restaurant \/ app|hotel \/ booking site)$/i.test(e.label) ? (logoFor(e.value, card.recipient) ? e.value.split(" · ").at(-1)! : e.label !== "Flight" ? e.value : null) : null;
              return (
                <div key={e.label + e.value} className="flex items-baseline justify-between gap-6 border-b border-black/[0.05] py-2.5 last:border-0">
                  <dt className="shrink-0 text-[13px] text-black/45">{e.label}</dt>
                  <dd className="flex min-w-0 items-center justify-end gap-2 text-right text-[13px] font-medium text-ink">
                    {brand && <BrandLogo name={logoFor(brand) ? brand : card.recipient ?? brand} className="keep-light h-3.5 w-3.5 shrink-0 self-center" />}
                    <span className="min-w-0 [overflow-wrap:anywhere]">{e.value}</span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      )}

      {card.type === "subscription" && card.legalBasis && !compact && (
        <p className="mx-5 mt-3 border-l-2 border-black/[0.08] pl-3 text-[12.5px] leading-relaxed text-black/60">{card.legalBasis}</p>
      )}

      {!negative && (
        <div className="mx-5 mt-5 border-t border-black/[0.07] pt-4">
          <h4 className="mb-3.5 text-[11.5px] font-medium text-black/45">Progress</h4>
          <StatusSteps steps={card.steps} />
        </div>
      )}

      {!compact && card.letter && (
        <div className="mx-5 mt-5 overflow-hidden rounded-2xl border border-black/[0.08]">
          <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => setShowLetter((v) => !v)} className="text-left">
              <span className="block text-[13px] font-semibold tracking-[-0.01em]">Letter to {card.recipient?.replace(/^Your /, "your ")}</span>
              <span className="block text-[11.5px] text-black/45">{showLetter ? "Hide" : "Read"}</span>
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(card.letter ?? "");
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-black/60 hover:text-ink"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {showLetter && (
            <pre className="max-h-72 overflow-auto border-t border-black/[0.06] bg-black/[0.015] px-4 py-3.5 font-sans text-[12.5px] leading-relaxed whitespace-pre-wrap text-black/70">{card.letter}</pre>
          )}
        </div>
      )}

      <div className="px-5 pt-4 pb-5">
        {!compact && card.letter && (card.links?.length ?? 0) > 0 && card.status !== "paid" && (
          <div className="mb-3 flex flex-wrap gap-2">
            {card.links!.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                onClick={() => {
                  navigator.clipboard?.writeText(card.letter ?? "").catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2500);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] px-4 py-2 text-[13px] font-medium text-ink transition hover:border-black/30"
              >
                <ExternalLink size={13} /> {l.label}
              </a>
            ))}
            <button
              onClick={async () => {
                if (packState === "building") return;
                setPackState("building");
                setPackReceipt(await downloadPdfPack(card));
                setPackState("idle");
              }}
              disabled={packState === "building"}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] px-4 py-2 text-[13px] font-medium text-ink transition hover:border-black/30 disabled:opacity-60"
            >
              <Download size={13} /> {packState === "building" ? "Building PDF…" : "Download claim pack"}
            </button>
            {packReceipt && (
              <p className="w-full text-[11.5px] text-black/45">
                PDF built in a Luxor sandbox <span className="font-mono text-black/55">{packReceipt.session.slice(0, 12)}</span>
                {packReceipt.seconds && <> in {packReceipt.seconds}s</>}
              </p>
            )}
            {card.status === "drafted" && (
              <div className={`w-full overflow-hidden rounded-2xl border transition ${soonNote ? "border-black/[0.14]" : "border-black/[0.08] hover:border-black/[0.14]"}`}>
                <button type="button" onClick={() => setSoonNote((v) => !v)} aria-expanded={soonNote} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-white">
                    <Send size={13} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-[13px] font-semibold tracking-[-0.01em] text-ink">Recoup sends it for you</span>
                    <span className="block text-[11.5px] text-black/45">Delivery proof and reply tracking</span>
                  </span>
                  <span className="shrink-0 rounded-full border border-black/[0.1] px-2.5 py-0.5 text-[11px] font-medium text-black/50">Coming soon</span>
                </button>
                {soonNote && (
                  <div className="border-t border-black/[0.06] px-3.5 pt-3 pb-3.5">
                    {notifyState === "done" ? (
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald text-white">
                          <Check size={13} strokeWidth={2.5} />
                        </span>
                        <span className="text-[12.5px] leading-snug text-ink">
                          Saved. <span className="text-black/50">We&apos;ll email you once, the day it launches.</span>
                        </span>
                      </div>
                    ) : (
                      <>
                        <p className="mb-2.5 text-[12px] leading-snug text-black/55">
                          One email, the day it launches. No newsletter spam. Until then, use <span className="font-medium text-ink">Send from my email</span>.
                        </p>
                        <form onSubmit={joinWaitlist} className="flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white p-1 pl-4 transition focus-within:border-black/30 dark:bg-white/[0.04]">
                          <input
                            type="email"
                            required
                            value={notifyEmail}
                            onChange={(e) => setNotifyEmail(e.target.value)}
                            placeholder="you@email.com"
                            aria-label="Your email"
                            className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-black/35"
                          />
                          <button
                            type="submit"
                            disabled={notifyState === "saving"}
                            className="shrink-0 rounded-full bg-ink px-4 py-1.5 text-[12.5px] font-medium text-white transition hover:opacity-85 disabled:opacity-60"
                          >
                            {notifyState === "saving" ? "Saving…" : "Notify me"}
                          </button>
                        </form>
                        {notifyState === "error" && <p className="mt-1.5 pl-1 text-[11.5px] text-red-600">Couldn&apos;t save that. Please try again.</p>}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
            {copied && <span className="self-center text-[12px] text-black/45">Letter copied, paste it in</span>}
          </div>
        )}
        {onAction && card.actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {card.actions.map((a) => (
              <button
                key={a.label}
                onClick={() => onAction(a)}
                className={`rounded-full px-4 py-2 text-[13px] font-medium transition ${
                  a.primary ? "bg-ink text-white hover:opacity-85" : "border border-black/[0.12] text-ink hover:border-black/30"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
        {canShare && (
          <button onClick={share} className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-black/55 hover:text-ink">
            <Share2 size={13} /> {shared ? "Link copied" : card.status === "paid" ? "Share your win" : "Share what Recoup found"}
          </button>
        )}
        {onAction && card.status === "drafted" && (
          <p className="mt-3 text-[11.5px] leading-snug text-black/45">
            Continuing authorizes Recoup to prepare and send this claim for you.{" "}
            <Link href="/terms" className="underline underline-offset-2">Terms</Link> ·{" "}
            <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
          </p>
        )}
      </div>
    </div>
  );
}
