from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class AdminDayCount(BaseModel):
    date: str
    count: int


class AdminStatusCount(BaseModel):
    status: str
    count: int


class AdminScoreBucket(BaseModel):
    label: str
    count: int


class AdminChecklistFailItem(BaseModel):
    code: str
    label: str
    count: int
    pct: float


class AdminRunningAuditItem(BaseModel):
    id: UUID
    domain: str | None = None
    user_email: str | None = None
    status: str
    progress: int
    created_at: datetime


class AdminFailedAuditItem(BaseModel):
    id: UUID
    domain: str | None = None
    user_email: str | None = None
    status: str
    error_message: str | None = None
    created_at: datetime


class AdminSignupItem(BaseModel):
    id: UUID
    full_name: str
    email: str
    created_at: datetime


class AdminHealthPill(BaseModel):
    name: str
    status: str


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
    scans_by_day: list[AdminDayCount] = []
    status_mix: list[AdminStatusCount] = []
    score_distribution: list[AdminScoreBucket] = []
    top_failing_points: list[AdminChecklistFailItem] = []
    running_pipeline: list[AdminRunningAuditItem] = []
    recent_failed: list[AdminFailedAuditItem] = []
    recent_signups: list[AdminSignupItem] = []
    health: list[AdminHealthPill] = []
    users_sparkline: list[int] = []
    stores_sparkline: list[int] = []
    scans_sparkline: list[int] = []
    scores_sparkline: list[float | None] = []


class AdminUserListItem(BaseModel):
    id: UUID
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
    websites_count: int
    audits_count: int
    last_audit_at: datetime | None = None

    model_config = {"from_attributes": True}


class AdminUserStats(BaseModel):
    users_total: int
    users_active: int
    users_disabled: int
    users_new_7d: int


class AdminTopScannerItem(BaseModel):
    id: UUID
    full_name: str
    email: str
    audits_count: int


class AdminUserListResponse(BaseModel):
    items: list[AdminUserListItem]
    total: int
    stats: AdminUserStats | None = None
    recent_signups: list[AdminSignupItem] = []
    top_scanners: list[AdminTopScannerItem] = []


class AdminBulkSetActiveRequest(BaseModel):
    user_ids: list[UUID] = Field(default_factory=list, max_length=100)
    is_active: bool
    note: str | None = Field(default=None, max_length=500)


class AdminBulkSetActiveResponse(BaseModel):
    updated: int
    skipped: int
    errors: list[str] = []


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
    error_message: str | None = None
    created_at: datetime
    finished_at: datetime | None


class AdminAuditStats(BaseModel):
    audits_total: int
    audits_completed: int
    audits_failed: int
    audits_running: int


class AdminAuditPipelineItem(BaseModel):
    id: UUID
    domain: str | None = None
    user_email: str | None = None
    status: str
    progress: int
    created_at: datetime


class AdminAuditListResponse(BaseModel):
    items: list[AdminAuditListItem]
    total: int
    stats: AdminAuditStats | None = None
    pipeline: list[AdminAuditPipelineItem] = []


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


class AdminLogStats(BaseModel):
    events_total: int
    events_today: int
    disables: int
    enables: int
    retries: int


class AdminLogListResponse(BaseModel):
    items: list[AdminLogItem]
    total: int
    stats: AdminLogStats | None = None


class AdminSystemPill(BaseModel):
    name: str
    status: str


class AdminSystemErrorItem(BaseModel):
    source: str
    message: str
    at: datetime | None = None


class AdminSystemResponse(BaseModel):
    database: dict
    redis: dict
    ollama: dict
    crawl: dict
    worker: dict = {}
    app_env: str
    app_version: str = "0.1.0"
    api_uptime_seconds: float = 0
    checked_at: datetime | None = None
    health: list[AdminSystemPill] = []
    recent_errors: list[AdminSystemErrorItem] = []
