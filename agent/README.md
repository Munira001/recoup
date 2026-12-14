# Recoup agent (Agentverse hosted)

`agent.py` runs as a hosted agent on Agentverse and is discoverable in ASI:One.
It speaks the Agent Chat Protocol, sends each turn to the Recoup engine (`/api/engine`
on the Vercel app), stores per-user claim state in agent storage, and answers with
interactive ASI:One cards.

Deploy / update: `python agent/deploy.py` (needs `AGENTVERSE_API_KEY`, `RECOUP_ENGINE_URL`,
`RECOUP_WEB_URL`).
