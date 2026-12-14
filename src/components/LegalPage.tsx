import Link from "next/link";
import { Logo } from "@/components/brand";

export default function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: [string, string[]][] }) {
  return (
    <main className="min-h-screen bg-stone px-3 py-3">
      <div className="mx-auto max-w-[1180px] rounded-[28px] bg-white">
        <header className="flex items-center justify-between px-6 py-5">
          <Link href="/"><Logo /></Link>
          <Link href="/chat" className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white">Check what you&apos;re owed</Link>
        </header>
        <article className="mx-auto max-w-[620px] px-6 pt-8 pb-24 text-[15.5px] leading-[1.7] text-black/75">
          <h1 className="text-[34px] font-semibold tracking-[-0.03em] text-ink">{title}</h1>
          <p className="mt-2 text-[13px] text-black/45">Last updated {updated}</p>
          {sections.map(([h, ps]) => (
            <section key={h} className="mt-10">
              <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-ink">{h}</h2>
              {ps.map((p) => <p key={p.slice(0, 40)} className="mt-3">{p}</p>)}
            </section>
          ))}
          <p className="mt-12 text-[14px]">Questions? Email <a className="underline underline-offset-2" href="mailto:muniramoh1256@gmail.com">muniramoh1256@gmail.com</a>.</p>
        </article>
      </div>
    </main>
  );
}
