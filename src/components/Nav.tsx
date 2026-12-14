"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AccountLink from "./AccountLink";
import { Logo, Mark } from "./brand";

export { ASI_ONE_URL, Logo, Mark, MENU_LINKS } from "./brand";

const q = (t: string) => `/chat?q=${encodeURIComponent(t)}`;

export const RECOVER_LINKS: [string, string, string, string][] = [
  ["Flight delays", "Up to $650 under EU261 and UK261", "/demo/plane.webp", q("My flight was delayed")],
  ["Unpaid invoices", "Interest, late fees and demand letters", "/demo/invoice.webp", q("A client hasn't paid my invoice")],
  ["Subscription refunds", "Netflix, Adobe, Spotify, Amazon and more", "/demo/card.webp", q("I was charged for a subscription after cancelling")],
];

const HOW_LINKS: [string, string, string][] = [
  ["How it works", "From one sentence to money back", "/#introducing"],
  ["Questions", "Fees, timing, what we need from you", "/#faq"],
];

const APP_LINKS: [string, string, string][] = [
  ["New claim", "Check what you're owed in 30 seconds", "/chat"],
  ["My claims", "Track every claim until you're paid", "/dashboard"],
];

const panel = "rounded-2xl bg-white p-2 shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_20px_40px_-16px_rgba(0,0,0,0.2)]";
const dropdown = "invisible absolute top-full pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100";
const textLink = "text-[14px] font-medium text-black/60 transition hover:text-black";

function TextItem({ label, sub, href }: { label: string; sub: string; href: string }) {
  return (
    <Link href={href} className="block rounded-xl px-3 py-2.5 hover:bg-black/[0.04]">
      <span className="block text-[14px] font-medium text-ink">{label}</span>
      <span className="block text-[12px] text-black/50">{sub}</span>
    </Link>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="sticky top-0 z-50 rounded-t-[inherit] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between px-6">
        <Link href="/" aria-label="Recoup home"><Logo /></Link>
        <nav className="hidden items-center gap-8 md:flex">
          <div className="group relative">
            <Link href="/#introducing" className={`flex items-center gap-1 ${textLink} group-hover:text-black`}>
              How it works <ChevronDown size={14} className="transition group-hover:rotate-180" />
            </Link>
            <div className={`${dropdown} left-1/2 w-[280px] -translate-x-1/2`}>
              <div className={panel}>
                {HOW_LINKS.map(([label, sub, href]) => <TextItem key={label} label={label} sub={sub} href={href} />)}
              </div>
            </div>
          </div>
          <Link href="/#pricing" className={textLink}>Pricing</Link>
        </nav>
        <div className="flex items-center gap-4">
          <div className="group relative">
            <Link href="/chat" className="inline-flex items-center gap-1.5 rounded-full bg-ink py-2 pr-3.5 pl-3 text-[13px] font-medium text-white transition hover:bg-emerald">
              <Mark size={14} className="text-white" />
              Launch app
              <ChevronDown size={13} className="hidden opacity-70 transition group-hover:rotate-180 md:block" />
            </Link>
            <div className={`${dropdown} right-0 hidden w-[320px] md:block`}>
              <div className={panel}>
                {APP_LINKS.map(([label, sub, href]) => <TextItem key={label} label={label} sub={sub} href={href} />)}
                <AccountLink label="Sign in or create account" className="block w-full rounded-xl px-3 py-2.5 text-left text-[14px] font-medium text-emerald hover:bg-black/[0.04]" />
                <div className="mx-3 mt-2 mb-1 border-t border-black/[0.06] pt-3 text-[11px] font-medium tracking-wide text-black/40 uppercase">What we recover</div>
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
        <div className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-black/[0.06] bg-white shadow-[0_24px_40px_-24px_rgba(0,0,0,0.12)] md:hidden">
          <nav className="mx-auto flex max-w-[1040px] flex-col gap-4 px-6 pt-2 pb-8">
            {[...HOW_LINKS.map(([l, , h]) => [l, h]), ["Pricing", "/#pricing"]].map(([label, href]) => (
              <Link key={label} href={href} onClick={close} className="w-fit text-[17px] font-medium tracking-[-0.01em] text-black/85 hover:text-black/50">
                {label}
              </Link>
            ))}
            <hr className="border-black/[0.06]" />
            <span className="text-[12px] font-medium tracking-wide text-black/40 uppercase">App</span>
            {APP_LINKS.map(([label, , href]) => (
              <Link key={label} href={href} onClick={close} className="w-fit text-[17px] font-medium tracking-[-0.01em] text-black/85 hover:text-black/50">
                {label}
              </Link>
            ))}
            <span onClick={close}>
              <AccountLink label="Sign in or create account" className="w-fit text-[17px] font-medium tracking-[-0.01em] text-emerald" />
            </span>
            <span className="pt-2 text-[12px] font-medium tracking-wide text-black/40 uppercase">What we recover</span>
            {RECOVER_LINKS.map(([label, , img, href]) => (
              <Link key={label} href={href} onClick={close} className="flex w-fit items-center gap-3 text-[17px] font-medium tracking-[-0.01em] text-black/85">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="h-8 w-8 rounded-md bg-[#f4f5f2] object-contain p-0.5" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
