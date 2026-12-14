"""Recoup agent for Agentverse / ASI:One.

Speaks the Agent Chat Protocol, forwards each turn to the Recoup claim engine
(Next.js API on Vercel) and renders the result as an interactive ASI:One card.
"""

import json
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

ENGINE_URL = "__ENGINE_URL__"
WEB_URL = "__WEB_URL__"
CARD_PROTOCOL_VERSION = "1"
MAX_LETTER_CHARS = 2400

agent = Agent()
chat_proto = Protocol(spec=chat_protocol_spec)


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
    try:
        res = requests.post(
            f"{ENGINE_URL}/api/engine",
            json={"message": message, "history": session.get("history", [])[-8:], "state": session.get("state")},
            timeout=40,
        )
        res.raise_for_status()
        data = res.json()
    except Exception as exc:  # noqa: BLE001
        ctx.logger.error(f"engine error: {exc}")
        await ctx.send(sender, _reply("Recoup is having trouble reaching its claim engine. Please try again in a moment.", None))
        return

    history = session.get("history", []) + [
        {"role": "user", "content": text},
        {"role": "assistant", "content": data.get("reply", "")},
    ]
    _save(ctx, sender, {"state": data.get("state"), "history": history[-12:]})

    reply = data.get("reply", "")
    if data.get("suggestions") and not data.get("card"):
        reply += "\n\nFor example: " + " · ".join(f"“{s}”" for s in data["suggestions"][:3])
    await ctx.send(sender, _reply(reply, data.get("card")))


@chat_proto.on_message(ChatAcknowledgement)
async def handle_ack(ctx: Context, sender: str, msg: ChatAcknowledgement):
    pass


agent.include(chat_proto, publish_manifest=True)

if __name__ == "__main__":
    agent.run()
