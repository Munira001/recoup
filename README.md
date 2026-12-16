# Recoup

Recoup is an AI agent that gets people their money back: flight delay compensation, subscription and order refunds, food-delivery refunds, and unpaid invoices.

You describe what happened in one sentence. Recoup checks the rules that apply (EU261, UK261, Canada APPR, US DOT, merchant refund policies, late-payment law), works out what you're owed, writes the claim letter, tells you where to send it, reminds you to follow up and tracks the claim until you're paid.

- Live app: https://getrecoup.vercel.app
- Chat: https://getrecoup.vercel.app/chat
- Recovery tracker: https://getrecoup.vercel.app/tracker
- Fetch.ai agent on ASI:One: https://asi1.ai/ai/recoup

## How it's built

| Part | Where | What it does |
|---|---|---|
| Web app | `src/app` | Next.js app: chat, claim cards, My claims dashboard, sign-in, pricing |
| Claim engine | `src/lib/engine` | Classifies the claim, parses flights, amounts and currencies, applies the compensation and refund rules, writes letters and escalation steps |
| Live flight data | `src/lib/engine/flightData.ts` | Looks up the real flight record (AeroDataBox) for flight claims |
| AI | `src/lib/engine/llm.ts` | ASI:One (`asi1-mini`) for understanding free text and translating French, Spanish and Portuguese |
| Accounts and storage | `src/lib/db.ts`, `supabase/` | Supabase auth, claims, evidence uploads and follow-up reminders |
| Fetch.ai agents | `agent/` | `@recoup` coordinator plus Flight Check, Letter Writer, Refund, Invoice and Follow-up agents on Agentverse, using the Agent Chat Protocol and payment protocol |
| Recovery tracker (Shelled) | `tracker/` | Built with Shelled AI. Reads the user's real Recoup claims and shows deadlines, reminders, escalation and payouts. Served at `/tracker` |
| Claim pack PDF (Luxor) | `src/lib/luxor`, `src/app/api/claim-pack` | "Download claim pack" starts a Luxor Sandbox, runs `claim_pack.py` inside it to build the PDF, and returns it to the app with the sandbox session ID |

## Running locally

```bash
npm install
npm run dev
```

Environment variables: `ASI_ONE_API_KEY`, `FLIGHT_DATA_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `LUXOR_API_KEY`.

Recoup isn't a law firm. Check every letter before sending it.
