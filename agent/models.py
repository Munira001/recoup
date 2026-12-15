from typing import Dict, List, Optional

from uagents import Model


class Task(Model):
    user: str
    message: str
    history: List[Dict[str, str]] = []
    state: Optional[Dict] = None


class TaskResult(Model):
    user: str
    helper: str
    data: Optional[Dict] = None
    error: Optional[str] = None


class TrackClaim(Model):
    user: str
    claim_id: str
    company: str
    title: str
    due_in_seconds: List[int]


class StopTracking(Model):
    user: str
    claim_id: str


class FollowUpDue(Model):
    user: str
    claim_id: str
    company: str
    title: str
    days: int
