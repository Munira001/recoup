"use client";

import { ChevronDown, Menu, Plane, Receipt, Repeat, ShoppingBag, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AccountLink from "./AccountLink";
import ThemeToggle from "./ThemeToggle";
import { Logo, Mark } from "./brand";

export { ASI_ONE_URL, Logo, Mark, MENU_LINKS } from "./brand";

const q = (t: string) => `/chat?q=${encodeURIComponent(t)}`;

export const RECOVER_LINKS: [string, string, LucideIcon, string][] = [
  ["Flight delays", "EU, UK, Canada, US and worldwide rules", Plane, q("My flight was delayed")],
  ["Unpaid invoices", "Clients, Upwork, Fiverr and more", Receipt, q("A client hasn't paid my invoice")],
  ["Subscriptions", "Netflix, Adobe, Tinder, Bumble and more", Repeat, q("I was charged for a subscription after cancelling")],
  ["Orders and food", "Amazon, Jumia, eBay, Uber Eats and more", ShoppingBag, q("My online order never arrived")],
];

const HOW_LINKS: [string, string, string][] = [
  ["How it works", "Narrated video walkthrough", "/#how-it-works"],
  ["Questions", "Fees, timing, what we need from you", "/#faq"],
];

const APP_LINKS: [string, string, string][] = [
  ["New claim", "Check what you're owed in 30 seconds", "/chat"],
  ["My claims", "Track every claim until you're paid", "/dashboard"],
  ["Tracker", "Deadlines, reminders and payouts in one place", "/tracker"],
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
        <Logo />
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
          <div className="group relative">
            <Link href="/chat" className={`flex items-center gap-1 ${textLink} group-hover:text-black`}>
              Claim <ChevronDown size={14} className="transition group-hover:rotate-180" />
            </Link>
            <div className={`${dropdown} left-1/2 w-[320px] -translate-x-1/2`}>
              <div className={panel}>
                {APP_LINKS.map(([label, sub, href]) => <TextItem key={label} label={label} sub={sub} href={href} />)}
                <div className="mx-3 mt-2 mb-1 border-t border-black/[0.06] pt-3 text-[11px] font-medium tracking-wide text-black/40 uppercase">What we recover</div>
                {RECOVER_LINKS.map(([label, sub, Icon, href]) => (
                  <Link key={label} href={href} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-black/[0.04]">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#f4f4f1] text-emerald"><Icon size={18} strokeWidth={1.6} /></span>
                    <span>
                      <span className="block text-[14px] font-medium text-ink">{label}</span>
                      <span className="block text-[12px] text-black/50">{sub}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>
        <div className="flex items-center gap-2.5 md:gap-4">
          <Link href="/signin" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-ink py-2 pr-4 pl-3 text-[13px] font-medium text-white transition hover:bg-emerald">
            <Mark size={14} className="text-white" />
            Launch app
          </Link>
          <ThemeToggle />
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
            <span className="text-[12px] font-medium tracking-wide text-black/40 uppercase">Claim</span>
            {APP_LINKS.map(([label, , href]) => (
              <Link key={label} href={href} onClick={close} className="w-fit text-[17px] font-medium tracking-[-0.01em] text-black/85 hover:text-black/50">
                {label}
              </Link>
            ))}
            {RECOVER_LINKS.map(([label, , Icon, href]) => (
              <Link key={label} href={href} onClick={close} className="flex w-fit items-center gap-3 text-[17px] font-medium tracking-[-0.01em] text-black/85">
                <span className="grid h-8 w-8 place-items-center rounded-md bg-[#f4f4f1] text-emerald"><Icon size={16} strokeWidth={1.6} /></span>
                {label}
              </Link>
            ))}
            <hr className="border-black/[0.06]" />
            <span className="text-[12px] font-medium tracking-wide text-black/40 uppercase">Launch app</span>
            <span onClick={close}>
              <AccountLink label="Sign in or create account" className="w-fit text-[17px] font-medium tracking-[-0.01em] text-emerald" />
            </span>
          </nav>
        </div>
      )}
    </header>
  );
}
