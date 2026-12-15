import { ArrowUpRight, BellRing, Network, PenLine, Plane, Receipt, ShoppingBag } from "lucide-react";
import agents from "../../agent/agents.json";

const ASI_RECOUP = "https://asi1.ai/ai/recoup";

const TEAM = [
  { key: "flight", name: "Flight Check", icon: Plane, does: "Looks up the real flight record and applies EU261, UK261, APPR, US DOT, DGCA or Montreal." },
  { key: "refund", name: "Refund", icon: ShoppingBag, does: "Subscriptions, apps, dating apps, online orders and food delivery, using each company's refund policy." },
  { key: "invoice", name: "Invoice", icon: Receipt, does: "Unpaid invoices and freelance payments, with late-payment interest and a firm demand." },
  { key: "letter", name: "Letter Writer", icon: PenLine, does: "Drafts the claim letter citing the exact law or policy, ready to send." },
  { key: "followup", name: "Follow-up", icon: BellRing, does: "Tracks every filed claim and checks in with you in ASI:One on day 14 and day 28." },
] as const;

const profile = (address: string) => `https://agentverse.ai/agents/details/${address}/profile`;
const short = (address: string) => `${address.slice(0, 10)}…${address.slice(-4)}`;

export default function AgentTeam() {
  const addr = agents as Record<string, string>;
  return (
    <section id="agents" className="mx-auto max-w-[880px] scroll-mt-20 px-6 pt-16">
      <p className="text-center text-[12px] font-semibold tracking-[0.14em] text-emerald uppercase">Powered by Fetch.ai</p>
      <h2 className="mt-2 text-center text-[28px] leading-tight font-semibold tracking-[-0.025em] text-ink">A team of 6 agents works your claim</h2>
      <p className="mx-auto mt-3 max-w-[560px] text-center text-[15px] leading-[1.6] text-black/60">
        Recoup runs on Fetch.ai&apos;s Agentverse. When you message <span className="font-medium text-ink">@recoup</span> in ASI:One, the coordinator hands
        each step to a specialist agent and tells you who handled it.
      </p>

      <div className="mt-10 rounded-2xl border border-black/[0.06] bg-white p-5 md:p-7">
        <a href={profile(addr.recoup)} target="_blank" rel="noreferrer" className="group mx-auto flex max-w-[420px] items-center gap-3 rounded-xl bg-ink p-4 text-white">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10">
            <Network size={18} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-[15px] font-semibold">Recoup <span className="font-normal text-white/60">@recoup · coordinator</span></span>
            <span className="mt-1 block truncate font-mono text-[11px] text-white/50">{short(addr.recoup)}</span>
          </span>
          <ArrowUpRight size={16} className="text-white/50 transition group-hover:text-white" />
        </a>

        <div aria-hidden className="mx-auto h-6 w-px bg-black/10" />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TEAM.map(({ key, name, icon: Icon, does }) => (
            <a key={key} href={profile(addr[key])} target="_blank" rel="noreferrer" className="group flex flex-col rounded-xl border border-black/[0.07] p-4 transition hover:border-emerald/40">
              <span className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f2f3f1] text-emerald">
                  <Icon size={17} strokeWidth={1.8} />
                </span>
                <ArrowUpRight size={14} className="text-black/30 transition group-hover:text-emerald" />
              </span>
              <span className="mt-3 text-[14px] font-semibold text-ink">{name}</span>
              <span className="mt-1 flex-1 text-[12.5px] leading-snug text-black/55">{does}</span>
              <span className="mt-3 truncate font-mono text-[10.5px] text-black/35">{short(addr[key])}</span>
            </a>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[14px]">
          <a href={ASI_RECOUP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-4 py-2 font-medium text-white">
            Chat with @recoup in ASI:One <ArrowUpRight size={14} />
          </a>
          <span className="text-[12.5px] text-black/45">Agent Chat Protocol · Payment Protocol for the 20% success fee</span>
        </div>
      </div>
    </section>
  );
}
