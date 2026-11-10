"""Pydantic schemas for AI recommendations (API + Ollama JSON)."""

from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from utils.heading_case import format_audit_narrative


class RecommendationItem(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    detail: str = Field(min_length=1, max_length=4000)
    checklist_code: str | None = Field(default=None, max_length=64)
    priority: Literal["high", "medium", "low"] | None = "medium"


class OllamaRecommendationsPayload(BaseModel):
    """Strict JSON shape requested from the model."""

    items: list[RecommendationItem] = Field(default_factory=list, max_length=12)


class RecommendationsResponse(BaseModel):
    audit_id: UUID
    source: Literal["ollama", "template_fallback", "unavailable"]
    model: str | None = None
    items: list[RecommendationItem] = Field(default_factory=list)
    message: str | None = None
    created_at: datetime | None = None
