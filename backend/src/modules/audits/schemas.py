from datetime import datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from pydantic import BaseModel, HttpUrl, field_validator, model_validator

from utils.heading_case import format_audit_narrative

from constants.errors import parse_error_code
from constants.progress import progress_stage_label
from constants.report import AUDIT_CATEGORY_KEYS


class AuditWebsiteSummary(BaseModel):
    id: UUID
    url: HttpUrl
    domain: str
    display_name: str | None

    model_config = {"from_attributes": True}


class AuditJobSummary(BaseModel):
    id: UUID
    status: str
    attempts: int
    celery_task_id: str | None
    last_error: str | None
    error_code: str | None = None

    model_config = {"from_attributes": True}

    @model_validator(mode="before")
    @classmethod
    def attach_error_code(cls, data: Any) -> Any:
        if isinstance(data, dict):
            payload = dict(data)
        else:
            payload = {
                "id": getattr(data, "id", None),
                "status": getattr(data, "status", None),
                "attempts": getattr(data, "attempts", None),
                "celery_task_id": getattr(data, "celery_task_id", None),
                "last_error": getattr(data, "last_error", None),
            }
        payload["error_code"] = parse_error_code(payload.get("last_error"))
        return payload


class AuditFindingItem(BaseModel):
    id: UUID
    category: str
    code: str
    severity: str
    title: str
    detail: str | None = None
    score_impact: float = 0.0
    page_id: UUID | None = None

    model_config = {"from_attributes": True}

    @field_validator("title", "detail", mode="before")
    @classmethod
    def _title_case_narrative(cls, value: object) -> object:
        if value is None or not isinstance(value, str):
            return value
        formatted = format_audit_narrative(value)
        return formatted if formatted is not None else value


class AuditFindingListResponse(BaseModel):
    items: list[AuditFindingItem]
    total: int
    category: str | None = None


class ChecklistItem(BaseModel):
    code: str
    label: str
    present: bool
    description: str
    marks: float
    finding_code: str | None = None
    detail: str | None = None

    @field_validator("label", "description", "detail", mode="before")
    @classmethod
    def _title_case_narrative(cls, value: object) -> object:
        if value is None or not isinstance(value, str):
            return value
        formatted = format_audit_narrative(value)
        return formatted if formatted is not None else value


class AuditCategoryReport(BaseModel):
    audit_id: UUID
    category: str
    label: str
    score: float | None
    weight: float
    formula_version: str
    how_scored: str
    findings: list[AuditFindingItem]
    findings_total: int
    checklist: list[ChecklistItem] = []
    checklist_present: int = 0
    checklist_total: int = 0

    @field_validator("label", "how_scored", mode="before")
    @classmethod
    def _title_case_category_copy(cls, value: object) -> object:
        if not isinstance(value, str):
            return value
        formatted = format_audit_narrative(value)
        return formatted if formatted is not None else value


class AuditResponse(BaseModel):
    id: UUID
    website_id: UUID
    user_id: UUID
    status: str
    progress: int
    progress_stage: str | None = None
    overall_score: Decimal | None
    formula_version: str
    error_message: str | None
    error_code: str | None = None
    pages_count: int | None = None
    pages_fetched: int | None = None
    started_at: datetime | None
    finished_at: datetime | None
    created_at: datetime
    updated_at: datetime
    website: AuditWebsiteSummary | None = None
    job: AuditJobSummary | None = None
    # Overview fields filled by engines (Day 21–25).
    category_scores: dict[str, float | None] | None = None
    summary: str | None = None
    strengths: list[str] = []
    weaknesses: list[str] = []
    findings_preview: list[AuditFindingItem] = []

    model_config = {"from_attributes": True}

    @model_validator(mode="before")
    @classmethod
    def ensure_overview_placeholders(cls, data: Any) -> Any:
        if isinstance(data, dict):
            payload = dict(data)
        else:
            payload = {
                field: getattr(data, field, None)
                for field in (
                    "id",
                    "website_id",
                    "user_id",
                    "status",
                    "progress",
                    "overall_score",
                    "formula_version",
                    "error_message",
                    "pages_count",
                    "pages_fetched",
                    "started_at",
                    "finished_at",
                    "created_at",
                    "updated_at",
                    "website",
                    "job",
                    "category_scores",
                    "summary",
                    "strengths",
                    "weaknesses",
                    "findings_preview",
                )
            }

        stored_scores = payload.get("category_scores")
        merged: dict[str, float | None] = {key: None for key in AUDIT_CATEGORY_KEYS}
        if isinstance(stored_scores, dict):
            for key in AUDIT_CATEGORY_KEYS:
                value = stored_scores.get(key)
                if value is None:
                    merged[key] = None
                else:
                    try:
                        merged[key] = float(value)
                    except (TypeError, ValueError):
                        merged[key] = None
        payload["category_scores"] = merged
        if payload.get("strengths") is None:
            payload["strengths"] = []
        elif not isinstance(payload["strengths"], list):
            payload["strengths"] = list(payload["strengths"])
        if payload.get("weaknesses") is None:
            payload["weaknesses"] = []
        elif not isinstance(payload["weaknesses"], list):
            payload["weaknesses"] = list(payload["weaknesses"])
        if payload.get("findings_preview") is None:
            payload["findings_preview"] = []
        status = str(payload.get("status") or "pending")
        progress = int(payload.get("progress") or 0)
        payload["progress_stage"] = progress_stage_label(status, progress)
        payload["error_code"] = parse_error_code(payload.get("error_message"))
        return payload


class AuditListResponse(BaseModel):
    items: list[AuditResponse]
    total: int


class AuditPageListItem(BaseModel):
    id: UUID
    url: str
    normalized_url: str
    status: str
    title: str | None
    depth: int
    page_type: str = "other"
    status_code: int | None
    error_message: str | None
    error_code: str | None = None
    fetched_at: datetime | None
    # Needed by annotated homepage — frontend skips screenshot fetch without this.
    screenshot_path: str | None = None

    model_config = {"from_attributes": True}

    @model_validator(mode="before")
    @classmethod
    def attach_error_code(cls, data: Any) -> Any:
        if isinstance(data, dict):
            payload = dict(data)
        else:
            payload = {
                "id": getattr(data, "id", None),
                "url": getattr(data, "url", None),
                "normalized_url": getattr(data, "normalized_url", None),
                "status": getattr(data, "status", None),
                "title": getattr(data, "title", None),
                "depth": getattr(data, "depth", None),
                "page_type": getattr(data, "page_type", None) or "other",
                "status_code": getattr(data, "status_code", None),
                "error_message": getattr(data, "error_message", None),
                "fetched_at": getattr(data, "fetched_at", None),
                "screenshot_path": getattr(data, "screenshot_path", None),
            }
        if not payload.get("page_type"):
            payload["page_type"] = "other"
        payload["error_code"] = parse_error_code(payload.get("error_message"))
        return payload


class AuditPageListResponse(BaseModel):
    items: list[AuditPageListItem]
    total: int


class AuditPageDetail(AuditPageListItem):
    content_type: str | None = None
    html_excerpt: str | None = None
    html_storage_key: str | None = None
    screenshot_path: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None

    @model_validator(mode="before")
    @classmethod
    def attach_detail_fields(cls, data: Any) -> Any:
        if isinstance(data, dict):
            payload = dict(data)
        else:
            payload = {
                "id": getattr(data, "id", None),
                "url": getattr(data, "url", None),
                "normalized_url": getattr(data, "normalized_url", None),
                "status": getattr(data, "status", None),
                "title": getattr(data, "title", None),
                "depth": getattr(data, "depth", None),
                "page_type": getattr(data, "page_type", None) or "other",
                "status_code": getattr(data, "status_code", None),
                "error_message": getattr(data, "error_message", None),
                "fetched_at": getattr(data, "fetched_at", None),
                "content_type": getattr(data, "content_type", None),
                "html_excerpt": getattr(data, "html_excerpt", None),
                "html_storage_key": getattr(data, "html_storage_key", None),
                "screenshot_path": getattr(data, "screenshot_path", None),
                "created_at": getattr(data, "created_at", None),
                "updated_at": getattr(data, "updated_at", None),
            }
        if not payload.get("page_type"):
            payload["page_type"] = "other"
        payload["error_code"] = parse_error_code(payload.get("error_message"))
        return payload
