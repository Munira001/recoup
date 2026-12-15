"use client";

import {
  Bell, Bookmark, CalendarDays, Clock, FileText, Gauge, Keyboard, Landmark, MapPin, MessageSquare, Mic, PenLine, Percent, Plane,
  Plus, Receipt, Scale, Send, Wallet, type LucideIcon,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useEffect, useRef, useState } from "react";

interface Tile { img: string; title: string; sub: string }
interface Step { img: string; title: string; meta: string; body: string }
interface Scene {
  chip: string;
  chipImg: string;
  prompt: string;
  reply: string;
  amount: string;
  amountNote: string;
  tilesTitle: string;
  tiles: Tile[];
  steps: Step[];
}

const ICONS: Record<string, LucideIcon> = {
  plane: Plane, clock: Clock, globe: MapPin, gavel: Scale, invoice: FileText, coins: Percent, receipt: Receipt, court: Landmark,
  calendar: CalendarDays, thumbs: Gauge, chat: MessageSquare, pen: PenLine, send: Send, bell: Bell, wallet: Wallet,
};

export const SCENES: Scene[] = [
  {
    chip: "Delayed flight",
    chipImg: "logo:Ryanair",
    prompt: "My Ryanair flight from Dublin to Barcelona on Nov 3 was 4 hours late",
    reply: "Good news. That flight qualifies.",
    amount: "$270",
    amountNote: "€250 under EU261 · claim by Nov 2032",
    tilesTitle: "What I checked",
    tiles: [
      { img: "logo:Ryanair", title: "FR1234", sub: "Ryanair" },
      { img: "clock", title: "4h 12m", sub: "Arrival delay" },
      { img: "globe", title: "1,485 km", sub: "DUB → BCN" },
      { img: "gavel", title: "EU261", sub: "Article 7" },
    ],
    steps: [
      { img: "pen", title: "Draft the claim", meta: "Ready now", body: "Letter to Ryanair citing EU261 and the Sturgeon ruling" },
      { img: "send", title: "File it", meta: "1 tap", body: "Sent to Ryanair's claims team with your evidence" },
      { img: "bell", title: "Follow up", meta: "Day 14", body: "Escalate to the Irish regulator if they stall" },
      { img: "wallet", title: "Get paid", meta: "$270", body: "Straight to your account" },
    ],
  },
  {
    chip: "Unpaid invoice",
    chipImg: "invoice",
    prompt: "Northwind hasn't paid my £1,800 invoice. It's 45 days overdue",
    reply: "You can claim more than the invoice.",
    amount: "$2,410",
    amountNote: "£1,800 + £27 interest + £70 late fee",
    tilesTitle: "What you're owed",
    tiles: [
      { img: "invoice", title: "£1,800", sub: "Invoice" },
      { img: "coins", title: "£27", sub: "12% statutory" },
      { img: "receipt", title: "£70", sub: "Fixed late fee" },
      { img: "court", title: "UK law", sub: "Late Payment Act" },
    ],
    steps: [
      { img: "bell", title: "Friendly nudge", meta: "Today", body: "Polite reminder with the invoice attached" },
      { img: "pen", title: "Firm reminder", meta: "Day 7", body: "Adds interest and the late fee" },
      { img: "gavel", title: "Formal demand", meta: "Day 14", body: "Letter before action, 14 days to pay" },
      { img: "wallet", title: "Get paid", meta: "$2,410", body: "Or file a small claim" },
    ],
  },
  {
    chip: "Adobe refund",
    chipImg: "logo:Adobe",
    prompt: "Adobe charged me $59.99 after I cancelled",
    reply: "Let's get that back.",
    amount: "$59.99",
    amountNote: "Adobe refunds within 14 days · high odds",
    tilesTitle: "Your refund playbook",
    tiles: [
      { img: "logo:Adobe", title: "$59.99", sub: "Adobe charge" },
      { img: "calendar", title: "14 days", sub: "Refund window" },
      { img: "thumbs", title: "High", sub: "Success odds" },
      { img: "chat", title: "Live chat", sub: "Best channel" },
    ],
    steps: [
      { img: "pen", title: "Refund request", meta: "Ready now", body: "Cites the charge date and your cancellation" },
      { img: "chat", title: "Send to Adobe", meta: "Live chat", body: "Paste it in, or email support" },
      { img: "bell", title: "Follow up", meta: "Day 5", body: "Escalate or dispute the charge" },
      { img: "wallet", title: "Refunded", meta: "$59.99", body: "Back on your card" },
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

function Glyph({ name, size = 22, className = "" }: { name: string; size?: number; className?: string }) {
  if (name.startsWith("logo:")) return <BrandLogo name={name.slice(5)} className={className || "h-[46%] w-[46%]"} />;
  const Icon = ICONS[name] ?? FileText;
  return <Icon size={size} strokeWidth={1.5} className={className || "text-black/70"} />;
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
      <div className="-mx-4 mt-2 flex gap-2 overflow-hidden px-4">
        {s.tiles.map((t, k) => (
          <div key={t.title} className="animate-rise w-[78px] shrink-0" style={{ animationDelay: `${0.32 + k * 0.08}s` }}>
            <div className={`grid aspect-square place-items-center overflow-hidden rounded-2xl ${t.img.startsWith("logo:") ? "bg-white ring-1 ring-black/[0.07]" : "bg-[#f4f4f1]"}`}>
              <Glyph name={t.img} />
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
                <span className={`grid h-5 w-5 place-items-center rounded-full ${k === 0 ? "bg-emerald text-white" : "bg-black/[0.05] text-black/35"}`}>
                  <Glyph name={st.img} size={11} className="text-current" />
                </span>
              </div>
              {k < s.steps.length - 1 && <span className="mx-1.5 mt-3 h-px flex-1 bg-black/10" />}
            </div>
          ))}
        </div>
        <div className="-mx-4 mt-3 flex gap-2 overflow-hidden px-4">
          {s.steps.map((st, k) => (
            <div key={st.title} className="animate-rise w-[150px] shrink-0 rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_6px_18px_-8px_rgba(0,0,0,0.12)]" style={{ animationDelay: `${0.7 + k * 0.1}s` }}>
              <div className="grid h-14 w-full place-items-center overflow-hidden rounded-xl bg-[#f4f4f1]">
                <Glyph name={st.img} size={20} />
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

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-30 flex h-[50px] items-center justify-between px-[30px] pt-[6px] text-[15px] font-semibold tracking-[-0.01em] text-black">
      <span className="w-[54px] text-center">9:41</span>
      <span className="flex items-center gap-[5px]">
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" /><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" /><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0L8 11.5Z" fill="currentColor" /><path d="M3.4 6.8a6.5 6.5 0 0 1 9.2 0l-1.3 1.3a4.7 4.7 0 0 0-6.6 0L3.4 6.8Z" fill="currentColor" /><path d="M1.2 4.6a9.6 9.6 0 0 1 13.6 0l-1.3 1.3a7.8 7.8 0 0 0-11 0L1.2 4.6Z" fill="currentColor" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" strokeOpacity="0.35" fill="none" /><rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" fillOpacity="0.4" /></svg>
      </span>
    </div>
  );
}

export function Screen({ s, phase, chrome = true }: { s: Scene; phase: Phase; chrome?: boolean }) {
  return (
    <div className={`relative h-full overflow-hidden bg-white ${chrome ? "rounded-[47px]" : ""}`}>
      {chrome && <ScreenChrome />}

      <div className="absolute inset-x-0 top-[50px] z-20 flex items-center justify-between px-5 py-2">
        <img src="/demo/avatar.webp" alt="Profile" draggable={false} className="h-8 w-8 rounded-full object-cover ring-1 ring-black/[0.06]" />
        <div className="flex gap-3.5 text-black/70">
          <Bookmark size={17} strokeWidth={1.7} />
          <CalendarDays size={17} strokeWidth={1.7} />
        </div>
      </div>

      {phase === "thinking" && (
        <div className="animate-think absolute inset-x-0 top-0 z-0 h-[62%] bg-gradient-to-b from-[#a9b3ad] via-[#cdd5d0] to-white">
          <div className="animate-shimmer h-full w-full bg-gradient-to-b from-transparent via-white/25 to-transparent" />
        </div>
      )}

      {(phase === "typing" || phase === "thinking") && (
        <div className="absolute inset-x-7 bottom-[104px] z-10">
          <Typed text={s.prompt} />
        </div>
      )}

      {phase === "answer" && (
        <div className="absolute inset-0 top-[100px] z-10 overflow-hidden">
          <Answer s={s} />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-white via-white to-white/0 px-6 pt-6 pb-[30px]">
        <div className="flex items-center justify-between">
          <Plus size={19} strokeWidth={1.7} className="text-black/75" />
          <span className={`grid h-10 w-[68px] place-items-center rounded-full text-white transition-colors duration-500 ${phase === "typing" ? "bg-emerald" : "bg-ink"}`}>
            <Mic size={16} />
          </span>
          <Keyboard size={19} strokeWidth={1.7} className="text-black/75" />
        </div>
        <div className="mx-auto mt-4 h-[5px] w-[120px] rounded-full bg-black" />
      </div>
    </div>
  );
}

function ScreenChrome() {
  return (
    <>
      <StatusBar />
      <div className="absolute top-[11px] left-1/2 z-40 h-[30px] w-[100px] -translate-x-1/2 rounded-full bg-black" />
    </>
  );
}

function IPhone({ children }: { children: React.ReactNode }) {
  return (
    <div className="keep-light relative">
      <span className="absolute top-[118px] -left-[3px] h-[30px] w-[4px] rounded-l-md bg-gradient-to-b from-[#c9c9cc] to-[#9d9da2]" />
      <span className="absolute top-[170px] -left-[3px] h-[56px] w-[4px] rounded-l-md bg-gradient-to-b from-[#c9c9cc] to-[#9d9da2]" />
      <span className="absolute top-[236px] -left-[3px] h-[56px] w-[4px] rounded-l-md bg-gradient-to-b from-[#c9c9cc] to-[#9d9da2]" />
      <span className="absolute top-[190px] -right-[3px] h-[88px] w-[4px] rounded-r-md bg-gradient-to-b from-[#c9c9cc] to-[#9d9da2]" />
      <span className="absolute top-[400px] -right-[3px] h-[44px] w-[4px] rounded-r-md bg-gradient-to-b from-[#c9c9cc] to-[#9d9da2]" />
      <div className="relative h-[690px] w-[336px] rounded-[60px] bg-gradient-to-br from-[#e8e8ea] via-[#a9a9ae] to-[#d9d9dc] p-[3px] shadow-[0_2px_4px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(15,81,50,0.28),0_70px_140px_-40px_rgba(0,0,0,0.3)]">
        <div className="h-full w-full rounded-[57px] bg-[#0b0b0c] p-[10px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          {children}
        </div>
      </div>
    </div>
  );
}

const SCENE_SECONDS = 11.8;

export default function PhoneDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const [i, setI] = useState(0);
  const [idle, setIdle] = useState(true);
  const go = (k: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = k * SCENE_SECONDS + 0.01;
    setI(k);
    v.play().catch(() => {});
  };
  return (
    <div className="flex flex-col items-center">
      <IPhone>
        <div className="relative h-full overflow-hidden rounded-[47px] bg-white">
          <video
            ref={video}
            src="/demo/phone.mp4"
            poster="/demo/phone-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Recoup checking a delayed flight, an unpaid invoice and an Adobe refund"
            onTimeUpdate={(e) => {
              const k = Math.min(SCENES.length - 1, Math.floor(e.currentTarget.currentTime / SCENE_SECONDS));
              if (k !== i) setI(k);
              const isIdle = e.currentTarget.currentTime % SCENE_SECONDS < 2.8;
              if (isIdle !== idle) setIdle(isIdle);
            }}
            className="h-full w-full object-cover"
          />
          <IdleHome show={idle} />
          <ScreenChrome />
        </div>
      </IPhone>

      <div className="mt-8 max-w-full">
        <div className="flex flex-wrap justify-center gap-1.5">
          {SCENES.map((sc, k) => (
            <button
              key={sc.chip}
              onClick={() => go(k)}
              className={`flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium whitespace-nowrap transition ${
                k === i ? "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_16px_-6px_rgba(0,0,0,0.15)]" : "text-black/40"
              }`}
            >
              <span className={`grid h-5 w-5 place-items-center ${sc.chipImg.startsWith("logo:") ? "rounded-[5px] bg-[#fff] dark:ring-1 dark:ring-white/10" : ""} ${k === i ? "" : "opacity-50 grayscale dark:opacity-80"}`}>
                <Glyph name={sc.chipImg} size={15} className={sc.chipImg.startsWith("logo:") ? "h-4 w-4" : "text-black/70"} />
              </span>
              {sc.chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const RECENT: [string, string, string, boolean][] = [
  ["Adobe", "Refunded", "$59.99", true],
  ["Ryanair", "Filed · day 6", "$270", false],
  ["Northwind Studio", "Reminder 2 sent", "$2,410", false],
];

function IdleHome({ show }: { show: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-5 top-[104px] z-10 transition-opacity duration-500 ${show ? "opacity-100" : "opacity-0"}`}>
      <p className="text-[10.5px] font-semibold tracking-[0.08em] text-black/40 uppercase">Your claims</p>
      <div className="mt-2.5 space-y-2">
        {RECENT.map(([who, status, amount, done]) => (
          <div key={who} className="flex items-center gap-2.5 rounded-2xl bg-white p-2.5 pr-3 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_6px_18px_-10px_rgba(0,0,0,0.18)] ring-1 ring-black/[0.04]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white ring-1 ring-black/[0.06]">
              {who === "Northwind Studio" ? <FileText size={15} strokeWidth={1.6} className="text-black/70" /> : <BrandLogo name={who} className="h-[55%] w-[55%]" />}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[12px] font-semibold text-black">{who}</span>
              <span className={`block text-[10.5px] ${done ? "text-emerald" : "text-black/45"}`}>{status}</span>
            </span>
            <span className={`text-[13px] font-semibold tracking-[-0.01em] ${done ? "text-emerald" : "text-black/80"}`}>{amount}</span>
          </div>
        ))}
      </div>
      <p className="mt-9 text-center text-[19px] font-semibold tracking-[-0.025em] text-black">What are you owed?</p>
      <p className="mt-1 text-center text-[11.5px] text-black/45">Say it in one sentence.</p>
    </div>
  );
}
