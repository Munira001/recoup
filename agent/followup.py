"""Recoup Follow-up agent.

Tracks filed claims for the Recoup coordinator and tells it when a follow-up is
due (day 14 and day 28 after filing), so Recoup can message the user in ASI:One.
At most one follow-up per user per day, and only between 09:00 and 20:00 UTC.
"""

import json
import time

from uagents import Agent, Context

# __MODELS__

COORDINATOR = "__COORDINATOR__"

agent = Agent()


def _load(ctx: Context) -> dict:
    raw = ctx.storage.get("claims")
    return json.loads(raw) if isinstance(raw, str) else (raw or {})


def _save(ctx: Context, claims: dict) -> None:
    ctx.storage.set("claims", json.dumps(claims))


@agent.on_message(model=TrackClaim)
async def track(ctx: Context, sender: str, msg: TrackClaim):
    if sender != COORDINATOR:
        return
    claims = _load(ctx)
    now = time.time()
    key = f"{msg.user}|{msg.claim_id}"
    c = claims.get(key) or {"user": msg.user, "claim_id": msg.claim_id, "filed": now, "due": []}
    c.update(company=msg.company, title=msg.title)
    c["due"] = sorted(c["due"] + [now + s for s in msg.due_in_seconds])
    claims[key] = c
    _save(ctx, claims)
    ctx.logger.info(f"tracking {msg.claim_id} ({msg.company}), {len(c['due'])} follow-ups scheduled")


@agent.on_message(model=StopTracking)
async def stop(ctx: Context, sender: str, msg: StopTracking):
    if sender != COORDINATOR:
        return
    claims = _load(ctx)
    if claims.pop(f"{msg.user}|{msg.claim_id}", None):
        _save(ctx, claims)
        ctx.logger.info(f"stopped tracking {msg.claim_id}")


DAY_START, DAY_END = 9, 20


@agent.on_interval(period=10.0)
async def check_due(ctx: Context):
    now = time.time()
    if not DAY_START <= time.gmtime(now).tm_hour < DAY_END:
        return
    claims = _load(ctx)
    today = time.strftime("%Y-%m-%d", time.gmtime(now))
    raw = ctx.storage.get("last_sent")
    last_sent = json.loads(raw) if isinstance(raw, str) else (raw or {})
    changed = False
    for key, c in list(claims.items()):
        if c["due"] and c["due"][0] <= now and last_sent.get(c["user"]) != today:
            last_sent[c["user"]] = today
            c["due"].pop(0)
            days = max(1, round((now - c["filed"]) / 86400))
            await ctx.send(
                COORDINATOR,
                FollowUpDue(user=c["user"], claim_id=c["claim_id"], company=c["company"], title=c["title"], days=days),
            )
            ctx.logger.info(f"follow-up due for {c['claim_id']} (day {days})")
            changed = True
        if not c["due"]:
            claims.pop(key)
            changed = True
    if changed:
        _save(ctx, claims)
        ctx.storage.set("last_sent", json.dumps(last_sent))
