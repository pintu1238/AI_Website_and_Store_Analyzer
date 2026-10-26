from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field, HttpUrl


class WebsiteCreateRequest(BaseModel):
    url: str = Field(min_length=3, max_length=2048)
    display_name: str | None = Field(default=None, max_length=120)


class WebsiteUpdateRequest(BaseModel):
    display_name: str | None = Field(default=None, max_length=120)


class WebsiteResponse(BaseModel):
    id: UUID
    url: HttpUrl
    domain: str
    display_name: str | None
    archived_at: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class WebsiteListResponse(BaseModel):
    items: list[WebsiteResponse]
    total: int