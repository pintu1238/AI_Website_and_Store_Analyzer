from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class AdminOverviewResponse(BaseModel):
    users_total: int
    users_active: int
    websites_total: int
    audits_total: int
    audits_today: int
    audits_7d: int
    audits_failed_7d: int
    audits_running: int
    avg_score_7d: float | None


class AdminUserListItem(BaseModel):
    id: UUID
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
    websites_count: int
    audits_count: int

    model_config = {"from_attributes": True}


class AdminUserListResponse(BaseModel):
    items: list[AdminUserListItem]
    total: int


class AdminWebsiteBrief(BaseModel):
    id: UUID
    domain: str
    normalized_url: str
    status: str
    created_at: datetime


class AdminAuditBrief(BaseModel):
    id: UUID
    status: str
    overall_score: Decimal | None
    domain: str | None = None
    created_at: datetime
    finished_at: datetime | None = None


class AdminUserDetailResponse(BaseModel):
    id: UUID
    email: str
    full_name: str
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    websites: list[AdminWebsiteBrief]
    recent_audits: list[AdminAuditBrief]


class AdminSetActiveRequest(BaseModel):
    is_active: bool
    note: str | None = Field(default=None, max_length=500)


class AdminAuditListItem(BaseModel):
    id: UUID
    status: str
    progress: int
    overall_score: Decimal | None
    user_email: str | None
    domain: str | None
    created_at: datetime
    finished_at: datetime | None


class AdminAuditListResponse(BaseModel):
    items: list[AdminAuditListItem]
    total: int


class AdminLogItem(BaseModel):
    id: UUID
    actor_id: UUID | None
    actor_email: str | None = None
    action: str
    target_type: str
    target_id: str | None
    note: str | None
    meta: dict | None = None
    created_at: datetime


class AdminLogListResponse(BaseModel):
    items: list[AdminLogItem]
    total: int


class AdminSystemResponse(BaseModel):
    database: dict
    redis: dict
    ollama: dict
    crawl: dict
    app_env: str
