"use client";

import { FileText, type LucideIcon } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useRef, useState } from "react";

const ICONS: Record<string, LucideIcon> = { invoice: FileText };

const SCENES = [
  { chip: "Delayed flight", chipImg: "logo:Ryanair" },
  { chip: "Unpaid invoice", chipImg: "invoice" },
  { chip: "Adobe refund", chipImg: "logo:Adobe" },
];

function Glyph({ name, size = 22, className = "" }: { name: string; size?: number; className?: string }) {
  if (name.startsWith("logo:")) return <BrandLogo name={name.slice(5)} className={className || "h-[46%] w-[46%]"} />;
  const Icon = ICONS[name] ?? FileText;
  return <Icon size={size} strokeWidth={1.5} className={className || "text-black/70"} />;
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
            aria-label="Screen recording of real Recoup conversations: a delayed flight, an unpaid invoice and an Adobe refund"
            onTimeUpdate={(e) => {
              const k = Math.min(SCENES.length - 1, Math.floor(e.currentTarget.currentTime / SCENE_SECONDS));
              if (k !== i) setI(k);
            }}
            className="h-full w-full object-cover"
          />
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

