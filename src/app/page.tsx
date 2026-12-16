import { ArrowRight, Check, Plane, Receipt, Repeat, ShoppingBag } from "lucide-react";
import Link from "next/link";
import CheckBox from "@/components/CheckBox";
import { ASI_ONE_URL, Mark, MENU_LINKS } from "@/components/brand";
import Nav from "@/components/Nav";
import BrandLogo from "@/components/BrandLogo";
import PhoneDemo from "@/components/PhoneDemo";
import StatsStrip from "@/components/StatsStrip";
import SeasonalTree from "@/components/SeasonalTree";

const FAQ: [string, string][] = [
  ["Is it really free to check?", "Yes. Checking a claim, seeing the amount and getting the drafted letter costs nothing. Recoup only charges 20% of what you actually recover."],
  ["Is Recoup a law firm?", "No. Recoup applies the published rules (EU261, UK261, Canada's APPR, US DOT rules, the Montreal Convention, late-payment law and merchant refund policies) and drafts letters you send in your own name. You stay in control of every step."],
  ["Which flights qualify?", "Fixed compensation: flights out of the EU or UK (or into them on an EU or UK airline) that arrived 3+ hours late or were cancelled at short notice, flights to, from or within Canada, and late-notice cancellations in India. Refunds: US and Indian flights that were cancelled or badly delayed. Costs back: most other international flights, under the Montreal Convention."],
  ["What else can it claim besides flights?", "Subscriptions charged after you cancelled, renewals and trials, missing or damaged orders, food delivery, unpaid invoices and freelance work, and dating apps. Describe what happened and Recoup finds the rule that applies."],
  ["Who sends the claim?", "You do, in your own name. Recoup writes the letter, tells you where to file it and reminds you to follow up. Sending it for you is coming soon."],
  ["How long until I get paid?", "Merchant refunds often arrive within days; airlines and late payers can take a few weeks. If they stall, Recoup gives you the next step: a reminder, the regulator, a chargeback or small claims."],
  ["What do you do with my data?", "Only what the claim needs: flight number, invoice details or the charge. Nothing is sold or shared. Claims stay on your device, or in your account if you sign in."],
];

const BUILT_WITH = [
  ["Fetch.ai", "https://fetch.ai", "/brands/fetchai.svg", "h-[15px]"],
  ["Shelled", "https://shelled.ai", "/brands/shelled.png", "h-[18px]"],
  ["Luxor", "https://luxor.ai", "/brands/luxor.svg", "h-[17px]"],
] as const;

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <Link href="/chat" className="block py-2.5 text-center text-[13px] font-medium text-black/80">
        <span className="underline underline-offset-2">Check your flight, invoice or refund free in 30 seconds</span> →
      </Link>

      <div className="relative z-10 rounded-b-[44px] bg-white shadow-[0_1px_0_rgba(0,0,0,0.04)]">
        <Nav />
        <section className="mx-auto grid min-h-[calc(100svh-104px)] max-w-[1040px] items-center gap-14 px-6 py-12 md:grid-cols-2 md:gap-6 md:py-6">
          <div className="flex flex-col items-center text-center">
            <SeasonalTree />
            <h1 className=" text-[44px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-ink md:text-[52px]">
              Get back the money you&apos;re owed
            </h1>
            <Link href="/chat" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink py-3 pr-5 pl-4 text-[15px] font-medium text-white transition hover:bg-emerald">
              <Mark size={18} className="text-white" />
              Check what you&apos;re owed
            </Link>
            <p className="mt-4 text-[13px] text-black/40">Free to check · No win, no fee</p>
          </div>
          <div className="flex justify-center">
            <PhoneDemo />
          </div>
        </section>

        <section aria-label="Built with" className="mx-auto max-w-[880px] px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-y border-black/[0.06] py-5">
            <span className="text-[12px] text-black/40">Built with</span>
            {BUILT_WITH.map(([name, href, src, size]) => (
              <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="flex items-center gap-1.5 opacity-50 transition hover:opacity-100">
                <img src={src} alt={`${name} logo`} draggable={false} className={`w-auto brightness-0 dark:invert ${size}`} />
                {name === "Shelled" && <span className="text-[15px] font-semibold tracking-[-0.02em] text-black">Shelled</span>}
              </a>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-[880px] scroll-mt-20 px-6 pt-16">
          <h2 className="text-center text-[28px] font-semibold tracking-[-0.03em] text-ink">See how it works</h2>
          <p className="mx-auto mt-2 max-w-[520px] text-center text-[15px] text-black/50">The real app, from one sentence to a filed claim.</p>
          <div className="mt-6 overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[0_24px_60px_-30px_rgba(0,0,0,0.25)]">
            <video
              src="/demo/how-it-works.mp4"
              poster="/demo/how-it-works-poster.webp"
              controls
              playsInline
              preload="metadata"
              className="block aspect-[8/5] w-full bg-white"
            />
          </div>
          <ol className="mt-6 grid gap-3 text-[14px] leading-snug text-black/70 sm:grid-cols-2 md:grid-cols-4">
            {[
              ["Tell it", "Describe what happened in your own words."],
              ["It checks", "Live flight data, your invoice or the merchant's policy, plus the law that applies."],
              ["It writes", "A claim letter citing the exact law, ready to send."],
              ["It follows up", "Reminders, then the regulator, chargeback or court step until you're paid."],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-xl border border-black/[0.06] bg-white p-4">
                <span className="text-[12px] font-semibold text-emerald">{i + 1}</span>
                <p className="mt-1 font-medium text-ink">{t}</p>
                <p className="mt-1 text-black/55">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="introducing" className="mx-auto max-w-[960px] scroll-mt-20 px-6 pt-24">
          <div className="mx-auto max-w-[560px]"><StatsStrip /></div>
          <h2 className="text-center text-[28px] font-semibold tracking-[-0.03em] text-ink">What Recoup recovers</h2>
          <p className="mx-auto mt-2 max-w-[480px] text-center text-[15px] text-black/50">Any company, in any country. These are the most common.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <Category n={1} title="Delayed and cancelled flights" line="EU261, UK261, Canada, US, India and the Montreal Convention." icon={Plane} example={["Ryanair", "FR1234 · Dublin to Barcelona · 4h 12m late", "$270"]} brands={["Lufthansa", "Emirates", "Qatar Airways", "Air Canada", "United Airlines", "Turkish Airlines"]} />
            <Category n={2} title="Unpaid invoices and freelance work" line="Statutory interest, late fees and platform escrow rules." icon={Receipt} example={["Northwind Studio", "£1,800 invoice · 45 days overdue", "$2,410"]} brands={["Upwork", "Fiverr", "Freelancer.com", "Toptal"]} />
            <Category n={3} title="Subscriptions and dating apps" line="Charged after cancelling, renewals and trials." icon={Repeat} example={["Adobe", "Creative Cloud · charged after cancelling", "$59.99"]} brands={["Netflix", "Spotify", "Apple", "ChatGPT", "Tinder", "LinkedIn"]} />
            <Category n={4} title="Online orders and food delivery" line="Missing, damaged or wrong items, through buyer protection." icon={ShoppingBag} example={["Jumia", "Order never arrived · ₦45,000", "$29"]} brands={["eBay", "Etsy", "Uber Eats", "DoorDash", "Deliveroo", "Zomato"]} />
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-[560px] scroll-mt-20 px-6 pt-24">
          <h2 className="text-center text-[28px] font-semibold tracking-[-0.03em] text-ink">Pricing</h2>
          <div className="mt-8 rounded-3xl border border-black/[0.07] bg-white p-8 text-center shadow-[0_24px_60px_-36px_rgba(15,81,50,0.35)]">
            <div className="text-[56px] leading-none font-semibold tracking-[-0.04em] text-ink">20%</div>
            <p className="mt-2 text-[15px] text-black/55">only when you get paid</p>
            <ul className="mx-auto mt-7 max-w-[300px] space-y-3 text-left text-[14.5px] text-black/75">
              {["Free to check and draft your claim", "No win, no fee", "Paid straight to you: Recoup never holds your money"].map((t) => (
                <li key={t} className="flex gap-3">
                  <Check size={16} strokeWidth={2.2} className="mt-0.5 shrink-0 text-emerald" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/chat" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[15px] font-medium text-white transition hover:bg-emerald">
              Check what you&apos;re owed <ArrowRight size={15} />
            </Link>
            <p className="mt-4 text-[13px] text-black/45">
              Also on <a href={ASI_ONE_URL} target="_blank" rel="noreferrer" className="font-medium text-black/70 underline-offset-2 hover:underline">ASI:One</a>, with the same claim cards and tracking.
            </p>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-[640px] scroll-mt-20 px-6 pt-24 pb-24">
          <h2 className="text-center text-[28px] font-semibold tracking-[-0.03em] text-ink">Questions</h2>
          <div className="mt-6 divide-y divide-black/[0.07] text-[16px]">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-ink">
                  {q}
                  <span className="text-black/30 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[15px] leading-[1.6] text-black/60">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="px-6 pb-24 text-center">
          <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">Check what you&apos;re owed</h2>
          <CheckBox />
        </section>
      </div>

      <footer className="relative -mt-10 overflow-hidden bg-stone pt-0">
        <div aria-hidden className="pointer-events-none -mt-[0.18em] text-center text-[clamp(120px,24vw,320px)] leading-[0.95] font-semibold tracking-[-0.06em] text-[#dfe6dd] select-none">
          Recoup
        </div>
        <div className="mx-auto flex max-w-[560px] flex-wrap justify-between gap-10 px-6 pt-8 pb-14">
          <div className="flex flex-col gap-6">
            <Mark size={26} />
            <span className="text-[13px] text-black/70">© 2026 Recoup · <a href="https://fetch.ai" target="_blank" rel="noreferrer" className="hover:text-black">Powered by Fetch.ai</a></span>
            <span className="max-w-[240px] text-[11px] leading-snug text-black/40">Brand names and logos belong to their owners. Recoup is not affiliated with them.</span>
          </div>
          <div className="grid grid-cols-2 gap-x-14 gap-y-4 text-[13px] text-black/60">
            {MENU_LINKS.map(([l, h]) => (
              <Link key={l} href={h} className="hover:text-black">{l}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function Category({ n, title, line, icon: Icon, example, brands }: { n: number; title: string; line: string; icon: typeof Plane; example: [string, string, string]; brands: string[] }) {
  const [who, what, amount] = example;
  return (
    <Link
      href={`/chat?q=${encodeURIComponent(["", "My flight was delayed 4 hours", "A client hasn't paid my invoice", "I was charged after cancelling a subscription", "My online order never arrived"][n])}`}
      className="group flex min-w-0 flex-col rounded-3xl border border-black/[0.07] bg-white p-6 transition hover:border-emerald/30 hover:shadow-[0_24px_60px_-36px_rgba(15,81,50,0.35)]"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint/20 text-emerald">
        <Icon size={18} strokeWidth={1.8} />
      </span>
      <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-ink">{title}</h3>
      <p className="mt-1 text-[14px] text-black/50">{line}</p>
      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#f6f7f5] p-3 pr-4">
        <span className="keep-light grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white ring-1 ring-black/[0.06]">
          <BrandLogo name={who} className="h-[52%] w-[52%]" />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[14px] font-semibold text-ink">{who}</span>
          <span className="block truncate text-[12px] text-black/50">{what}</span>
        </span>
        <span className="text-right leading-tight">
          <span className="block text-[17px] font-semibold tracking-[-0.02em] text-emerald">{amount}</span>
          <span className="block text-[11px] text-black/40">owed</span>
        </span>
      </div>
      <div className="mt-auto flex items-center justify-between pt-5">
        <div className="flex -space-x-1.5">
          {brands.map((b) => (
            <span key={b} title={b} className="keep-light grid h-8 w-8 place-items-center rounded-full bg-white ring-2 ring-[var(--sheet,#fff)] shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
              <BrandLogo name={b} className="h-[55%] w-[55%]" />
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-emerald">
          Try it <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
