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
- **Subscription and dating-app refunds**: Netflix, Spotify, Adobe, Apple, Google Play, Disney+, Tinder, Bumble, Hinge, Grindr, Match and any other company, including "cancel and refund".
- **Online shopping and marketplaces**: Amazon, eBay, Etsy, Jumia, Konga, Temu, AliExpress, SHEIN, Walmart, Takealot, Mercado Libre, Vinted. Items not delivered, damaged, wrong or refused returns.
- **Restaurants and food delivery**: Uber Eats, DoorDash, Deliveroo, Glovo, Chowdeck, Bolt Food, Just Eat, Swiggy, Zomato, talabat. Missing or wrong items and overcharges.
- **Hotels and accommodation**: Booking.com, Airbnb, Expedia, Hotels.com, Agoda, Vrbo, Trip.com, Marriott, Hilton and any hotel booked directly. Cancelled or overbooked bookings, refused refunds, rooms not as described, extra fees and unreturned deposits.
- **Freelance platforms**: Upwork, Fiverr, Freelancer.com, PeoplePerHour, Toptal. Clients who won't release payment, with platform disputes and final demands.
- **Languages**: write in English, French, Spanish or Portuguese and Recoup replies and drafts the letter in that language.

## Example prompts
- "My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late"
- "My BA flight from London to New York was cancelled yesterday"
- "A client owes me $2,400 for an invoice that's 30 days overdue"
- "Adobe charged me $59.99 after I cancelled"
- "My Airbnb host cancelled my €420 stay the day before check-in"
- "My Jumia order of ₦45,000 never arrived"
- "My Upwork client hasn't released $600 for a finished milestone"
- "Tinder charged me $29.99 after I cancelled"

## How it works
1. Describe the problem. Recoup asks only for what's missing.
2. You get an interactive claim card: amount owed in USD, legal basis, deadline and evidence.
3. Tap **Draft my claim letter**, then **File**. Recoup tracks follow-ups.

## A team of agents
Recoup is a coordinator that hands work to specialist agents on Agentverse:
- **Recoup Flight Check** checks the flight record and the passenger law that applies.
- **Recoup Letter Writer** drafts the claim letter citing the exact law or policy.
- **Recoup Refund** handles subscription, app, dating-app, online-order and food-delivery refunds.
- **Recoup Invoice** handles unpaid invoices and freelance payments (Upwork, Fiverr and direct clients).
- **Recoup Follow-up** tracks filed claims and tells Recoup to check in with you on day 14 and day 28, right here in ASI:One.

Free to check. No win, no fee.
"""

KEYWORDS = "refund, flight delay compensation, EU261, UK261, APPR, Montreal Convention, cancelled flight, unpaid invoice, freelancer, debt collection, subscription refund, dating app refund, Tinder, online order refund, Amazon, Jumia, food delivery refund, hotel refund, Airbnb refund, Booking.com refund, overbooked hotel, accommodation refund, Uber Eats, Upwork, Fiverr, freelance payment, chargeback, consumer rights, money back"


HELPER_PROFILES = {
    "flight": {
        "name": "Recoup Flight Check",
        "title": "Flight Check",
        "kind": "flight",
        "file": "helper.py",
        "short": "Recoup's flight specialist: checks the flight record and applies EU261, UK261, Canada APPR, US DOT, India DGCA or the Montreal Convention.",
        "readme": "# Recoup Flight Check\n\nPart of the Recoup multi-agent system. The Recoup coordinator agent (@recoup) hands it every delayed or cancelled flight claim. It looks up the flight record, picks the passenger law that applies (EU261, UK261, Canada APPR, US DOT, India DGCA, Montreal Convention) and returns the amount owed as a claim card.\n\nTalk to Recoup in ASI:One: https://asi1.ai/ai/recoup",
    },
    "letter": {
        "name": "Recoup Letter Writer",
        "title": "Letter Writer",
        "kind": "letter",
        "file": "helper.py",
        "short": "Recoup's letter specialist: drafts claim letters that cite the exact law or refund policy, in English, French, Spanish or Portuguese.",
        "readme": "# Recoup Letter Writer\n\nPart of the Recoup multi-agent system. When a claim is eligible, the Recoup coordinator agent (@recoup) asks it to draft the claim letter: it names the law or policy, the amount, the deadline and the evidence, ready to send.\n\nTalk to Recoup in ASI:One: https://asi1.ai/ai/recoup",
    },
    "refund": {
        "name": "Recoup Refund",
        "title": "Refund",
        "kind": "refund",
        "file": "helper.py",
        "short": "Recoup's refund specialist: subscription, app, dating-app, online-order and food-delivery refunds, using each company's refund policy and consumer law.",
        "readme": "# Recoup Refund\n\nPart of the Recoup multi-agent system. The Recoup coordinator agent (@recoup) hands it refund claims: unwanted subscription renewals (Netflix, Adobe, Spotify), dating apps (Tinder, Bumble, Hinge), online orders (Amazon, Jumia, eBay) and food delivery (Uber Eats, DoorDash, Glovo). It matches the company's refund policy and consumer law, estimates the odds and returns the claim card.\n\nTalk to Recoup in ASI:One: https://asi1.ai/ai/recoup",
    },
    "invoice": {
        "name": "Recoup Invoice",
        "title": "Invoice",
        "kind": "invoice",
        "file": "helper.py",
        "short": "Recoup's invoice specialist: unpaid invoices and freelance payments, with statutory late-payment interest and a firm payment request.",
        "readme": "# Recoup Invoice\n\nPart of the Recoup multi-agent system. The Recoup coordinator agent (@recoup) hands it unpaid invoices and freelance payments (direct clients, Upwork, Fiverr). It works out the amount owed, statutory late-payment interest where it applies and the next step, and returns the claim card.\n\nTalk to Recoup in ASI:One: https://asi1.ai/ai/recoup",
    },
    "followup": {
        "name": "Recoup Follow-up",
        "title": "Follow-up",
        "kind": "followup",
        "file": "followup.py",
        "short": "Recoup's follow-up specialist: tracks filed claims and tells Recoup when to check in with the user on day 14 and day 28.",
        "readme": "# Recoup Follow-up\n\nPart of the Recoup multi-agent system. When a claim is filed, the Recoup coordinator agent (@recoup) registers it here. On day 14 and day 28 it tells Recoup the claim is due, and Recoup messages the user in ASI:One to escalate or mark it paid.\n\nTalk to Recoup in ASI:One: https://asi1.ai/ai/recoup",
    },
}
ADDRESSES = HERE / "agents.json"


def push(h: dict, address: str, code: str, name: str, readme: str, short: str) -> None:
    files = [{"language": "python", "name": "agent.py", "value": code}]
    requests.post(f"{API}/{address}/stop", headers=h, timeout=30)
    r = requests.put(f"{API}/{address}/code", headers=h, json={"code": json.dumps(files)}, timeout=30)
    print(name, "code", r.status_code, r.text[:200])
    r.raise_for_status()
    r = requests.put(f"{API}/{address}", headers=h, json={"name": name, "readme": readme, "short_description": short}, timeout=30)
    print(name, "profile", r.status_code)
    r = requests.post(f"{API}/{address}/start", headers=h, timeout=60)
    print(name, "start", r.status_code, r.text[:200])
    if r.status_code >= 400:
        sys.exit(1)


def main() -> None:
    key = os.environ["AGENTVERSE_API_KEY"]
    engine = os.environ["RECOUP_ENGINE_URL"].rstrip("/")
    web = os.environ.get("RECOUP_WEB_URL", engine).rstrip("/")
    token = os.environ.get("RECOUP_AGENT_TOKEN", "")
    h = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    models = (HERE / "models.py").read_text()
    addrs = json.loads(ADDRESSES.read_text()) if ADDRESSES.exists() else {}

    for role, prof in [("recoup", {"name": "Recoup"})] + list(HELPER_PROFILES.items()):
        if not addrs.get(role):
            r = requests.post(API, headers=h, json={"name": prof["name"], "network": "mainnet"}, timeout=30)
            r.raise_for_status()
            addrs[role] = r.json()["address"]
            print("created", role, addrs[role])
    ADDRESSES.write_text(json.dumps(addrs, indent=2) + "\n")

    def render(file: str, extra: dict) -> str:
        code = (HERE / file).read_text().replace("# __MODELS__", models)
        subs = {"__ENGINE_URL__": engine, "__WEB_URL__": web, "__AGENT_TOKEN__": token, "__COORDINATOR__": addrs["recoup"],
                "__FLIGHT_AGENT__": addrs["flight"], "__LETTER_AGENT__": addrs["letter"], "__FOLLOWUP_AGENT__": addrs["followup"],
                "__REFUND_AGENT__": addrs["refund"], "__INVOICE_AGENT__": addrs["invoice"], **extra}
        for k, v in subs.items():
            code = code.replace(k, v)
        return code

    for role, prof in HELPER_PROFILES.items():
        code = render(prof["file"], {"__HELPER_TITLE__": prof["title"], "__HELPER_KIND__": prof["kind"]})
        push(h, addrs[role], code, prof["name"], prof["readme"], prof["short"])

    push(
        h,
        addrs["recoup"],
        render("agent.py", {}),
        "Recoup",
        README + f"\n\nWeb app: {web}\n\nKeywords: {KEYWORDS}",
        "Gets your money back: delayed-flight compensation worldwide (EU261, UK261, Canada, US, Montreal Convention), unpaid invoices, freelance payments, hotel and Airbnb bookings, online orders, food delivery and subscription or dating-app refunds.",
    )
    print(json.dumps(addrs, indent=2))


if __name__ == "__main__":
    main()
