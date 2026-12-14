import type { Metadata } from "next";
import Link from "next/link";
import { Logo, Mark } from "@/components/brand";
import { parseWin } from "@/lib/win";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const w = parseWin(sp);
  const q = new URLSearchParams({ a: String(w.amount), k: w.kind, s: w.recovered ? "paid" : "found" });
  const title = `${w.headline} ${w.detail}`;
  return {
    title,
    description: "Delayed flights, unpaid invoices, unwanted charges. Check what you're owed with Recoup, free.",
    openGraph: { title, images: [{ url: `/win/og?${q}`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, images: [`/win/og?${q}`] },
  };
}

export default async function Page({ searchParams }: Props) {
  const w = parseWin(await searchParams);
  return (
    <main className="grid min-h-screen place-items-center bg-stone px-5 py-10">
      <div className="w-full max-w-[460px] text-center">
        <Link href="/" className="inline-block"><Logo /></Link>
        <div className="mt-8 rounded-[32px] bg-emerald px-8 py-12 text-white shadow-[0_30px_60px_-30px_rgba(15,81,50,0.6)]">
          <div className="text-[18px] text-white/75">{w.recovered ? "Recoup got me" : "Recoup found me"}</div>
          <div className="mt-1 text-[72px] leading-none font-bold tracking-[-0.04em] text-mint">{w.usd}</div>
          <div className="mt-3 text-[18px] text-white/75">{w.detail}</div>
        </div>
        <h1 className="mt-10 text-[28px] font-semibold tracking-[-0.03em] text-ink">You might be owed money too</h1>
        <p className="mt-2 text-[15px] text-black/55">Delayed flights, unpaid invoices and charges after you cancelled. Free to check, no win no fee.</p>
        <Link href="/chat" className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink py-3 pr-5 pl-4 text-[15px] font-medium text-white transition hover:bg-emerald">
          <Mark size={18} className="text-white" />
          Check what you&apos;re owed
        </Link>
      </div>
    </main>
  );
}
