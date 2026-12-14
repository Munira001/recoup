"use client";

import Link from "next/link";
import {
  Bell, Building2, CalendarDays, Check, Clock, Copy, Database, FileText, Gauge, Banknote, MapPin, MessageSquare,
  ExternalLink, PenLine, Percent, Plane, Receipt, Repeat, Ruler, Scale, Search, Send, Store, User, Wallet, type LucideIcon,
  Share2,
} from "lucide-react";
import { useState } from "react";
import type { ClaimAction, ClaimCard } from "@/lib/engine/types";

const TYPE_META = {
  flight: { icon: Plane, label: "Flight compensation", found: "What I checked" },
  invoice: { icon: Receipt, label: "Unpaid invoice", found: "What you're owed" },
  subscription: { icon: Repeat, label: "Subscription refund", found: "Your refund playbook" },
} as const;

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
const TINTS = ["from-[#e9f6ef] to-[#d6efe2]", "from-[#f4f1ea] to-[#e9e3d6]", "from-[#eef2f7] to-[#dfe6ef]"];

const iconFor = (label: string) => EVIDENCE_ICONS.find(([re]) => re.test(label))?.[1] ?? FileText;

const EVIDENCE_IMAGES: [RegExp, string][] = [
  [/escalat/i, "court"],
  [/flight|airline|carrier/i, "plane"],
  [/route|from|to\b|distance/i, "globe"],
  [/delay|time/i, "clock"],
  [/date|charged|due|window|days/i, "calendar"],
  [/interest/i, "coins"],
  [/fee|compensation|cost/i, "receipt"],
  [/amount|principal|total|invoice/i, "invoice"],
  [/merchant|service|charge/i, "card"],
  [/channel|contact|support/i, "chat"],
  [/odds|chance/i, "thumbs"],
  [/law|basis|jurisdiction|court/i, "court"],
];
const imageFor = (label: string) => EVIDENCE_IMAGES.find(([re]) => re.test(label))?.[1];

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
  const meta = TYPE_META[card.type];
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
            {card.evidence.map((e, k) => {
              const EIcon = iconFor(e.label);
              const photo = imageFor(e.label);
              return (
                <div key={e.label + e.value} className="w-[104px] shrink-0">
                  <div className={`grid aspect-square place-items-center overflow-hidden rounded-2xl ${photo ? "bg-[#f5f5f3]" : `bg-gradient-to-br ${TINTS[k % TINTS.length]}`}`}>
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/demo/${photo}.webp`} alt="" className="h-[86%] w-[86%] object-contain mix-blend-multiply" />
                    ) : (
                      <EIcon size={30} strokeWidth={1.4} className="text-black/65" />
                    )}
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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/demo/pen.webp" alt="" className="h-10 w-10 rounded-xl bg-[#f5f5f3] object-contain p-0.5 mix-blend-multiply" />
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
