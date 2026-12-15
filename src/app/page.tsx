import { ArrowRight, Plane, Receipt, Repeat, ShoppingBag } from "lucide-react";
import Link from "next/link";
import CheckBox from "@/components/CheckBox";
import { ASI_ONE_URL, Mark, MENU_LINKS } from "@/components/brand";
import Nav from "@/components/Nav";
import BrandLogo from "@/components/BrandLogo";
import PhoneDemo from "@/components/PhoneDemo";
import StatsStrip from "@/components/StatsStrip";
import AgentTeam from "@/components/AgentTeam";

const FAQ: [string, string][] = [
  ["Is it really free to check?", "Yes. Checking a claim, seeing the amount and getting the drafted letter costs nothing. Recoup only charges 20% of what you actually recover."],
  ["Is Recoup a law firm?", "No. Recoup applies the published rules (EU261, UK261, Canada's APPR, US DOT rules, the Montreal Convention, late-payment law and merchant refund policies) and drafts letters you send in your own name. You stay in control of every step."],
  ["Which flights qualify?", "Fixed compensation: flights out of the EU or UK (or into them on an EU or UK airline) that arrived 3+ hours late or were cancelled at short notice, flights to, from or within Canada, and late-notice cancellations in India. Refunds: US and Indian flights that were cancelled or badly delayed. Costs back: most other international flights, under the Montreal Convention."],
  ["What do you do with my data?", "Only what the claim needs: flight number, invoice details or the charge. Nothing is sold or shared. Claims stay on your device until accounts launch."],
];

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

        <section id="how-it-works" className="mx-auto max-w-[880px] scroll-mt-20 px-6 pt-16">
          <h2 className="text-center text-[28px] font-semibold tracking-[-0.03em] text-ink">See how it works</h2>
          <p className="mx-auto mt-2 max-w-[520px] text-center text-[15px] text-black/50">
            A narrated walkthrough of the real app, from one sentence to a claim. Can&apos;t play video? <a href="#how-it-works-text" className="text-emerald underline-offset-2 hover:underline">Read the steps instead</a>.
          </p>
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

          <div id="how-it-works-text" className="mt-10 scroll-mt-20 rounded-2xl border border-black/[0.06] bg-white p-6 text-[15px] leading-[1.6] text-black/75 md:p-8">
            <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">Prefer to read? How it works, step by step</h3>
            <ol className="mt-4 list-decimal space-y-3 pl-5 marker:font-semibold marker:text-emerald">
              <li>
                <span className="font-medium text-ink">Tell Recoup what happened.</span> Open the app and type one sentence in your own words. Add the
                company, the amount and the date if you know them, for example &ldquo;My Jumia order of ₦45,000 never arrived&rdquo;. If something is
                missing, Recoup asks.
              </li>
              <li>
                <span className="font-medium text-ink">Recoup checks your case.</span> For flights it looks up the real flight record and the passenger
                law that applies (EU261, UK261, Canada, US, India, the Montreal Convention and local rules). For invoices it adds legal interest and late
                fees. For refunds and orders it uses the company&apos;s refund policy and your consumer rights.
              </li>
              <li>
                <span className="font-medium text-ink">You see what you&apos;re owed.</span> A claim card shows the amount, the rule it comes from, your
                chance of success and where to send the claim.
              </li>
              <li>
                <span className="font-medium text-ink">Recoup writes the letter.</span> Tap &ldquo;Draft my claim letter&rdquo;. You get a ready-to-send
                letter that names the law or policy. Check it, then send it from your own email or the company&apos;s claim form, or enter your email and
                Recoup sends you the claim pack.
              </li>
              <li>
                <span className="font-medium text-ink">It follows up until you&apos;re paid.</span> Recoup reminds you if there&apos;s no reply. If the
                company refuses, tap &ldquo;They refused&rdquo; and it writes the next step: a regulator complaint, a card dispute (chargeback), a
                platform dispute or a final demand.
              </li>
              <li>
                <span className="font-medium text-ink">Tap &ldquo;I got paid&rdquo;.</span> Checking is free. Recoup keeps 20% only if you get money
                back.
              </li>
            </ol>

            <h4 className="mt-8 text-[16px] font-semibold text-ink">What you can type</h4>
            <dl className="mt-3 grid gap-4 sm:grid-cols-2">
              {[
                ["Delayed or cancelled flight", "My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late"],
                ["Unpaid invoice", "A client owes me $2,400 for an invoice that's 30 days overdue"],
                ["Freelance platform", "My Upwork client hasn't released $600 for a finished milestone"],
                ["Subscription or dating app", "Tinder charged me $29.99 after I cancelled"],
                ["Online order or marketplace", "My eBay item arrived broken, $120"],
                ["Restaurant or food delivery", "My Uber Eats order was missing items, I paid $32"],
              ].map(([t, ex]) => (
                <div key={t}>
                  <dt className="font-medium text-ink">{t}</dt>
                  <dd className="mt-1">
                    <Link href={`/chat?q=${encodeURIComponent(ex)}`} className="text-emerald underline-offset-2 hover:underline">
                      &ldquo;{ex}&rdquo;
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[13px] text-black/45">
              Works for any company, not only the ones named here. Recoup isn&apos;t a law firm, so check each letter before you send it.
            </p>
          </div>
        </section>

        <AgentTeam />

        <article id="introducing" className="mx-auto max-w-[560px] scroll-mt-20 px-6 pt-10 pb-24 text-[16px] leading-[1.65] text-black/80">
          <StatsStrip />
          <h2 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] text-ink">Introducing Recoup</h2>
          <p className="mt-6">
            Airlines owe you up to $650 for a late flight. Clients owe you interest when they pay late. Merchants refund charges you never meant to pay.
            Almost nobody claims, because claiming is homework: find the rule, work out the amount, write the letter, chase the reply.
          </p>
          <p className="mt-4">
            Recoup does the homework. Tell it what happened in one sentence. Its agents check the law, show you exactly what you&apos;re owed,
            draft the claim and follow up until you&apos;re paid. Instead of a wall of text, you get a visual card you can act on.
          </p>

          <Section n={1} title="Delayed and cancelled flights" icon={Plane} example={["Ryanair", "FR1234 · Dublin to Barcelona · 4h 12m late", "$270"]} brands={["Air Canada", "Lufthansa", "Turkish Airlines", "Qatar Airways", "American Airlines", "Emirates", "Singapore Airlines", "United Airlines", "Ethiopian Airlines", "Southwest"]}>
            Recoup finds the passenger law that covers your flight, wherever you flew. EU261 and UK261 pay $270 to $650 per passenger for 3+ hour delays
            out of Europe and the UK, Canada pays up to CA$1,000, the US and India require refunds, and the Montreal Convention makes airlines repay your
            delay costs on international flights in 140+ countries. Recoup pulls the flight record, applies the right rule and drafts the claim.
          </Section>
          <Section n={2} title="Unpaid invoices and freelance work" icon={Receipt} example={["Northwind Studio", "£1,800 invoice · 45 days overdue · interest + late fee", "$2,410"]} brands={["Upwork", "Fiverr", "Freelancer.com", "Toptal"]}>
            For freelancers and small businesses. Recoup adds the statutory interest and fixed late fees the law already gives you, then runs a five-step
            reminder plan that ends with a formal letter before action. Working on Upwork, Fiverr or Freelancer.com? It uses the platform&apos;s payment
            protection and dispute process to get funds released.
          </Section>
          <Section n={3} title="Subscriptions and dating apps" icon={Repeat} example={["Adobe", "Creative Cloud · charged after cancelling", "$59.99"]} brands={["Netflix", "Spotify", "Apple", "YouTube", "ChatGPT", "Microsoft", "Tinder", "Badoo", "OkCupid", "LinkedIn"]}>
            Charged after you cancelled, or want out? Recoup knows the refund and cancellation rules for Netflix, Spotify, Amazon Prime, ChatGPT, Adobe,
            Apple, Tinder, Bumble, Hinge, gyms and more, and writes a request for any other company too.
          </Section>
          <Section n={4} title="Online orders and food delivery" icon={ShoppingBag} example={["Jumia", "Order never arrived · ₦45,000", "$29"]} brands={["Etsy", "eBay", "Vinted", "Facebook Marketplace", "Uber Eats", "DoorDash", "Deliveroo", "Just Eat", "Swiggy", "Zomato"]}>
            Parcel never arrived, item damaged or wrong, food order missing, or a restaurant overcharged you? Recoup uses each store&apos;s buyer
            protection (Amazon A-to-z, eBay Money Back Guarantee, Etsy Purchase Protection and more), writes the refund request and, if they refuse,
            the card dispute.
          </Section>

          <h3 id="pricing" className="mt-14 scroll-mt-20 text-[20px] font-semibold tracking-[-0.02em] text-ink">Pricing</h3>
          <p className="mt-3">
            Checking is free. If Recoup recovers money, it keeps 20% and you keep 80%. If nothing comes back, you pay nothing.
            Recoup never holds your money: airlines, clients and merchants pay you directly.
          </p>
          <div className="mt-6 grid grid-cols-3 overflow-hidden rounded-2xl border border-black/[0.07] text-center">
            {[["$0", "to check"], ["20%", "only if paid"], ["< 60s", "to know"]].map(([v, l]) => (
              <div key={l} className="border-r border-black/[0.07] px-2 py-4 last:border-r-0">
                <div className="text-[22px] font-semibold tracking-[-0.02em] text-emerald">{v}</div>
                <div className="text-[12px] text-black/45">{l}</div>
              </div>
            ))}
          </div>

          <h3 className="mt-14 text-[20px] font-semibold tracking-[-0.02em] text-ink">Use it where you already chat</h3>
          <p className="mt-3">
            Use Recoup right here, or chat with it in <a href={ASI_ONE_URL} target="_blank" rel="noreferrer" className="underline underline-offset-2">ASI:One</a>.
            You get the same claim cards, letters and tracking either way.
          </p>

          <h3 id="faq" className="mt-14 scroll-mt-20 text-[20px] font-semibold tracking-[-0.02em] text-ink">Questions</h3>
          <div className="mt-2 divide-y divide-black/[0.07]">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-ink">
                  {q}
                  <span className="text-black/30 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[15px] text-black/60">{a}</p>
              </details>
            ))}
          </div>

          <p className="mt-12">Most people are owed something. Find out what you&apos;re owed.</p>
          <p className="mt-4 font-medium text-ink">— The Recoup team</p>
        </article>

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

function Section({ n, title, icon: Icon, example, brands, children }: { n: number; title: string; icon: typeof Plane; example: [string, string, string]; brands?: string[]; children: React.ReactNode }) {
  const [who, what, amount] = example;
  return (
    <section className="mt-12">
      <h3 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.02em] text-ink">
        {n}. {title}
        <Icon size={17} strokeWidth={1.8} className="text-emerald" />
      </h3>
      <p className="mt-3">{children}</p>
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-black/[0.07] bg-white p-3 pr-4">
        <span className="keep-light grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-black/[0.06] bg-white">
          <BrandLogo name={who} className="h-[52%] w-[52%]" />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[14px] font-semibold text-ink">{who}</span>
          <span className="block truncate text-[12.5px] text-black/50">{what}</span>
        </span>
        <span className="text-right leading-tight">
          <span className="block text-[17px] font-semibold tracking-[-0.02em] text-emerald">{amount}</span>
          <span className="block text-[11px] text-black/40">owed</span>
        </span>
      </div>
      {brands && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {brands.map((b) => (
            <span key={b} title={b} className="keep-light grid h-9 w-9 place-items-center rounded-lg border border-black/[0.06] bg-white">
              <BrandLogo name={b} className="h-[62%] w-[62%]" />
            </span>
          ))}
          <span className="ml-1 text-[12px] text-black/40">and any other {n === 1 ? "airline" : "company"}</span>
        </div>
      )}
      <Link href={`/chat?q=${encodeURIComponent(["", "My flight was delayed 4 hours", "A client hasn't paid my invoice", "I was charged after cancelling a subscription", "My online order never arrived"][n])}`} className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-emerald hover:underline">
        Try it <ArrowRight size={14} />
      </Link>
    </section>
  );
}
