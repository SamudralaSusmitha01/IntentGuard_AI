from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class IntentionCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    category: str | None = Field(default=None, max_length=100)
    expected_duration: int | None = Field(default=None, gt=0)
    priority: str = Field(min_length=1, max_length=20)


class IntentionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    category: str | None = Field(default=None, max_length=100)
    expected_duration: int | None = Field(default=None, gt=0)
    priority: str | None = Field(default=None, min_length=1, max_length=20)


class IntentionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    intention_id: int
    user_id: int
    title: str
    description: str | None
    category: str | None
    expected_duration: int | None
    priority: str
    created_at: datetime