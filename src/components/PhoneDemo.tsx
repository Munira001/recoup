"use client";

import {
  Bell, Bookmark, Building2, CalendarDays, Clock, FileText, Gauge, Keyboard, MapPin, Mic, PenLine,
  Percent, Plane, Plus, Receipt, Repeat, Scale, Send, Store, Wallet, type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

interface Tile { icon: LucideIcon; title: string; sub: string; tint: string }
interface Step { icon: LucideIcon; title: string; meta: string; body: string }
interface Scene {
  chip: string;
  chipIcon: LucideIcon;
  prompt: string;
  reply: string;
  amount: string;
  amountNote: string;
  tilesTitle: string;
  tiles: Tile[];
  steps: Step[];
}

export const SCENES: Scene[] = [
  {
    chip: "Delayed flight",
    chipIcon: Plane,
    prompt: "My Ryanair flight from Dublin to Barcelona on Nov 3 was 4 hours late",
    reply: "Good news. That flight qualifies.",
    amount: "$270",
    amountNote: "€250 under EU261 · claim by Nov 2032",
    tilesTitle: "What I checked",
    tiles: [
      { icon: Plane, title: "FR1234", sub: "Ryanair", tint: "from-[#e9f6ef] to-[#d6efe2]" },
      { icon: Clock, title: "4h 12m", sub: "Arrival delay", tint: "from-[#f4f1ea] to-[#e9e3d6]" },
      { icon: MapPin, title: "1,485 km", sub: "DUB → BCN", tint: "from-[#eef2f7] to-[#dfe6ef]" },
      { icon: Scale, title: "EU261", sub: "Article 7", tint: "from-[#e9f6ef] to-[#d6efe2]" },
    ],
    steps: [
      { icon: PenLine, title: "Draft the claim", meta: "Ready now", body: "Letter to Ryanair citing EU261 and the Sturgeon ruling" },
      { icon: Send, title: "File it", meta: "1 tap", body: "Sent to Ryanair's claims team with your evidence" },
      { icon: Bell, title: "Follow up", meta: "Day 14", body: "Escalate to the Irish regulator if they stall" },
      { icon: Wallet, title: "Get paid", meta: "$270", body: "Straight to your account" },
    ],
  },
  {
    chip: "Unpaid invoice",
    chipIcon: Receipt,
    prompt: "Northwind hasn't paid my £1,800 invoice. It's 45 days overdue",
    reply: "You can claim more than the invoice.",
    amount: "$2,410",
    amountNote: "£1,800 + £27 interest + £70 late fee",
    tilesTitle: "What you're owed",
    tiles: [
      { icon: FileText, title: "£1,800", sub: "Invoice", tint: "from-[#f4f1ea] to-[#e9e3d6]" },
      { icon: Percent, title: "£27", sub: "12% statutory", tint: "from-[#e9f6ef] to-[#d6efe2]" },
      { icon: Receipt, title: "£70", sub: "Fixed late fee", tint: "from-[#eef2f7] to-[#dfe6ef]" },
      { icon: Building2, title: "UK law", sub: "Late Payment Act", tint: "from-[#e9f6ef] to-[#d6efe2]" },
    ],
    steps: [
      { icon: Bell, title: "Friendly nudge", meta: "Today", body: "Polite reminder with the invoice attached" },
      { icon: PenLine, title: "Firm reminder", meta: "Day 7", body: "Adds interest and the late fee" },
      { icon: Scale, title: "Formal demand", meta: "Day 14", body: "Letter before action, 14 days to pay" },
      { icon: Wallet, title: "Get paid", meta: "$2,410", body: "Or file a small claim" },
    ],
  },
  {
    chip: "Adobe refund",
    chipIcon: Repeat,
    prompt: "Adobe charged me $59.99 after I cancelled",
    reply: "Let's get that back.",
    amount: "$59.99",
    amountNote: "Adobe refunds within 14 days · high odds",
    tilesTitle: "Your refund playbook",
    tiles: [
      { icon: Store, title: "Adobe", sub: "Creative Cloud", tint: "from-[#fbeceb] to-[#f3d9d6]" },
      { icon: CalendarDays, title: "14 days", sub: "Refund window", tint: "from-[#f4f1ea] to-[#e9e3d6]" },
      { icon: Gauge, title: "High", sub: "Success odds", tint: "from-[#e9f6ef] to-[#d6efe2]" },
      { icon: Send, title: "Live chat", sub: "Best channel", tint: "from-[#eef2f7] to-[#dfe6ef]" },
    ],
    steps: [
      { icon: PenLine, title: "Refund request", meta: "Ready now", body: "Cites the charge date and your cancellation" },
      { icon: Send, title: "Send to Adobe", meta: "Live chat", body: "Paste it in, or email support" },
      { icon: Bell, title: "Follow up", meta: "Day 5", body: "Escalate or dispute the charge" },
      { icon: Wallet, title: "Refunded", meta: "$59.99", body: "Back on your card" },
    ],
  },
];

type Phase = "idle" | "typing" | "thinking" | "answer";

export function useScene(count: number) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t: ReturnType<typeof setTimeout>[] = [];
    setPhase("idle");
    t.push(setTimeout(() => setPhase("typing"), 500));
    t.push(setTimeout(() => setPhase("thinking"), 2900));
    t.push(setTimeout(() => setPhase("answer"), 4300));
    t.push(setTimeout(() => setI((v) => (v + 1) % count), 11800));
    return () => t.forEach(clearTimeout);
  }, [i, tick, count]);
  return { i, phase, go: (n: number) => { setI(n); setTick((v) => v + 1); } };
}

function Typed({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <p className="text-center text-[15px] leading-snug font-semibold tracking-[-0.01em] text-black/90">
      {words.map((w, k) => (
        <span key={k} className="animate-word inline-block whitespace-pre" style={{ animationDelay: `${k * 0.13}s` }}>
          {w}{k < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

function Answer({ s }: { s: Scene }) {
  return (
    <div className="animate-drift px-4 pt-1 pb-24" style={{ ["--drift" as string]: "-120px" }}>
      <p className="animate-rise text-[13.5px] text-black/80">{s.reply}</p>
      <div className="animate-rise mt-2" style={{ animationDelay: "0.12s" }}>
        <div className="text-[34px] leading-none font-semibold tracking-[-0.03em] text-emerald">{s.amount}</div>
        <div className="mt-1.5 text-[11px] text-black/50">{s.amountNote}</div>
      </div>

      <h4 className="animate-rise mt-5 text-[13px] font-semibold tracking-[-0.01em]" style={{ animationDelay: "0.25s" }}>{s.tilesTitle}</h4>
      <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-hidden px-4">
        {s.tiles.map((t, k) => (
          <div key={t.title} className="animate-rise w-[76px] shrink-0" style={{ animationDelay: `${0.32 + k * 0.08}s` }}>
            <div className={`grid aspect-square place-items-center rounded-2xl bg-gradient-to-br ${t.tint} shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)]`}>
              <t.icon size={26} strokeWidth={1.5} className="text-black/70" />
            </div>
            <div className="mt-1.5 text-center text-[10.5px] leading-tight font-semibold">{t.title}</div>
            <div className="text-center text-[9.5px] leading-tight text-black/45">{t.sub}</div>
          </div>
        ))}
      </div>

      <div className="animate-rise -mx-4 mt-5 border-t-[6px] border-black/[0.025] px-4 pt-4" style={{ animationDelay: "0.6s" }}>
        <h4 className="text-[13px] font-semibold tracking-[-0.01em]">Claim it step by step</h4>
        <div className="mt-3 flex items-center">
          {s.steps.map((st, k) => (
            <div key={st.title} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <span className={`text-[9px] ${k === 0 ? "text-black" : "text-black/35"}`}>{k + 1}</span>
                <st.icon size={15} strokeWidth={1.6} className={k === 0 ? "text-emerald" : "text-black/30"} />
              </div>
              {k < s.steps.length - 1 && <span className="mx-1.5 mt-3 h-px flex-1 bg-black/10" />}
            </div>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-hidden px-4">
          {s.steps.map((st, k) => (
            <div key={st.title} className="animate-rise w-[150px] shrink-0 rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_6px_18px_-8px_rgba(0,0,0,0.12)]" style={{ animationDelay: `${0.7 + k * 0.1}s` }}>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#e9f6ef] to-[#d6efe2]">
                <st.icon size={18} strokeWidth={1.6} className="text-emerald" />
              </div>
              <div className="mt-2 text-[11.5px] font-semibold">{st.title}</div>
              <div className="text-[10px] text-black/55">{st.meta}</div>
              <div className="mt-1 text-[10px] leading-snug text-black/40">{st.body}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PhoneScreen({ s, phase }: { s: Scene; phase: Phase }) {
  return (
    <div className="relative h-full overflow-hidden rounded-[44px] bg-white">
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-5 pb-3">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#d9b99b] to-[#8a5a3b] text-[10px] font-semibold text-white">M</span>
        <div className="flex gap-3 text-black/60">
          <Bookmark size={15} strokeWidth={1.7} />
          <CalendarDays size={15} strokeWidth={1.7} />
        </div>
      </div>

      {phase === "thinking" && (
        <div className="animate-think absolute inset-x-0 top-0 z-0 h-[62%] bg-gradient-to-b from-[#a9b3ad] via-[#c9d1cc] to-white">
          <div className="animate-shimmer h-full w-full bg-gradient-to-b from-transparent via-white/20 to-transparent" />
        </div>
      )}

      {(phase === "typing" || phase === "thinking") && (
        <div className="absolute inset-x-6 bottom-[96px] z-10">
          <Typed text={s.prompt} />
        </div>
      )}

      {phase === "answer" && (
        <div className="absolute inset-0 top-[56px] z-10 overflow-hidden">
          <Answer s={s} />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between bg-gradient-to-t from-white via-white to-white/0 px-5 pt-6 pb-6">
        <Plus size={17} strokeWidth={1.7} className="text-black/70" />
        <span className={`grid h-9 w-[64px] place-items-center rounded-full text-white transition-colors duration-500 ${phase === "typing" ? "bg-emerald" : "bg-ink"}`}>
          <Mic size={15} />
        </span>
        <Keyboard size={17} strokeWidth={1.7} className="text-black/70" />
      </div>
    </div>
  );
}

export default function PhoneDemo() {
  const { i, phase, go } = useScene(SCENES.length);
  const s = SCENES[i];
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[640px] w-[300px] rounded-[48px] bg-white p-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_4px_rgba(0,0,0,0.03),0_30px_80px_-20px_rgba(15,81,50,0.22),0_60px_120px_-40px_rgba(0,0,0,0.18)]">
        <span className="absolute top-[120px] -right-[2px] h-16 w-[3px] rounded-r bg-black/[0.06]" />
        <PhoneScreen key={i} s={s} phase={phase} />
      </div>

      <div className="fade-x mt-7 w-[340px] overflow-hidden">
        <div
          className="flex gap-2 transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
          style={{ transform: `translateX(calc(170px - ${i * 128 + 60}px))` }}
        >
          {SCENES.map((sc, k) => (
            <button
              key={sc.chip}
              onClick={() => go(k)}
              className={`flex w-[120px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium whitespace-nowrap transition ${
                k === i ? "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_16px_-6px_rgba(0,0,0,0.15)]" : "text-black/40"
              }`}
            >
              <sc.chipIcon size={14} className={k === i ? "text-emerald" : ""} />
              {sc.chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
