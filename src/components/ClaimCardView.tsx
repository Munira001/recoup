"use client";

import { Check, Copy, Plane, Receipt, Repeat, Scale, CalendarClock } from "lucide-react";
import { useState } from "react";
import type { ClaimAction, ClaimCard } from "@/lib/engine/types";

const TYPE_META = {
  flight: { icon: Plane, label: "Flight compensation" },
  invoice: { icon: Receipt, label: "Unpaid invoice" },
  subscription: { icon: Repeat, label: "Subscription refund" },
} as const;

export function StatusSteps({ steps }: { steps: ClaimCard["steps"] }) {
  return (
    <ol className="flex items-center gap-1.5">
      {steps.map((s, i) => (
        <li key={s.label} className="flex flex-1 flex-col gap-1.5">
          <span className={`h-1.5 rounded-full ${s.done ? "bg-mint" : i === steps.findIndex((x) => !x.done) ? "bg-emerald/30" : "bg-black/[0.07]"}`} />
          <span className={`text-[10px] font-medium tracking-wide ${s.done ? "text-emerald" : "text-black/40"}`}>{s.label}</span>
        </li>
      ))}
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
  const [showLetter, setShowLetter] = useState(true);
  const meta = TYPE_META[card.type];
  const Icon = meta.icon;
  const negative = card.status === "not_eligible";

  return (
    <div className="animate-rise overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(15,81,50,0.18)]">
      <div className={`px-5 pt-5 pb-4 ${negative ? "" : "bg-gradient-to-b from-mint/15 to-transparent"}`}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] px-2.5 py-1 text-[11px] font-medium text-black/60">
            <Icon size={12} /> {meta.label}
          </span>
          <span className="font-mono text-[10px] text-black/35">{card.claimId}</span>
        </div>
        <h3 className={`mt-3 font-semibold tracking-tight ${compact ? "text-2xl" : "text-3xl"} ${negative ? "text-black/80" : "text-emerald"}`}>
          {card.title}
        </h3>
        <p className="mt-1 text-sm text-black/55">{card.subtitle}</p>
      </div>

      <div className="space-y-4 px-5 pb-5">
        {!negative && <StatusSteps steps={card.steps} />}

        {(card.legalBasis || card.deadline) && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {card.legalBasis && (
              <div className="flex gap-2 rounded-2xl bg-black/[0.03] p-3 text-xs text-black/65">
                <Scale size={14} className="mt-0.5 shrink-0 text-emerald" />
                <span>{card.legalBasis}</span>
              </div>
            )}
            {card.deadline && (
              <div className="flex gap-2 rounded-2xl bg-black/[0.03] p-3 text-xs text-black/65">
                <CalendarClock size={14} className="mt-0.5 shrink-0 text-emerald" />
                <span>
                  {card.type === "invoice" ? "Escalation complete by" : "Claim deadline"} <b className="text-black/80">{card.deadline}</b>
                </span>
              </div>
            )}
          </div>
        )}

        {!compact && card.evidence.length > 0 && (
          <dl className="divide-y divide-black/[0.05] rounded-2xl border border-black/[0.05]">
            {card.evidence.map((e) => (
              <div key={e.label + e.value} className="flex justify-between gap-4 px-3.5 py-2.5 text-xs">
                <dt className="shrink-0 text-black/45">{e.label}</dt>
                <dd className="text-right font-medium text-black/80">{e.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {!compact && card.letter && (
          <div className="rounded-2xl border border-black/[0.06] bg-paper">
            <div className="flex items-center justify-between border-b border-black/[0.05] px-3.5 py-2">
              <button onClick={() => setShowLetter((v) => !v)} className="text-xs font-medium text-black/60">
                {showLetter ? "Hide" : "Show"} letter to {card.recipient}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(card.letter ?? "");
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
              </button>
            </div>
            {showLetter && (
              <pre className="max-h-72 overflow-auto px-3.5 py-3 font-sans text-xs leading-relaxed whitespace-pre-wrap text-black/75">{card.letter}</pre>
            )}
          </div>
        )}

        {onAction && card.actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {card.actions.map((a) => (
              <button
                key={a.label}
                onClick={() => onAction(a)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  a.primary ? "bg-ink text-white hover:bg-emerald" : "bg-black/[0.05] text-black/70 hover:bg-black/[0.09]"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
