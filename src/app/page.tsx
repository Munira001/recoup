import Link from "next/link";
import { ArrowRight, BadgeCheck, FileText, Lock, Plane, Receipt, Repeat, Scale, Sparkles, Zap } from "lucide-react";
import Nav from "@/components/Nav";
import PhoneDemo from "@/components/PhoneDemo";

const ASI_ONE_URL = process.env.NEXT_PUBLIC_ASI_ONE_URL ?? "https://asi1.ai";

const CHIPS = [
  "My flight was delayed 4 hours",
  "A client hasn't paid my invoice",
  "Refund my Adobe subscription",
  "My flight got cancelled",
  "I was charged after cancelling",
];

const CATEGORIES = [
  {
    icon: Plane,
    title: "Delayed & cancelled flights",
    amount: "$270–$650",
    body: "Recoup checks the flight record and applies EU261/UK261, then files the claim and chases the airline.",
  },
  {
    icon: Receipt,
    title: "Unpaid invoices",
    amount: "Invoice + late fees",
    body: "Escalating reminders, statutory interest and a formal demand letter for freelancers and small businesses.",
  },
  {
    icon: Repeat,
    title: "Subscription refunds",
    amount: "$10–$600",
    body: "Proven refund playbooks for Amazon, Adobe, Apple, Google, Netflix, Spotify, Microsoft, gyms and more.",
  },
];

const FAQ = [
  ["Is checking really free?", "Yes. Recoup checks eligibility for free. You only pay a success fee if money is actually recovered."],
  ["How does Recoup know what I'm owed?", "It applies the actual rules: EU261/UK261 for flights, late-payment laws for invoices, and each merchant's refund policy, using live flight data where available."],
  ["Do I need to give my bank details?", "No. Airlines, clients and merchants pay you directly. Recoup never holds your money."],
  ["Where does the AI run?", "Recoup is a network of agents on Fetch.ai's Agentverse. You can hire it from this site or directly inside ASI:One."],
  ["Which countries are covered?", "Flight claims cover any flight departing the EU/UK or arriving there on an EU/UK airline. Invoice recovery supports the US, UK and EU, and subscription refunds work worldwide."],
  ["What happens to my data?", "Your claim details are used only to build and file your claim. You can delete a claim at any time."],
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Nav />

      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-14 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-xs font-medium text-black/60">
            <span className="h-1.5 w-1.5 rounded-full bg-mint" /> AI agents on Fetch.ai · Live in ASI:One
          </span>
          <h1 className="mt-6 text-5xl leading-[1.02] font-semibold tracking-[-0.035em] sm:text-6xl md:text-7xl">
            Get your
            <br />
            money <span className="text-emerald">back.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-black/55">
            Delayed flights, unpaid invoices, sneaky subscriptions. Tell Recoup what happened, and its agents check the law, draft the claim and chase it until you&apos;re paid.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/chat" className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-emerald">
              Check what you&apos;re owed <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
            </Link>
            <a href={ASI_ONE_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-6 py-3.5 text-sm font-medium transition hover:border-emerald hover:text-emerald">
              <Sparkles size={15} /> Open in ASI:One
            </a>
          </div>
          <div className="mt-8 flex max-w-lg flex-wrap gap-2">
            {CHIPS.map((c) => (
              <Link key={c} href={`/chat?q=${encodeURIComponent(c)}`} className="rounded-full bg-black/[0.04] px-3.5 py-1.5 text-xs text-black/60 transition hover:bg-mint/30 hover:text-emerald">
                {c}
              </Link>
            ))}
          </div>
          <p className="mt-8 text-xs text-black/40">Free check · No win, no fee · No bank details needed</p>
        </div>
        <PhoneDemo />
      </section>

      <section className="border-y border-black/[0.05] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-10 md:grid-cols-4">
          {[
            ["$650", "max per passenger for a delayed flight"],
            ["3", "claim types handled end to end"],
            ["< 60s", "to check eligibility"],
            ["$0", "upfront. Pay only if you win"],
          ].map(([n, l]) => (
            <div key={l}>
              <div className="text-3xl font-semibold tracking-tight text-emerald">{n}</div>
              <div className="mt-1 text-sm text-black/50">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="max-w-xl text-4xl font-semibold tracking-tight">Answers you can act on, not walls of text.</h2>
        <p className="mt-4 max-w-lg text-black/55">Every reply is a live claim card: what you&apos;re owed, why, the deadline, and the next step, with one tap to act.</p>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            { icon: Zap, t: "1. Tell Recoup", b: "Type one sentence, like \"FR1234 was 4 hours late.\" No forms." },
            { icon: Scale, t: "2. It checks the law", b: "Specialist agents verify the facts and apply the exact regulation or policy." },
            { icon: FileText, t: "3. It files & chases", b: "Recoup drafts the claim, sends it, tracks deadlines and escalates until you're paid." },
          ].map(({ icon: I, t, b }) => (
            <div key={t} className="rounded-3xl border border-black/[0.05] bg-white p-7">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-mint/20 text-emerald"><I size={18} /></span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/55">{b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="text-4xl font-semibold tracking-tight">One agent. A team of specialists.</h2>
        <p className="mt-4 max-w-lg text-black/55">Recoup routes your case to the right specialist agent on Fetch.ai&apos;s Agentverse. New claim types plug in as new agents.</p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {CATEGORIES.map(({ icon: I, title, amount, body }) => (
            <div key={title} className="group rounded-3xl bg-emerald p-7 text-white transition hover:-translate-y-1">
              <I size={22} className="text-mint" />
              <h3 className="mt-8 text-xl font-semibold tracking-tight">{title}</h3>
              <div className="mt-1 text-sm font-medium text-mint">{amount}</div>
              <p className="mt-4 text-sm leading-relaxed text-white/70">{body}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-black/40">Coming next: rent deposits, insurance claims, card chargebacks, price-drop refunds.</p>
      </section>

      <section id="pricing" className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-4xl font-semibold tracking-tight">Pay only when you get paid.</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { n: "Check", p: "Free", d: "Eligibility check, amount owed and deadline, for every claim type.", f: ["Unlimited checks", "Legal basis explained", "Deadline reminders"] },
              { n: "Recover", p: "20%", s: "of what we recover", d: "Recoup drafts, files and chases your claim until it's paid.", f: ["Claim letters & filing", "Follow-ups & escalation", "No win, no fee"], hi: true },
              { n: "Pro", p: "$9", s: "/ month", d: "For freelancers and frequent travelers. Coming soon.", f: ["0% success fee", "Invoice autopilot", "Forward-an-email intake"] },
            ].map((t) => (
              <div key={t.n} className={`rounded-3xl p-7 ${t.hi ? "bg-ink text-white" : "border border-black/[0.06] bg-paper"}`}>
                <div className={`text-sm font-medium ${t.hi ? "text-mint" : "text-emerald"}`}>{t.n}</div>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-4xl font-semibold tracking-tight">{t.p}</span>
                  {t.s && <span className={`text-sm ${t.hi ? "text-white/50" : "text-black/45"}`}>{t.s}</span>}
                </div>
                <p className={`mt-3 text-sm ${t.hi ? "text-white/60" : "text-black/55"}`}>{t.d}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {t.f.map((x) => (
                    <li key={x} className="flex items-center gap-2"><BadgeCheck size={15} className={t.hi ? "text-mint" : "text-emerald"} /> {x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 py-24 md:grid-cols-3">
        {[
          { icon: BadgeCheck, t: "No win, no fee", b: "If nothing is recovered, you pay nothing. Ever." },
          { icon: Scale, t: "Real law, cited", b: "Every claim cites the regulation, act or policy it relies on." },
          { icon: Lock, t: "Your data stays yours", b: "Used only for your claim. Delete it any time. We never hold your money." },
        ].map(({ icon: I, t, b }) => (
          <div key={t} className="flex gap-4">
            <I size={20} className="mt-0.5 shrink-0 text-emerald" />
            <div>
              <h3 className="font-semibold tracking-tight">{t}</h3>
              <p className="mt-1 text-sm text-black/55">{b}</p>
            </div>
          </div>
        ))}
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 pb-24">
        <h2 className="text-4xl font-semibold tracking-tight">Questions</h2>
        <div className="mt-10 divide-y divide-black/[0.06] border-y border-black/[0.06]">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                {q}
                <span className="text-black/30 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-black/55">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="px-5 pb-16 text-center">
        <Link href="/chat" className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-medium text-white transition hover:bg-emerald">
          See what you&apos;re owed. It takes a minute <ArrowRight size={16} />
        </Link>
      </section>

      <footer className="overflow-hidden border-t border-black/[0.05] pt-10">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 text-xs text-black/40">
          <span>© {new Date().getFullYear()} Recoup. Not a law firm. Recoup prepares claims on your behalf.</span>
          <span>Built on Fetch.ai · Agentverse · ASI:One</span>
        </div>
        <div className="mt-6 text-center text-[24vw] leading-[0.8] font-semibold tracking-[-0.06em] text-black/[0.04] select-none">recoup</div>
      </footer>
    </div>
  );
}
