"use client";

import { useEffect, useState } from "react";
import ClaimCardView from "./ClaimCardView";
import type { ClaimCard } from "@/lib/engine/types";

const steps = (n: number) =>
  ["Check", "Draft", "File", "Follow up", "Paid"].map((label, i) => ({ label, done: i < n }));

const DEMOS: { prompt: string; reply: string; card: ClaimCard }[] = [
  {
    prompt: "My flight FR1234 Dublin → Barcelona was 4h late",
    reply: "Checked the flight record. It qualifies under EU261.",
    card: {
      claimId: "FL-7KQ2MD", type: "flight", status: "eligible", title: "You're owed $270",
      subtitle: "€250 under EU261, per passenger", amountUsd: 270, amountLocal: "€250",
      legalBasis: "EU261, Art. 7", deadline: "2032-11-03", evidence: [], steps: steps(1),
      letter: null, recipient: null, actions: [],
    },
  },
  {
    prompt: "Acme Studio hasn't paid my £1,800 invoice, 45 days late",
    reply: "Statutory interest and fees apply. Here's your recovery plan.",
    card: {
      claimId: "IN-3PZ8WA", type: "invoice", status: "drafted", title: "Recover $2,409",
      subtitle: "Acme Studio · 45 days overdue", amountUsd: 2409, amountLocal: "£1,896",
      legalBasis: "Late Payment Act 1998", deadline: "2027-01-18", evidence: [], steps: steps(2),
      letter: null, recipient: null, actions: [],
    },
  },
  {
    prompt: "Adobe charged me $59.99 after I cancelled",
    reply: "Refund request filed. I'll follow up in 14 days.",
    card: {
      claimId: "SB-9XL4TE", type: "subscription", status: "filed", title: "Get $60 back from Adobe",
      subtitle: "Chance of success: Medium", amountUsd: 60, amountLocal: "$59.99",
      legalBasis: null, deadline: null, evidence: [], steps: steps(3),
      letter: null, recipient: null, actions: [],
    },
  },
];

export default function PhoneDemo() {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 700);
    const t2 = setTimeout(() => setPhase(2), 1900);
    const t3 = setTimeout(() => setI((x) => (x + 1) % DEMOS.length), 6500);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [i]);

  const d = DEMOS[i];
  return (
    <div className="relative mx-auto w-[300px] sm:w-[330px]">
      <div className="absolute -inset-10 -z-10 rounded-full bg-mint/25 blur-3xl" />
      <div className="rounded-[3rem] border border-black/10 bg-white p-2.5 shadow-[0_40px_80px_-30px_rgba(15,81,50,0.35)]">
        <div className="relative h-[600px] overflow-hidden rounded-[2.4rem] bg-paper">
          <div className="absolute top-2.5 left-1/2 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" />
          <div className="flex items-center justify-between px-6 pt-12 pb-3">
            <span className="text-sm font-semibold tracking-tight">recoup</span>
            <span className="h-2 w-2 rounded-full bg-mint" />
          </div>
          <div className="space-y-3 px-4" key={i}>
            <div className="animate-rise ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-lg bg-ink px-4 py-2.5 text-[13px] text-white">
              {d.prompt}
            </div>
            {phase === 1 && (
              <div className="flex w-fit gap-1 rounded-3xl bg-white px-4 py-3 shadow-sm">
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
              </div>
            )}
            {phase === 2 && (
              <>
                <p className="animate-rise px-1 text-[13px] text-black/70">{d.reply}</p>
                <ClaimCardView card={d.card} compact />
              </>
            )}
          </div>
          <div className="absolute inset-x-3 bottom-3 rounded-full border border-black/[0.06] bg-white px-4 py-3 text-xs text-black/35">
            What are you owed?
          </div>
        </div>
      </div>
      <div className="mt-5 flex justify-center gap-1.5">
        {DEMOS.map((_, k) => (
          <button key={k} aria-label={`Demo ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-emerald" : "w-1.5 bg-black/15"}`} />
        ))}
      </div>
    </div>
  );
}
