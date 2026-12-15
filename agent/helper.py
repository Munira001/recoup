"""Recoup __HELPER_TITLE__ agent.

Receives a claim turn from the Recoup coordinator agent, runs the specialised
__HELPER_KIND__ step on the Recoup engine and returns the result.
"""

import requests
from uagents import Agent, Context

# __MODELS__

ENGINE_URL = "__ENGINE_URL__"
AGENT_TOKEN = "__AGENT_TOKEN__"
COORDINATOR = "__COORDINATOR__"
KIND = "__HELPER_KIND__"

agent = Agent()


@agent.on_message(model=Task, replies=TaskResult)
async def handle_task(ctx: Context, sender: str, task: Task):
    if sender != COORDINATOR:
        ctx.logger.warning(f"ignored task from {sender}")
        return
    ctx.logger.info(f"{KIND} task for {task.user[:16]}…")
    try:
        res = requests.post(
            f"{ENGINE_URL}/api/engine",
            json={"message": task.message, "history": task.history[-8:], "state": task.state},
            headers={
                "x-recoup-source": "agent",
                "x-recoup-helper": KIND,
                "x-recoup-sender": task.user,
                "x-recoup-agent-token": AGENT_TOKEN,
            },
            timeout=15,
        )
        res.raise_for_status()
        await ctx.send(sender, TaskResult(user=task.user, helper=KIND, data=res.json()))
    except Exception as exc:  # noqa: BLE001
        ctx.logger.error(f"engine error: {exc}")
        await ctx.send(sender, TaskResult(user=task.user, helper=KIND, error=str(exc)[:200]))
