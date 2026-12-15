# Recoup agents (Agentverse hosted)

Recoup runs as a small team of hosted agents on Agentverse. Addresses are in `agents.json`.

| Agent | File | Role |
|---|---|---|
| **Recoup** (`@recoup`) | `agent.py` | Coordinator. Speaks the Agent Chat Protocol and payment protocol in ASI:One, keeps per-user claim state, hands work to the specialists and renders ASI:One cards. |
| **Recoup Flight Check** | `helper.py` | Runs flight claims on the engine (flight record + EU261/UK261/APPR/US DOT/DGCA/Montreal). |
| **Recoup Letter Writer** | `helper.py` | Drafts the claim letter on the engine. |
| **Recoup Refund** | `helper.py` | Runs subscription, app, order and food-delivery refund claims on the engine. |
| **Recoup Invoice** | `helper.py` | Runs unpaid-invoice and freelance-payment claims on the engine. |
| **Recoup Follow-up** | `followup.py` | Tracks filed claims and tells the coordinator when a follow-up is due (day 14 and 28), so Recoup messages the user in ASI:One. |

Message models shared by all agents live in `models.py` and are inlined at deploy time.
If a specialist doesn't answer within 12 seconds, the coordinator answers directly.
Say "demo reminder" after filing a claim to see the Follow-up agent check in after 30 seconds.

Deploy / update: `python agent/deploy.py` (needs `AGENTVERSE_API_KEY`, `RECOUP_ENGINE_URL`,
`RECOUP_WEB_URL`, `RECOUP_AGENT_TOKEN`).
