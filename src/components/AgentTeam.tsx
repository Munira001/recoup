import { ArrowUpRight, BellRing, Network, PenLine, Plane, Receipt, ShoppingBag } from "lucide-react";
import agents from "../../agent/agents.json";

const TEAM = [
  { key: "recoup", name: "Recoup", icon: Network },
  { key: "flight", name: "Flight Check", icon: Plane },
  { key: "refund", name: "Refund", icon: ShoppingBag },
  { key: "invoice", name: "Invoice", icon: Receipt },
  { key: "letter", name: "Letter Writer", icon: PenLine },
  { key: "followup", name: "Follow-up", icon: BellRing },
] as const;

export default function AgentTeam() {
  const addr = agents as Record<string, string>;
  return (
    <section id="agents" className="mx-auto max-w-[880px] scroll-mt-20 px-6 pt-16 text-center">
      <p className="text-[15px] text-black/60">
        Built on Fetch.ai: six agents work your claim together.{" "}
        <a href="https://asi1.ai/ai/recoup" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-medium text-emerald hover:underline">
          Try @recoup in ASI:One <ArrowUpRight size={14} />
        </a>
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {TEAM.map(({ key, name, icon: Icon }) => (
          <a
            key={key}
            href={`https://agentverse.ai/agents/details/${addr[key]}/profile`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-[13px] font-medium text-ink transition hover:border-emerald/40"
          >
            <Icon size={14} strokeWidth={1.8} className="text-emerald" />
            {name}
          </a>
        ))}
      </div>
    </section>
  );
}
