"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo, MENU_LINKS } from "./brand";

export { ASI_ONE_URL, Logo, Mark, MENU_LINKS } from "./brand";

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <Link href="/chat" className="rounded-full border border-black/10 px-3.5 py-1.5 text-[13px] font-medium hover:bg-black/[0.03]">
            New claim
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-8 w-8 place-items-center rounded-full border border-black/10 hover:bg-black/[0.03]"
          >
            {open ? <X size={15} /> : <Menu size={15} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-black/[0.06] bg-white shadow-[0_24px_40px_-24px_rgba(0,0,0,0.12)]">
          <nav className="mx-auto flex max-w-[1040px] flex-col gap-4 px-6 pt-2 pb-8">
            {MENU_LINKS.map(([label, href]) => (
              <Link key={label} href={href} onClick={() => setOpen(false)} className="w-fit text-[17px] font-medium tracking-[-0.01em] text-black/85 hover:text-black/50">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
