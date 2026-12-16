<p align="center">
  <a href="https://getrecoup.vercel.app"><img src="docs/readme/home.jpg" alt="Recoup homepage" width="100%"></a>
</p>

<h1 align="center">Recoup</h1>

<p align="center">
  <b>Get back the money you're owed.</b><br>
  Delayed flights, refunds, orders that never came and unpaid invoices: one sentence in, a finished claim out.
</p>

<p align="center">
  <a href="https://getrecoup.vercel.app"><b>Live app</b></a> ·
  <a href="https://getrecoup.vercel.app/demo/how-it-works.mp4">48-second demo</a> ·
  <a href="https://asi1.ai/ai/recoup">@recoup on ASI:One</a> ·
  <a href="https://getrecoup.vercel.app/tracker">Recovery tracker</a>
</p>

---

## The problem

People are owed money all the time and never collect it. A four-hour flight delay in Europe is worth up to €600 per passenger under EU261. Subscriptions keep charging after you cancel, orders arrive missing or never arrive at all, and freelancers wait months for invoices to be paid.

The rules exist, but each claim means finding the right law, working out the amount, writing a formal letter, sending it to the right place, and chasing it when nobody replies. Most people give up before the first step.

## What Recoup does

You describe what happened in one sentence, in English, French, Spanish or Portuguese. Recoup:

1. **Checks it.** It finds the rule that applies and, for flights, pulls the real flight record.
2. **Works out the amount** from the published rules. The AI never guesses the amount.
3. **Writes the claim letter** in your name, citing the regulation, with the deadline and where to send it.
4. **Builds a claim pack PDF** you can email or attach to the company's form.
5. **Follows up.** It reminds you after 14 days, escalates to the regulator when needed, and tracks the claim until it's paid.

<table>
  <tr>
    <td width="50%"><img src="docs/readme/claim.jpg" alt="Claim card for a delayed Ryanair flight"></td>
    <td width="50%"><img src="docs/readme/tracker.jpg" alt="Recovery tracker"></td>
  </tr>
  <tr>
    <td><sub>A real claim check: Ryanair FR1234, 4 hours late, €250 under EU261.</sub></td>
    <td><sub>The same claim in the recovery tracker, from Drafted to Paid.</sub></td>
  </tr>
</table>

### What it covers

| Claim | Rules applied |
|---|---|
| Delayed and cancelled flights | EU261, UK261, Canada APPR, US DOT, India DGCA, Montreal Convention |
| Subscriptions charged after cancelling | Merchant refund policies (Netflix, Spotify, Adobe, Disney+, gyms, apps, dating apps) |
| Orders and food delivery | Missing, late, wrong or never delivered |
| Unpaid invoices and freelance work | Late-payment law, interest and formal demand letters |

## Built with Fetch.ai, Shelled and Luxor

### Fetch.ai: a team of agents on Agentverse, live on ASI:One

`@recoup` is a coordinator agent on Agentverse using the Agent Chat Protocol and the payment protocol. It hands each claim to a specialist helper agent and reminds users in ASI:One when a follow-up is due.

<p align="center"><img src="docs/readme/asi-one.jpg" alt="@recoup answering a flight claim on ASI:One" width="80%"></p>

| Agent | Address |
|---|---|
| Recoup (coordinator) | [`agent1qwx2rl6x…eswadtpre`](https://agentverse.ai/agents/details/agent1qwx2rl6xz6x502hl3n9hrncn8uyqcrr0s4hxfylw35vc6e4tf8eswadtpre/profile) |
| Flight Check | `agent1qfhwwpa7y4rcr6kfclqegwg720xce9wnjp6ufwp9mkxv2enzt8yqksntxlf` |
| Letter Writer | `agent1qt53vhh0lmjvmyjglhgt9j0mhwn8sq0kghhzw590z2wqxmpd9dmrzfmju24` |
| Refund | `agent1qdqeg2wg6esctdu0f4kld9gm9shhduna3kku5vhqw47hl8m3cpp4jwqsufx` |
| Invoice | `agent1qw05m59ylhqyxw49r7mk3wf0mc3mtze05z7quuxfgp0pqcnf06scu8q7py0` |
| Follow-up | `agent1q2kfpstkm38ueft6sefwrclvsrfs8nt2pfvx73fzhkv7j7krpeptwmymg90` |

Try it: open [asi1.ai/ai/recoup](https://asi1.ai/ai/recoup) and send *"My Ryanair flight FR1234 from Dublin to London on 2026-12-08 arrived 4 hours late. What am I owed?"*

Recoup's language understanding runs on ASI:One (`asi1-mini`).

### Shelled: the recovery tracker

The tracker in [`tracker/`](tracker) was built with Shelled AI and then connected to real Recoup claims. Each claim moves Drafted → Sent → Waiting → Reminder sent → Escalated → Paid or Rejected, with deadline rules, an audit trail, company logos, each claim's own currency, and Recoup's 20% fee with the net payout. It's live at [getrecoup.vercel.app/tracker](https://getrecoup.vercel.app/tracker).

### Luxor: claim packs built in a sandbox

<img src="docs/readme/claim-pack.jpg" alt="Claim pack PDF built in a Luxor sandbox" width="300" align="right">

**Download claim pack** starts a Luxor Sandbox, runs [`claim_pack.py`](src/lib/luxor/claim_pack.py) inside it, and returns a PDF with the amount, legal basis, deadline, flight record, instructions and the full letter. The footer of every PDF carries the Luxor sandbox session ID, so you can trace each pack back to the run that built it. A pack takes about 3 seconds.

<br clear="right">

## Business model

Checking and drafting are free. Recoup takes **20% only when you get paid** (no win, no fee), and the money goes straight to you: Recoup never holds it.

## How it's built

| Part | Where | What it does |
|---|---|---|
| Web app | `src/app` | Next.js: chat, claim cards, My claims, sign-in, pricing |
| Claim engine | `src/lib/engine` | Classifies the claim, parses flights, amounts and currencies, applies the rules, writes letters and escalation steps |
| Live flight data | `src/lib/engine/flightData.ts` | Real flight records from AeroDataBox |
| AI | `src/lib/engine/llm.ts` | ASI:One for free-text understanding and translation |
| Accounts and storage | `src/lib/db.ts`, `supabase/` | Supabase auth (Google), claims, evidence uploads, reminders |
| Fetch.ai agents | `agent/` | Coordinator and five helper agents on Agentverse |
| Recovery tracker | `tracker/` | Built with Shelled, served at `/tracker` |
| Claim pack PDF | `src/lib/luxor`, `src/app/api/claim-pack` | Built inside a Luxor Sandbox |

## Running locally

```bash
npm install
npm run dev
```

Environment variables: `ASI_ONE_API_KEY`, `FLIGHT_DATA_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `LUXOR_API_KEY`.

---

<sub>Recoup isn't a law firm. It applies published rules and drafts letters you send in your own name. Check every letter before sending it.</sub>
