"""Create/update the Recoup hosted agent on Agentverse and start it."""

import json
import os
import pathlib
import sys

import requests

API = "https://agentverse.ai/v1/hosting/agents"
HERE = pathlib.Path(__file__).parent

README = """# Recoup: get your money back

Recoup recovers money people are owed. Tell it what happened in one sentence and it checks the law, works out the amount, drafts the claim and tracks it until you're paid.

## What Recoup handles
- **Delayed or cancelled flights, worldwide**: EU261/UK261 ($270-$650), Canada APPR (up to CA$1,000), US DOT and India DGCA refunds, and Montreal Convention delay costs for other international flights. Checks the flight record, applies the right rule, then drafts the airline claim.
- **Unpaid invoices**: for freelancers and small businesses. Calculates statutory interest and late fees (UK Late Payment Act, EU Late Payment Directive), builds a 5-step reminder plan and drafts a formal demand letter.
- **Subscription refunds**: refund playbooks for Amazon Prime, Adobe, Apple, Google Play, Netflix, Spotify, Disney+, Microsoft, Audible and gyms.

## Example prompts
- "My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late"
- "My BA flight from London to New York was cancelled yesterday"
- "A client owes me $2,400 for an invoice that's 30 days overdue"
- "Adobe charged me $59.99 after I cancelled"

## How it works
1. Describe the problem. Recoup asks only for what's missing.
2. You get an interactive claim card: amount owed in USD, legal basis, deadline and evidence.
3. Tap **Draft my claim letter**, then **File**. Recoup tracks follow-ups.

Free to check. No win, no fee.
"""

KEYWORDS = "refund, flight delay compensation, EU261, UK261, APPR, Montreal Convention, cancelled flight, unpaid invoice, freelancer, debt collection, subscription refund, chargeback, consumer rights, money back"


def main() -> None:
    key = os.environ["AGENTVERSE_API_KEY"]
    engine = os.environ["RECOUP_ENGINE_URL"].rstrip("/")
    web = os.environ.get("RECOUP_WEB_URL", engine).rstrip("/")
    h = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}

    address = os.environ.get("RECOUP_AGENT_ADDRESS")
    if not address:
        r = requests.post(API, headers=h, json={"name": "Recoup", "network": "mainnet"}, timeout=30)
        r.raise_for_status()
        address = r.json()["address"]
        print("created", address)

    code = (HERE / "agent.py").read_text().replace("__ENGINE_URL__", engine).replace("__WEB_URL__", web)
    files = [{"language": "python", "name": "agent.py", "value": code}]

    requests.post(f"{API}/{address}/stop", headers=h, timeout=30)
    r = requests.put(f"{API}/{address}/code", headers=h, json={"code": json.dumps(files)}, timeout=30)
    print("code", r.status_code, r.text[:200])
    r.raise_for_status()

    r = requests.put(
        f"{API}/{address}",
        headers=h,
        json={
            "name": "Recoup",
            "readme": README + f"\n\nWeb app: {web}\n\nKeywords: {KEYWORDS}",
            "short_description": "Gets your money back: delayed-flight compensation worldwide (EU261, UK261, Canada, US, Montreal Convention), unpaid invoices and subscription refunds.",
        },
        timeout=30,
    )
    print("profile", r.status_code, r.text[:200])

    r = requests.post(f"{API}/{address}/start", headers=h, timeout=60)
    print("start", r.status_code, r.text[:200])
    if r.status_code >= 400:
        sys.exit(1)
    print("address", address)


if __name__ == "__main__":
    main()
