"use client";

import { Instrument_Serif } from "next/font/google";
import { useEffect, useState } from "react";

const serif = Instrument_Serif({ weight: "400", style: "italic", subsets: ["latin"] });

function inSeason(d: Date) {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() === 1);
}

const LIGHTS: [number, number, number][] = [
  [60, 40, 0], [50, 56, 0.6], [71, 60, 1.2], [42, 80, 1.8], [64, 86, 0.3],
  [80, 82, 2.1], [34, 104, 0.9], [55, 110, 1.5], [76, 108, 2.4], [90, 102, 0.4],
];

export default function SeasonalTree() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!now || !inSeason(now)) return null;

  return (
    <div className="mb-7 flex flex-col items-center" aria-label="Happy Holidays and Happy New Year">
      <svg width="88" height="104" viewBox="0 0 120 142" aria-hidden className="overflow-visible">
        <defs>
          <linearGradient id="st-fir" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1f7a4f" />
            <stop offset="1" stopColor="#0b3d26" />
          </linearGradient>
          <linearGradient id="st-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3dc9b" />
            <stop offset="1" stopColor="#c69a3c" />
          </linearGradient>
          <radialGradient id="st-glow">
            <stop offset="0" stopColor="#f6e2a8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f6e2a8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="14" r="22" fill="url(#st-glow)" className="st-pulse" />
        <path d="M60 22 L84 62 H36 Z" fill="url(#st-fir)" />
        <path d="M60 40 L94 92 H26 Z" fill="url(#st-fir)" />
        <path d="M60 62 L104 124 H16 Z" fill="url(#st-fir)" />
        <path d="M39 58 Q60 70 81 56 M30 88 Q60 104 90 86 M22 120 Q60 138 98 118" fill="none" stroke="url(#st-gold)" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
        <rect x="54" y="124" width="12" height="12" rx="2" fill="#5b3a24" />
        <path d="M60 4 l3.1 6.6 7.2 .9 -5.3 5 1.4 7.1 -6.4 -3.5 -6.4 3.5 1.4 -7.1 -5.3 -5 7.2 -.9 Z" fill="url(#st-gold)" />
        {LIGHTS.map(([x, y, delay]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.1" fill="#f6e2a8" className="st-light" style={{ animationDelay: `${delay}s` }} />
        ))}
      </svg>
      <p className={`${serif.className} mt-3 text-[24px] leading-none text-ink`}>Happy Holidays</p>
      <div className="mt-2.5 flex items-center gap-2.5 text-[10.5px] font-medium tracking-[0.24em] text-[#a8823a] uppercase dark:text-[#e2c47a]">
        <span className="h-px w-6 bg-current opacity-50" />
        &amp; Happy New Year
        <span className="h-px w-6 bg-current opacity-50" />
      </div>
    </div>
  );
}
