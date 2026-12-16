"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const INK = "#1a1a1a";
const SKIN = "#b9784f";
const HAIR = "#1f1712";
const TOP = "#e07a4f";
const DENIM = "#2c3e66";
const MINT = "#3ddc97";
const AMBER = "#f2b544";
const PAPER = "#fffdf8";
const FONT = "var(--font-inter), Inter, system-ui, sans-serif";

const line = { stroke: INK, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Gate() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden>
      <line x1="20" y1="266" x2="380" y2="266" {...line} strokeOpacity={0.25} />
      <rect x="30" y="18" width="222" height="74" rx="8" fill={INK} />
      <text x="46" y="38" fill="#8b9490" fontSize="9" letterSpacing="1.5" fontFamily={FONT}>DEPARTURES</text>
      <g fontFamily={FONT} fontSize="12" fontWeight="600">
        <text x="46" y="60" fill={PAPER}>FR1234</text>
        <text x="100" y="60" fill={PAPER}>BARCELONA</text>
        <text x="184" y="60" fill={AMBER}>DELAYED</text>
        <text x="46" y="80" fill="#66706c">EI0154</text>
        <text x="100" y="80" fill="#66706c">LONDON</text>
        <text x="184" y="80" fill={MINT} fillOpacity={0.7}>ON TIME</text>
      </g>
      <rect x="276" y="18" width="96" height="110" rx="10" fill="#dfe9f3" {...line} />
      <path d="M296 84 l34 -14 l8 -14 h5 l-3 12 l14 -6 l4 -6 h4 l-2 9 l-4 4 l-58 20 z" fill={INK} fillOpacity={0.75} />
      <g transform="translate(-26 14)">
        <rect x="56" y="206" width="172" height="11" rx="4" fill={INK} />
        <path d="M72 217 v35 M212 217 v35" {...line} strokeWidth={4} />
        <rect x="236" y="178" width="42" height="64" rx="7" fill={AMBER} {...line} />
        <path d="M248 178 v-12 h18 v12" fill="none" {...line} />
        <path d="M244 196 h26 M244 210 h26" {...line} strokeOpacity={0.4} />
        <circle cx="245" cy="247" r="4" fill={INK} /><circle cx="269" cy="247" r="4" fill={INK} />
        <path d="M116 200 h56 a8 8 0 0 1 8 8 v38 h-15 v-31 h-49 z" fill={DENIM} {...line} />
        <rect x="160" y="243" width="26" height="8" rx="3" fill={INK} />
        <path d="M110 206 C106 176 112 151 128 146 h20 c16 5 20 30 16 60 z" fill={TOP} {...line} />
        <rect x="133" y="134" width="11" height="14" fill={SKIN} />
        <circle cx="136" cy="113" r="19" fill={HAIR} />
        <circle cx="122" cy="98" r="8" fill={HAIR} />
        <circle cx="140" cy="122" r="15" fill={SKIN} {...line} />
        <path d="M128 112 c4 -10 18 -12 26 -4" fill={HAIR} />
        <path d="M144 124 q3 2 6 0" {...line} strokeWidth={1.6} />
        <path d="M156 154 Q166 182 176 170" fill="none" stroke={TOP} strokeWidth="10" strokeLinecap="round" />
        <g transform="rotate(-14 178 160)">
          <rect x="171" y="147" width="13" height="22" rx="3" fill={INK} />
          <rect x="173" y="150" width="9" height="14" rx="1.5" fill={MINT} fillOpacity={0.85} />
        </g>
        <circle cx="177" cy="169" r="5" fill={SKIN} />
      </g>
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden>
      <path d="M64 236 Q150 30 262 96" fill="none" {...line} strokeDasharray="3 8" strokeOpacity={0.55} />
      <circle cx="64" cy="236" r="7" fill={PAPER} {...line} />
      <circle cx="262" cy="96" r="7" fill={MINT} {...line} />
      <text x="34" y="264" fontFamily={FONT} fontSize="12" fontWeight="600" fill={INK}>DUB</text>
      <text x="250" y="124" fontFamily={FONT} fontSize="12" fontWeight="600" fill={INK}>BCN</text>
      <g transform="translate(160 104) rotate(-4)">
        <path d="M-26 0 c0 -5 6 -7 14 -7 h30 c8 0 14 3 14 7 s-6 7 -14 7 h-30 c-8 0 -14 -2 -14 -7z" fill={PAPER} {...line} />
        <path d="M-4 -6 l-12 -22 h8 l20 22 M-4 6 l-12 20 h8 l20 -20 M-22 -4 l-8 -12 h6 l10 10" fill={PAPER} {...line} />
      </g>
      <rect x="30" y="30" width="92" height="56" rx="8" fill={PAPER} {...line} />
      <text x="44" y="54" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>EU261</text>
      <text x="44" y="74" fontFamily={FONT} fontSize="11" fill="#6b6b70">Article 7</text>
      <circle cx="334" cy="56" r="30" fill={AMBER} {...line} />
      <path d="M334 56 v-17 M334 56 l12 7" {...line} strokeWidth={3} />
      <text x="296" y="62" textAnchor="end" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>+4h 0m</text>
      <circle cx="176" cy="196" r="44" fill="#ffffff" fillOpacity={0.8} stroke={INK} strokeWidth="7" />
      <path d="M208 228 l26 26" stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <text x="176" y="192" textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="700" fill={INK}>€250</text>
      <text x="176" y="210" textAnchor="middle" fontFamily={FONT} fontSize="10" fill="#6b6b70">1,485 km</text>
    </svg>
  );
}

function Write() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden>
      <rect x="196" y="116" width="160" height="108" rx="8" fill={AMBER} {...line} />
      <path d="M196 120 L276 178 L356 120" fill="none" {...line} />
      <g transform="rotate(-5 156 156)">
        <rect x="72" y="44" width="172" height="216" rx="8" fill={PAPER} {...line} />
        <text x="90" y="74" fontFamily={FONT} fontSize="10" fontWeight="700" fill={INK}>Compensation claim · FR1234</text>
        <text x="90" y="96" fontFamily={FONT} fontSize="9" fill="#6b6b70">Dear Customer Relations team,</text>
        {[112, 126, 140, 172, 186].map((y, i) => (
          <line key={y} x1="90" y1={y} x2={i % 2 ? 196 : 222} y2={y} {...line} strokeWidth={5} strokeOpacity={0.12} />
        ))}
        <rect x="88" y="150" width="120" height="14" rx="4" fill={MINT} fillOpacity={0.35} />
        <text x="94" y="161" fontFamily={FONT} fontSize="9" fontWeight="700" fill={INK}>€250 under EU261 Art. 7</text>
        <path d="M92 226 c10 -12 16 8 26 -4 s14 6 22 -2" fill="none" {...line} />
      </g>
      <circle cx="226" cy="236" r="22" fill={MINT} {...line} />
      <path d="M216 236 l7 7 l13 -14" fill="none" {...line} strokeWidth={3} />
      <g transform="rotate(-50 300 60)">
        <rect x="292" y="10" width="16" height="92" rx="4" fill={INK} />
        <rect x="292" y="10" width="16" height="22" rx="4" fill={TOP} />
        <path d="M292 102 h16 l-8 20 z" fill={PAPER} {...line} />
      </g>
    </svg>
  );
}

function Follow() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden>
      <rect x="54" y="56" width="190" height="190" rx="12" fill={PAPER} {...line} />
      <path d="M54 92 v-24 a12 12 0 0 1 12 -12 h166 a12 12 0 0 1 12 12 v24 z" fill={TOP} {...line} />
      <path d="M96 46 v20 M202 46 v20" {...line} strokeWidth={5} />
      <text x="72" y="81" fontFamily={FONT} fontSize="12" fontWeight="700" fill={PAPER}>DECEMBER</text>
      {Array.from({ length: 20 }, (_, i) => {
        const cx = 80 + (i % 5) * 34, cy = 116 + Math.floor(i / 5) * 32;
        return i === 13
          ? <g key={i}><circle cx={cx} cy={cy} r="14" fill={MINT} {...line} /><text x={cx} y={cy + 4} textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill={INK}>14</text></g>
          : <circle key={i} cx={cx} cy={cy} r="3" fill={INK} fillOpacity={i < 13 ? 0.35 : 0.12} />;
      })}
      <g transform="translate(312 64)">
        <path d="M-26 22 c4 -4 6 -10 6 -24 c0 -14 9 -24 20 -24 s20 10 20 24 c0 14 2 20 6 24 z" fill={AMBER} {...line} />
        <path d="M-7 28 a7 7 0 0 0 14 0" fill="none" {...line} />
        <path d="M-40 -18 q-6 10 0 20 M40 -18 q6 10 0 20" fill="none" {...line} strokeOpacity={0.5} />
      </g>
    </svg>
  );
}

function Paid() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden>
      <line x1="20" y1="256" x2="380" y2="256" {...line} strokeOpacity={0.25} />
      <path d="M128 188 h18 v62 h-18 z M152 188 h18 v62 h-18 z" fill={DENIM} {...line} />
      <rect x="120" y="248" width="28" height="8" rx="3" fill={INK} /><rect x="150" y="248" width="28" height="8" rx="3" fill={INK} />
      <path d="M122 192 C118 150 124 126 140 122 h18 c16 4 22 28 18 70 z" fill={TOP} {...line} />
      <path d="M126 134 Q112 160 118 186" fill="none" stroke={TOP} strokeWidth="10" strokeLinecap="round" />
      <circle cx="119" cy="190" r="5" fill={SKIN} />
      <path d="M170 132 Q190 118 196 92" fill="none" stroke={TOP} strokeWidth="10" strokeLinecap="round" />
      <rect x="143" y="108" width="11" height="16" fill={SKIN} />
      <circle cx="146" cy="88" r="19" fill={HAIR} />
      <circle cx="132" cy="72" r="8" fill={HAIR} />
      <circle cx="150" cy="96" r="15" fill={SKIN} {...line} />
      <path d="M138 86 c4 -10 18 -12 26 -4" fill={HAIR} />
      <path d="M146 101 q5 5 10 0" fill="none" {...line} strokeWidth={1.6} />
      <rect x="190" y="62" width="15" height="26" rx="3" fill={INK} />
      <rect x="192" y="65" width="11" height="18" rx="1.5" fill={MINT} />
      <circle cx="197" cy="90" r="5" fill={SKIN} />
      <rect x="216" y="28" width="158" height="62" rx="14" fill={PAPER} {...line} />
      <circle cx="242" cy="59" r="13" fill={MINT} {...line} />
      <path d="M236 59 l4 4 l8 -8" fill="none" {...line} strokeWidth={2.4} />
      <text x="264" y="56" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>€250 received</text>
      <text x="264" y="74" fontFamily={FONT} fontSize="10" fill="#6b6b70">Ryanair · FR1234</text>
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx="64" cy={246 - i * 9} rx="22" ry="7" fill={AMBER} {...line} />)}
      {[0, 1].map((i) => <ellipse key={i} cx="232" cy={246 - i * 9} rx="22" ry="7" fill={AMBER} {...line} />)}
    </svg>
  );
}

type Step = { title: string; body: string; inside: string[]; art: ReactNode; screen: string; alt: string };

const STEPS: Step[] = [
  { title: "She tells Recoup what happened", body: "Amara's Ryanair flight from Dublin landed 4 hours late. She types one sentence, in her own words.", inside: ["Her sentence", "ASI:One reads it", "Flight claim · FR1234"], art: <Gate />, screen: "/story/tell.webp", alt: "Recoup chat with the sentence typed" },
  { title: "Recoup checks the flight and the law", body: "It pulls the real flight record, measures the delay and distance, and finds the rule that applies.", inside: ["Live flight record", "4 h late · 1,485 km", "EU261 Art. 7", "€250"], art: <Check />, screen: "/story/check.webp", alt: "Claim card: You're owed $270" },
  { title: "Her claim letter is ready", body: "A formal letter in her name that cites the regulation, with where to send it and a claim pack PDF.", inside: ["Letter Writer agent", "Luxor sandbox", "Claim pack PDF"], art: <Write />, screen: "/story/write.webp", alt: "Claim letter with filing options" },
  { title: "Recoup keeps track", body: "No reply from Ryanair in 14 days? Recoup reminds her and drafts the escalation to the regulator.", inside: ["Filed", "Reminder on day 14", "Regulator letter"], art: <Follow />, screen: "/story/follow.webp", alt: "Recoup confirming it will remind her" },
  { title: "She gets paid", body: "€250 arrives. She taps “I got paid”, Recoup takes its 20% only now, and the claim closes.", inside: ["€250 recovered", "20% fee", "€200 to Amara"], art: <Paid />, screen: "/story/paid.webp", alt: "Recovery tracker showing €250 recovered" },
];

function StepRow({ step, i }: { step: Step; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const flip = i % 2 === 1;
  return (
    <li ref={ref} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className={`relative pb-6 pr-10 transition duration-700 ease-out motion-reduce:transition-none ${flip ? "md:order-2" : ""} ${shown ? "opacity-100" : "translate-y-4 opacity-0"}`}>
        <div className="aspect-[4/3] overflow-hidden rounded-[28px] border border-[#1a1a1a]/[0.06] bg-[#f4efe6]">{step.art}</div>
        <div className={`absolute bottom-0 right-0 w-[34%] min-w-[120px] max-w-[170px] rounded-[24px] bg-[#111] p-[5px] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.45)] transition delay-300 duration-700 ease-[cubic-bezier(.2,.9,.3,1.2)] motion-reduce:transition-none ${shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-8 scale-90 opacity-0"}`}>
          <div className="aspect-[390/600] overflow-hidden rounded-[20px] bg-white">
            <img src={step.screen} alt={step.alt} loading="lazy" draggable={false} className="block w-full" />
          </div>
        </div>
      </div>
      <div className={flip ? "md:order-1" : ""}>
        <span className="text-[12px] font-semibold tabular-nums text-emerald">0{i + 1}</span>
        <h3 className="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">{step.title}</h3>
        <p className="mt-2 max-w-[400px] text-[15px] leading-relaxed text-black/55">{step.body}</p>
        <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.12em] text-black/35">Inside Recoup</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[12.5px] text-black/70">
          {step.inside.map((s, k) => (
            <span key={s} className="flex items-center gap-1.5">
              {k > 0 && <span aria-hidden className="h-px w-4 bg-black/20" />}
              <span className="rounded-full border border-black/[0.08] px-2.5 py-1">{s}</span>
            </span>
          ))}
        </div>
      </div>
    </li>
  );
}

export default function HowItWorksStory() {
  return <ol className="mt-12 space-y-16 md:space-y-20">{STEPS.map((s, i) => <StepRow key={s.title} step={s} i={i} />)}</ol>;
}
