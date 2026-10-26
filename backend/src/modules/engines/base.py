"""Engine contracts (Day 21)."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Protocol
from uuid import UUID

from modules.audits.models import Audit, AuditPage


@dataclass
class EngineFinding:
    category: str
    code: str
    severity: str
    title: str
    detail: str | None = None
    evidence: dict[str, Any] | None = None
    score_impact: float = 0.0
    page_id: UUID | None = None


@dataclass
class EngineResult:
    category: str
    score: float | None
    findings: list[EngineFinding] = field(default_factory=list)


class AuditEngine(Protocol):
    category: str

    def run(self, audit: Audit, pages: list[AuditPage]) -> EngineResult:
        ...
