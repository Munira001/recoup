"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { supabase, useSession } from "@/lib/supabaseBrowser";
import { Logo, Mark, MENU_LINKS } from "./brand";

export { ASI_ONE_URL, Logo, Mark, MENU_LINKS } from "./brand";

const q = (t: string) => `/chat?q=${encodeURIComponent(t)}`;

export const RECOVER_LINKS: [string, string, string, string][] = [
  ["Flight delays", "Up to $650 under EU261 and UK261", "/demo/plane.webp", q("My flight was delayed")],
  ["Unpaid invoices", "Interest, late fees and demand letters", "/demo/invoice.webp", q("A client hasn't paid my invoice")],
  ["Subscription refunds", "Netflix, Adobe, Spotify, Amazon and more", "/demo/card.webp", q("I was charged for a subscription after cancelling")],
];

const NAV_LINKS: [string, string][] = [
  ["How it works", "/#introducing"],
  ["Pricing", "/#pricing"],
  ["My claims", "/dashboard"],
  ["Questions", "/#faq"],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { session } = useSession();
  const account = session ? (
    <button onClick={() => supabase()?.auth.signOut()} className="text-[14px] font-medium text-black/60 hover:text-black">Sign out</button>
  ) : (
    <Link href="/signin" className="text-[14px] font-medium text-black/60 hover:text-black">Sign in</Link>
  );
  return (
    <header className="sticky top-0 z-40 rounded-t-[inherit] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between px-6">
        <Link href="/" aria-label="Recoup home"><Logo /></Link>
        <nav className="hidden items-center gap-7 md:flex">
          <div className="group relative">
            <button className="flex items-center gap-1 text-[14px] font-medium text-black/60 transition group-hover:text-black">
              What we recover <ChevronDown size={14} className="transition group-hover:rotate-180" />
            </button>
            <div className="invisible absolute top-full left-1/2 w-[320px] -translate-x-1/2 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="rounded-2xl bg-white p-2 shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_20px_40px_-16px_rgba(0,0,0,0.2)]">
                {RECOVER_LINKS.map(([label, sub, img, href]) => (
                  <Link key={label} href={href} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-black/[0.04]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="h-10 w-10 rounded-lg bg-[#f4f5f2] object-contain p-1" />
                    <span>
                      <span className="block text-[14px] font-medium text-ink">{label}</span>
                      <span className="block text-[12px] text-black/50">{sub}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {NAV_LINKS.map(([label, href]) => (
            <Link key={label} href={href} className="text-[14px] font-medium text-black/60 transition hover:text-black">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <span className="hidden md:inline">{account}</span>
          <Link href="/chat" className="inline-flex items-center gap-1.5 rounded-full bg-ink py-2 pr-4 pl-3 text-[13px] font-medium text-white transition hover:bg-emerald">
            <Mark size={14} className="text-white" />
            Launch app
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-9 w-9 place-items-center rounded-full border border-black/10 hover:bg-black/[0.03] md:hidden"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-black/[0.06] bg-white shadow-[0_24px_40px_-24px_rgba(0,0,0,0.12)] md:hidden">
          <nav className="mx-auto flex max-w-[1040px] flex-col gap-4 px-6 pt-2 pb-8">
            <span className="text-[12px] font-medium tracking-wide text-black/40 uppercase">What we recover</span>
            {RECOVER_LINKS.map(([label, , img, href]) => (
              <Link key={label} href={href} onClick={() => setOpen(false)} className="flex w-fit items-center gap-3 text-[17px] font-medium tracking-[-0.01em] text-black/85">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="h-8 w-8 rounded-md bg-[#f4f5f2] object-contain p-0.5" />
                {label}
              </Link>
            ))}
            <hr className="border-black/[0.06]" />
            {MENU_LINKS.map(([label, href]) => (
              <Link key={label} href={href} onClick={() => setOpen(false)} className="w-fit text-[17px] font-medium tracking-[-0.01em] text-black/85 hover:text-black/50">
                {label}
              </Link>
            ))}
            <span className="text-[17px]" onClick={() => setOpen(false)}>{account}</span>
          </nav>
        </div>
      )}
    </header>
  );
}
