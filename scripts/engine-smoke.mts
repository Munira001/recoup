import { runEngine, type EngineState } from "../src/lib/engine/index.ts";

async function convo(name: string, msgs: string[]) {
  let state: EngineState | undefined;
  console.log(`\n=== ${name}`);
  for (const m of msgs) {
    const r = await runEngine({ message: m, state });
    state = r.state;
    console.log(`> ${m}\n< ${r.reply}`);
    if (r.card) console.log(`  [card ${r.card.status}] ${r.card.title} | ${r.card.subtitle} | deadline ${r.card.deadline}${r.card.letter ? `\n  letter: ${r.card.letter.split("\n")[0]}` : ""}`);
  }
}

await convo("flight one-shot", ["My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late", "Draft my claim letter", "File it now", "I got paid"]);
await convo("flight multi-turn", ["My flight was delayed", "BA117 on 2026-10-02", "LHR to JFK", "3.5 hours"]);
await convo("flight short delay", ["U2 812 LGW to NCE yesterday 2 hours late"]);
await convo("not covered", ["Delta flight DL40 from JFK to LAX on Nov 3 was 5 hours late"]);
await convo("invoice", ["A client called Acme Studio owes me $2,400 for an invoice that's 30 days overdue", "draft the letter"]);
await convo("invoice uk", ["Northwind Ltd hasn't paid my £1,800 invoice, 45 days overdue. I'm in London", "yes"]);
await convo("subscription", ["Adobe charged me $59.99 after I cancelled", "Draft my claim letter"]);
await convo("unknown", ["hello"]);
