"use client";

import Link from "next/link";
import {
  Briefcase,
  ShoppingBag,
  UtensilsCrossed,
  Bell, Building2, CalendarDays, Check, Clock, Copy, Database, FileText, Gauge, Banknote, MapPin, MessageSquare,
  ExternalLink, PenLine, Percent, Plane, Receipt, Repeat, Ruler, Scale, Search, Send, Store, User, Wallet, type LucideIcon,
  Share2, Download,
} from "lucide-react";
import { useState } from "react";
import type { ClaimAction, ClaimCard } from "@/lib/engine/types";
import BrandLogo, { logoFor } from "./BrandLogo";

const TYPE_META = {
  flight: { icon: Plane, label: "Flight compensation", found: "What I checked" },
  invoice: { icon: Receipt, label: "Unpaid invoice", found: "What you're owed" },
  subscription: { icon: Repeat, label: "Subscription refund", found: "Your refund playbook" },
  order: { icon: ShoppingBag, label: "Order refund", found: "Your refund playbook" },
  food: { icon: UtensilsCrossed, label: "Food order refund", found: "Your refund playbook" },
  freelance: { icon: Briefcase, label: "Freelance payment", found: "Your payment playbook" },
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
  const url = URL.createObjectURL(new Blob([lines.filter((l, i) => l || lines[i - 1]).join("\n")], { type: "text/plain" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `Recoup-claim-${card.claimId}.txt` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const EVIDENCE_ICONS: [RegExp, LucideIcon][] = [
  [/escalat/i, Scale],
  [/flight|airline|carrier/i, Plane],
  [/route|from|to\b/i, MapPin],
  [/delay|overdue|days|time/i, Clock],
  [/distance/i, Ruler],
  [/date|charged|due/i, CalendarDays],
  [/source|record/i, Database],
  [/client|debtor|customer/i, User],
  [/interest/i, Percent],
  [/fee|compensation|cost/i, Receipt],
  [/amount|principal|total|invoice/i, Banknote],
  [/merchant|service/i, Store],
  [/channel|contact|support/i, MessageSquare],
  [/odds|chance/i, Gauge],
  [/law|basis|jurisdiction/i, Building2],
];

const STEP_ICONS: Record<string, LucideIcon> = { Check: Search, Draft: PenLine, File: Send, "Follow up": Bell, Paid: Wallet };

const iconFor = (label: string) => EVIDENCE_ICONS.find(([re]) => re.test(label))?.[1] ?? FileText;


export function StatusSteps({ steps }: { steps: ClaimCard["steps"] }) {
  const current = steps.findIndex((x) => !x.done);
  return (
    <ol className="flex items-center">
      {steps.map((s, i) => {
        const Icon = STEP_ICONS[s.label] ?? Check;
        const active = s.done || i === current;
        return (
          <li key={s.label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <span className={`text-[10px] ${active ? "text-black" : "text-black/35"}`}>{i + 1}</span>
              <span className={`grid h-7 w-7 place-items-center rounded-full ${s.done ? "bg-mint/30 text-emerald" : i === current ? "bg-black/[0.05] text-ink" : "text-black/30"}`}>
                {s.done ? <Check size={14} strokeWidth={2.2} /> : <Icon size={14} strokeWidth={1.7} />}
              </span>
              <span className={`text-[10px] font-medium whitespace-nowrap ${active ? "text-black/70" : "text-black/35"}`}>{s.label}</span>
            </div>
            {i < steps.length - 1 && <span className={`mx-1 mb-4 h-px flex-1 ${s.done ? "bg-mint" : "bg-black/10"}`} />}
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
  const Icon = meta.icon;
  const negative = card.status === "not_eligible";

  return (
    <div className="animate-rise overflow-hidden rounded-[28px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_4px_rgba(0,0,0,0.02),0_18px_44px_-18px_rgba(0,0,0,0.16)]">
      <div className="px-5 pt-5">
        <div className="flex items-center justify-between text-[12px] text-black/45">
          <span className="inline-flex items-center gap-1.5 font-medium"><Icon size={13} /> {meta.label}</span>
          <span className="font-mono text-[10px] text-black/30">{card.claimId}</span>
        </div>
        <h3 className={`mt-3 font-semibold tracking-[-0.03em] ${compact ? "text-[26px]" : "text-[34px]"} leading-[1.05] ${negative ? "text-black/80" : "text-emerald"}`}>
          {card.title}
        </h3>
        <p className="mt-1.5 text-[13px] text-black/50">{card.subtitle}</p>
        {(card.legalBasis || card.deadline) && (
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
            {card.legalBasis && card.type !== "subscription" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2.5 py-1 text-black/60"><Scale size={11} /> {card.legalBasis.split(":")[0]}</span>
            )}
            {card.deadline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/20 px-2.5 py-1 text-emerald">
                <CalendarDays size={11} /> {card.type === "invoice" ? "Escalation by" : "Claim by"} {card.deadline}
              </span>
            )}
          </div>
        )}
      </div>

      {!compact && card.evidence.length > 0 && (
        <div className="mt-5">
          <h4 className="px-5 text-[14px] font-semibold tracking-[-0.01em]">{meta.found}</h4>
          <div className="no-scrollbar mt-2.5 flex gap-2.5 overflow-x-auto px-5 pb-1">
            {card.evidence.map((e) => {
              const EIcon = iconFor(e.label);
              const brand = /^(flight|merchant)$/i.test(e.label) ? (logoFor(e.value, card.recipient) ? e.value.split(" · ").at(-1)! : e.label === "Merchant" ? e.value : null) : null;
              return (
                <div key={e.label + e.value} className="w-[104px] shrink-0">
                  <div className={`grid aspect-square place-items-center overflow-hidden rounded-2xl ${brand ? "keep-light bg-white ring-1 ring-black/[0.07]" : "bg-[#f4f4f1]"}`}>
                    {brand ? <BrandLogo name={logoFor(brand) ? brand : card.recipient ?? brand} className="h-[44%] w-[44%]" /> : <EIcon size={28} strokeWidth={1.4} className="text-black/60" />}
                  </div>
                  <div className="mt-1.5 line-clamp-2 text-center text-[12px] leading-tight font-semibold">{e.value}</div>
                  <div className="text-center text-[11px] leading-tight text-black/45">{e.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {card.type === "subscription" && card.legalBasis && !compact && (
        <p className="mx-5 mt-4 rounded-2xl bg-black/[0.03] p-3 text-[12.5px] leading-relaxed text-black/65">{card.legalBasis}</p>
      )}

      {!negative && (
        <div className="mt-5 border-t-[6px] border-black/[0.025] px-5 pt-4">
          <h4 className="mb-3 text-[14px] font-semibold tracking-[-0.01em]">Claim it step by step</h4>
          <StatusSteps steps={card.steps} />
        </div>
      )}

      {!compact && card.letter && (
        <div className="mx-5 mt-4 rounded-2xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.15)]">
          <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => setShowLetter((v) => !v)} className="flex items-center gap-2.5 text-left">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${logoFor(card.recipient) ? "keep-light bg-white ring-1 ring-black/[0.07]" : "bg-[#f4f4f1] text-black/60"}`}>
                {logoFor(card.recipient) ? <BrandLogo name={card.recipient!} className="h-5 w-5" /> : <PenLine size={18} strokeWidth={1.5} />}
              </span>
              <span>
                <span className="block text-[13px] font-semibold">Letter to {card.recipient?.replace(/^Your /, "your ")}</span>
                <span className="block text-[11px] text-black/45">{showLetter ? "Tap to hide" : "Tap to read"}</span>
              </span>
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(card.letter ?? "");
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-3 py-1.5 text-[12px] font-medium text-black/70 hover:bg-black/[0.08]"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {showLetter && (
            <pre className="max-h-72 overflow-auto border-t border-black/[0.05] px-4 py-3 font-sans text-[12.5px] leading-relaxed whitespace-pre-wrap text-black/70">{card.letter}</pre>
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
                className="inline-flex items-center gap-1.5 rounded-full bg-mint/20 px-4 py-2 text-[13px] font-medium text-emerald transition hover:bg-mint/35"
              >
                <ExternalLink size={13} /> {l.label}
              </a>
            ))}
            <button
              onClick={() => downloadPack(card)}
              className="inline-flex items-center gap-1.5 rounded-full bg-mint/20 px-4 py-2 text-[13px] font-medium text-emerald transition hover:bg-mint/35"
            >
              <Download size={13} /> Download claim pack
            </button>
            {card.status === "drafted" && (
              <div className={`w-full overflow-hidden rounded-2xl border transition ${soonNote ? "border-emerald/25 bg-gradient-to-b from-[#f3f8f4] to-white shadow-[0_12px_32px_-18px_rgba(16,120,80,0.45)] dark:from-[#16211b] dark:to-transparent" : "border-black/[0.06] bg-gradient-to-r from-[#f3f8f4] to-transparent hover:border-emerald/25 dark:from-[#16211b]"}`}>
                <button type="button" onClick={() => setSoonNote((v) => !v)} aria-expanded={soonNote} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink text-white">
                    <Send size={14} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-[13px] font-semibold tracking-[-0.01em] text-ink">Recoup sends it for you</span>
                    <span className="block text-[11.5px] text-black/45">Delivery proof and reply tracking</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-gradient-to-r from-emerald to-[#3ddc97] px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_4px_12px_-4px_rgba(16,120,80,0.45)]">Coming soon</span>
                </button>
                {soonNote && (
                  <div className="border-t border-black/[0.06] px-3.5 pt-3 pb-3.5">
                    {notifyState === "done" ? (
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald to-[#3ddc97] text-white">
                          <Check size={13} strokeWidth={2.5} />
                        </span>
                        <span className="text-[12.5px] leading-snug text-ink">
                          You&apos;re on the list. <span className="text-black/50">We&apos;ll email you the day it launches.</span>
                        </span>
                      </div>
                    ) : (
                      <>
                        <p className="mb-2.5 text-[12px] leading-snug text-black/55">
                          Be first to know when it launches. Until then, use <span className="font-medium text-ink">Send from my email</span> above.
                        </p>
                        <form onSubmit={joinWaitlist} className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white p-1 pl-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition focus-within:border-emerald/40 focus-within:ring-4 focus-within:ring-emerald/10 dark:bg-white/[0.04]">
                          <Bell size={14} className="shrink-0 text-black/35" />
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
                            className="shrink-0 rounded-full bg-gradient-to-r from-emerald to-[#3ddc97] px-4 py-1.5 text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-4px_rgba(16,120,80,0.5)] transition hover:brightness-105 disabled:opacity-60"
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
                  a.primary ? "bg-ink text-white hover:bg-emerald" : "bg-black/[0.05] text-black/70 hover:bg-black/[0.09]"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
        {canShare && (
          <button onClick={share} className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald hover:underline">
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
