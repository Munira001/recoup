"""Recoup agent for Agentverse / ASI:One.

Speaks the Agent Chat Protocol, forwards each turn to the Recoup claim engine
(Next.js API on Vercel) and renders the result as an interactive ASI:One card.
"""

import json
import re
import time
from datetime import datetime, timezone
from uuid import uuid4

import requests
from uagents import Agent, Context, Protocol
from uagents_core.contrib.protocols.chat import (
    ChatAcknowledgement,
    ChatMessage,
    EndSessionContent,
    MetadataContent,
    StartSessionContent,
    TextContent,
    chat_protocol_spec,
)
from uagents_core.contrib.protocols.payment import (
    CommitPayment,
    CompletePayment,
    Funds,
    RejectPayment,
    RequestPayment,
    payment_protocol_spec,
)

# __MODELS__

ENGINE_URL = "__ENGINE_URL__"
WEB_URL = "__WEB_URL__"
AGENT_TOKEN = "__AGENT_TOKEN__"
FLIGHT_AGENT = "__FLIGHT_AGENT__"
LETTER_AGENT = "__LETTER_AGENT__"
FOLLOWUP_AGENT = "__FOLLOWUP_AGENT__"
REFUND_AGENT = "__REFUND_AGENT__"
INVOICE_AGENT = "__INVOICE_AGENT__"
HELPERS = {FLIGHT_AGENT: "Flight Check", LETTER_AGENT: "Letter Writer", REFUND_AGENT: "Refund", INVOICE_AGENT: "Invoice"}
FLIGHT_NO_RE = r"\b(?=[a-z0-9]?[a-z])[a-z0-9]{2}\s?\d{2,4}\b"
FLIGHT_RE = r"\b(flights?|airline|airways|boarding|delayed|cancell?ed flight)\b|\b(?=[a-z0-9]?[a-z])[a-z0-9]{2}\d{2,4}\b"
INVOICE_RE = r"\b(invoices?|clients?|unpaid|overdue|owes? me|freelanc\w*|upwork|fiverr|toptal|contractor)\b"
REFUND_RE = (
    r"\b(subscriptions?|subscribed|charged?|refunds?|renew\w*|trial|membership|orders?|ordered|deliver\w*|package|parcel|item|"
    r"netflix|spotify|adobe|amazon|jumia|ebay|etsy|temu|shein|uber eats|doordash|deliveroo|glovo|just eat|chowdeck|"
    r"tinder|bumble|hinge|match|grindr|app store|google play|apple|"
    r"hotels?|hostels?|motels?|resorts?|accommodation|airbnb|vrbo|booking\.com|expedia|hotels\.com|agoda|trip\.com|marriott|hilton|"
    r"reservation|overbooked|check-?in|security deposit)\b"
)
HELPER_TIMEOUT = 12
FOLLOW_UP_DAYS = (14, 28)
CARD_PROTOCOL_VERSION = "1"
MAX_LETTER_CHARS = 2400

agent = Agent()
chat_proto = Protocol(spec=chat_protocol_spec)
payment_proto = Protocol(spec=payment_protocol_spec, role="seller")
SUCCESS_FEE = 0.20


def _state_key(sender: str) -> str:
    return f"recoup:{sender}"


def _load(ctx: Context, sender: str) -> dict:
    raw = ctx.storage.get(_state_key(sender))
    if isinstance(raw, str):
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return {}
    return raw or {}


def _save(ctx: Context, sender: str, data: dict) -> None:
    ctx.storage.set(_state_key(sender), json.dumps(data))


def _card_payload(card: dict) -> dict:
    negative = card.get("status") == "not_eligible"
    steps = " → ".join(
        f"✓ {s['label']}" if s.get("done") else s["label"] for s in card.get("steps", [])
    )
    children: list = [
        {"type": "heading", "value": card.get("title", ""), "level": 2},
        {"type": "text", "value": card.get("subtitle", ""), "style": "body"},
    ]
    badges = []
    if card.get("legalBasis") and card.get("type") != "subscription":
        badges.append({"type": "badge", "label": card["legalBasis"][:60], "variant": "info"})
    if card.get("deadline"):
        badges.append({"type": "badge", "label": f"Deadline {card['deadline']}", "variant": "warning"})
    if badges:
        children.append({"type": "group", "direction": "row", "gap": 8, "children": badges})
    if not negative and steps:
        children.append({"type": "text", "value": steps, "style": "muted"})
    evidence = card.get("evidence") or []
    if evidence:
        children.append({"type": "divider"})
        children.append(
            {
                "type": "list",
                "items": [
                    {"type": "text", "value": f"{e['label']}: {e['value']}", "style": "body"}
                    for e in evidence[:8]
                ],
            }
        )
    if card.get("type") == "subscription" and card.get("legalBasis"):
        children.append({"type": "text", "value": card["legalBasis"], "style": "muted"})
    letter = card.get("letter")
    if letter:
        children.append({"type": "divider"})
        children.append({"type": "heading", "value": f"Letter to {card.get('recipient', '')}", "level": 4})
        trimmed = letter if len(letter) <= MAX_LETTER_CHARS else letter[:MAX_LETTER_CHARS] + "…"
        children.append({"type": "text", "value": trimmed, "style": "body"})
    buttons = [
        {
            "type": "button",
            "label": a["label"],
            "primary": bool(a.get("primary")),
            "action": {"selection": a["selection"]},
        }
        for a in card.get("actions", [])
    ]
    if buttons:
        children.append({"type": "group", "direction": "row", "gap": 8, "children": buttons})
    children.append({"type": "text", "value": f"Track all your claims at {WEB_URL}/dashboard", "style": "muted"})
    return {"root": {"type": "section", "title": f"Recoup · {card.get('claimId', '')}", "children": children}}


def _reply(text: str, card: dict | None) -> ChatMessage:
    content: list = [TextContent(type="text", text=text)]
    if card:
        content.append(
            MetadataContent(
                type="metadata",
                metadata={
                    "card_protocol_version": CARD_PROTOCOL_VERSION,
                    "requires_card_interaction": "true",
                    "card_kind": "custom",
                    "card_payload": json.dumps(_card_payload(card)),
                },
            )
        )
    return ChatMessage(timestamp=datetime.now(timezone.utc), msg_id=uuid4(), content=content)


def _normalize(text: str) -> str:
    """Card clicks arrive as a JSON selection; planner-mediated clicks arrive as prose."""
    stripped = text.strip()
    if stripped.startswith("{") and stripped.endswith("}"):
        try:
            data = json.loads(stripped)
            if isinstance(data, dict):
                sel = data.get("selection", data)
                if isinstance(sel, dict) and isinstance(sel.get("action"), str):
                    return json.dumps({"action": sel["action"], "claim_id": str(sel.get("claim_id", ""))})
        except json.JSONDecodeError:
            pass
    return stripped


@chat_proto.on_message(ChatMessage)
async def handle_message(ctx: Context, sender: str, msg: ChatMessage):
    ctx.logger.info(f"chat message from {sender}")
    await ctx.send(
        sender,
        ChatAcknowledgement(timestamp=datetime.now(timezone.utc), acknowledged_msg_id=msg.msg_id),
    )

    text = " ".join(c.text for c in msg.content if isinstance(c, TextContent)).strip()
    if any(isinstance(c, StartSessionContent) for c in msg.content) and not text:
        return
    if any(isinstance(c, EndSessionContent) for c in msg.content) and not text:
        _save(ctx, sender, {})
        return
    if not text:
        return

    session = _load(ctx, sender)
    message = _normalize(text)
    card = (session.get("state") or {}).get("card") or {}

    if re.search(r"\bdemo (reminder|follow[- ]?up)\b", text.lower()):
        if card.get("status") == "filed":
            await _track(ctx, sender, card, [30])
            await ctx.send(sender, _reply(f"Done. Recoup's Follow-up agent will check on your {card.get('recipient') or 'claim'} claim in 30 seconds, the same way it does on day 14 and day 28.", None))
        else:
            await ctx.send(sender, _reply("File a claim first, then say “demo reminder” and the Follow-up agent will check on it in 30 seconds.", None))
        return

    helper = _route(message, session)
    if helper:
        _set_pending(ctx, sender, {"text": text, "message": message, "helper": helper, "at": time.time()})
        await ctx.send(helper, Task(user=sender, message=message, history=session.get("history", [])[-8:], state=session.get("state")))
        ctx.logger.info(f"delegated to {HELPERS[helper]} agent")
        return

    data = _engine(ctx, sender, message, session)
    if data is None:
        await ctx.send(sender, _reply("Recoup is having trouble reaching its claim engine. Please try again in a moment.", None))
        return
    await _finish(ctx, sender, text, session, data, None)


def _pending(ctx: Context) -> dict:
    raw = ctx.storage.get("pending")
    return json.loads(raw) if isinstance(raw, str) and raw else {}


def _set_pending(ctx: Context, user: str, value: dict | None) -> None:
    pending = _pending(ctx)
    if value:
        pending[user] = value
    else:
        pending.pop(user, None)
    ctx.storage.set("pending", json.dumps(pending))


def _kind(low: str) -> str | None:
    if re.search(FLIGHT_NO_RE, low) and re.search(r"\bflights?\b", low):
        return "flight"
    if re.search(INVOICE_RE, low):
        return "invoice"
    if re.search(REFUND_RE, low):
        return "subscription"
    if re.search(FLIGHT_RE, low):
        return "flight"
    return None


def _specialist(kind: str | None, state: dict) -> str | None:
    if kind == "subscription" and (state.get("fields") or {}).get("category") == "freelance":
        kind = "invoice"
    return {"flight": FLIGHT_AGENT, "invoice": INVOICE_AGENT, "subscription": REFUND_AGENT}.get(kind or "")


def _route(message: str, session: dict) -> str | None:
    state = session.get("state") or {}
    card = state.get("card") or {}
    low = re.sub(r"\S+@\S+", " ", message.lower())
    try:
        action = json.loads(message).get("action") if message.startswith("{") else None
    except (json.JSONDecodeError, AttributeError):
        action = None
    if action == "draft_letter" or (not action and card.get("status") == "eligible" and re.search(r"\b(draft|write)\b.*\b(letter|claim|request)\b|^(yes|yes please)$", low)):
        return LETTER_AGENT
    if action:
        return None
    kind = _kind(low)
    if card:
        new_claim = kind == "flight" and re.search(FLIGHT_NO_RE, low) or (kind and kind != card.get("type"))
        return _specialist(kind, {}) if new_claim else None
    if state.get("type"):
        return _specialist(state["type"], state)
    return _specialist(kind, state)


def _engine(ctx: Context, sender: str, message: str, session: dict) -> dict | None:
    try:
        res = requests.post(
            f"{ENGINE_URL}/api/engine",
            json={"message": message, "history": session.get("history", [])[-8:], "state": session.get("state")},
            headers={"x-recoup-source": "agent", "x-recoup-sender": sender, "x-recoup-agent-token": AGENT_TOKEN},
            timeout=40,
        )
        res.raise_for_status()
        return res.json()
    except Exception as exc:  # noqa: BLE001
        ctx.logger.error(f"engine error: {exc}")
        return None


async def _finish(ctx: Context, sender: str, text: str, session: dict, data: dict, helper: str | None) -> None:
    before = ((session.get("state") or {}).get("card") or {}).get("status")
    history = session.get("history", []) + [
        {"role": "user", "content": text},
        {"role": "assistant", "content": data.get("reply", "")},
    ]
    _save(ctx, sender, {"state": data.get("state"), "history": history[-12:]})

    reply = data.get("reply", "")
    if data.get("suggestions") and not data.get("card"):
        reply += "\n\nFor example: " + " · ".join(f"“{s}”" for s in data["suggestions"][:3])
    card = data.get("card") or {}
    if card.get("letter") and card.get("status") == "drafted" and before != "drafted":
        letter = card["letter"] if len(card["letter"]) <= MAX_LETTER_CHARS else card["letter"][:MAX_LETTER_CHARS] + "…"
        where = next((e["value"] for e in card.get("evidence", []) if e.get("label") == "Where to send"), None)
        reply += f"\n\n---\n\n{letter}\n\n---"
        if where:
            reply += f"\n\n**Send it here:** {where}"
    if helper:
        reply += f"\n\n_Handled by Recoup's {helper} agent._"
    if card.get("status") == "filed" and before != "filed":
        await _track(ctx, sender, card, [d * 86400 for d in FOLLOW_UP_DAYS])
        reply += "\n\n_Recoup's Follow-up agent will check in with you here on day 14 and day 28._"
    elif card.get("status") == "paid" and before != "paid" and card.get("claimId"):
        await ctx.send(FOLLOWUP_AGENT, StopTracking(user=sender, claim_id=card["claimId"]))
    await ctx.send(sender, _reply(reply, data.get("card")))

    if card.get("status") == "paid" and card.get("amountUsd"):
        await _request_fee(ctx, sender, card)


async def _track(ctx: Context, sender: str, card: dict, due: list[int]) -> None:
    await ctx.send(
        FOLLOWUP_AGENT,
        TrackClaim(user=sender, claim_id=card.get("claimId", ""), company=card.get("recipient") or "The company", title=card.get("title", "claim"), due_in_seconds=due),
    )


@agent.on_message(model=TaskResult)
async def handle_result(ctx: Context, sender: str, msg: TaskResult):
    if sender not in HELPERS:
        return
    pending = _pending(ctx).get(msg.user)
    if not pending:
        return
    _set_pending(ctx, msg.user, None)
    session = _load(ctx, msg.user)
    data = msg.data
    if data is None:
        data = _engine(ctx, msg.user, pending["message"], session)
        if data is None:
            await ctx.send(msg.user, _reply("Recoup is having trouble reaching its claim engine. Please try again in a moment.", None))
            return
    await _finish(ctx, msg.user, pending["text"], session, data, HELPERS[sender] if msg.data else None)


@agent.on_interval(period=3.0)
async def rescue_stalled(ctx: Context):
    for user, pending in _pending(ctx).items():
        if time.time() - pending["at"] < HELPER_TIMEOUT:
            continue
        _set_pending(ctx, user, None)
        ctx.logger.warning(f"{HELPERS.get(pending['helper'])} agent timed out, answering directly")
        session = _load(ctx, user)
        data = _engine(ctx, user, pending["message"], session)
        if data:
            await _finish(ctx, user, pending["text"], session, data, None)


@agent.on_message(model=FollowUpDue)
async def handle_follow_up(ctx: Context, sender: str, msg: FollowUpDue):
    if sender != FOLLOWUP_AGENT:
        return
    card = ((_load(ctx, msg.user).get("state") or {}).get("card") or {})
    if card.get("claimId") != msg.claim_id or card.get("status") != "filed":
        return
    when = f"day {msg.days}" if msg.days >= 7 else "a check-in"
    text = (
        f"Follow-up ({when}): has {msg.company} paid your claim yet ({msg.title})?\n\n"
        "If they refused or haven't replied, tap below and Recoup writes the next step: a regulator complaint, card dispute or final demand."
        "\n\n_Sent by Recoup's Follow-up agent._"
    )
    await ctx.send(msg.user, _reply(text, card))
    ctx.logger.info(f"follow-up sent for {msg.claim_id}")


def _fet_usd() -> float | None:
    try:
        r = requests.get(
            "https://api.coingecko.com/api/v3/simple/price?ids=fetch-ai&vs_currencies=usd", timeout=10
        )
        return float(r.json()["fetch-ai"]["usd"])
    except Exception:  # noqa: BLE001
        return None


async def _request_fee(ctx: Context, sender: str, card: dict) -> None:
    claim_id = card.get("claimId", "")
    paid = json.loads(ctx.storage.get("fees") or "{}")
    if claim_id in paid:
        return
    fee_usd = round(float(card["amountUsd"]) * SUCCESS_FEE, 2)
    price = _fet_usd()
    if not price:
        return
    fet = f"{fee_usd / price:.2f}"
    await ctx.send(
        sender,
        RequestPayment(
            accepted_funds=[Funds(amount=fet, currency="FET", payment_method="fet_direct")],
            recipient=str(agent.wallet.address()),
            deadline_seconds=3600,
            reference=claim_id,
            description=f"Recoup success fee: 20% of ${card['amountUsd']:,.0f} recovered (${fee_usd:,.2f})",
            metadata={"claim_id": claim_id, "fee_usd": f"{fee_usd:.2f}"},
        ),
    )
    ctx.logger.info(f"requested fee {fet} FET (${fee_usd}) for {claim_id} from {sender}")


@payment_proto.on_message(CommitPayment)
async def handle_commit(ctx: Context, sender: str, msg: CommitPayment):
    paid = json.loads(ctx.storage.get("fees") or "{}")
    paid[msg.reference or msg.transaction_id] = {
        "tx": msg.transaction_id,
        "amount": msg.funds.amount,
        "currency": msg.funds.currency,
        "from": sender,
        "at": datetime.now(timezone.utc).isoformat(),
    }
    ctx.storage.set("fees", json.dumps(paid))
    ctx.logger.info(f"fee committed {msg.funds.amount} {msg.funds.currency} tx={msg.transaction_id}")
    await ctx.send(sender, CompletePayment(transaction_id=msg.transaction_id))
    await ctx.send(sender, _reply(f"Thanks, your success fee was received (transaction {msg.transaction_id[:12]}…). Your claim is closed.", None))


@payment_proto.on_message(RejectPayment)
async def handle_reject(ctx: Context, sender: str, msg: RejectPayment):
    ctx.logger.info(f"fee rejected by {sender}: {msg.reason}")
    await ctx.send(sender, _reply("No problem. Nothing has been charged.", None))


@chat_proto.on_message(ChatAcknowledgement)
async def handle_ack(ctx: Context, sender: str, msg: ChatAcknowledgement):
    pass


agent.include(chat_proto, publish_manifest=True)
agent.include(payment_proto, publish_manifest=True)

if __name__ == "__main__":
    agent.run()
