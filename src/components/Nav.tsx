import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-1.5 text-lg font-semibold tracking-tight">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald text-[11px] font-bold text-mint">R</span>
      recoup
    </Link>
  );
}

export default function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/[0.04] bg-paper/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-black/60 md:flex">
          <Link href="/#how" className="hover:text-black">How it works</Link>
          <Link href="/#pricing" className="hover:text-black">Pricing</Link>
          <Link href="/#faq" className="hover:text-black">FAQ</Link>
          <Link href="/dashboard" className="hover:text-black">My claims</Link>
        </nav>
        <Link href="/chat" className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald">
          Check what you&apos;re owed
        </Link>
      </div>
    </header>
  );
}
