from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ActivityCreate(BaseModel):
    application_name: str = Field(min_length=1, max_length=150)
    window_title: str | None = None
    activity_type: str = Field(min_length=1, max_length=50)


class ActivityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    activity_id: int
    session_id: int
    application_name: str
    window_title: str | None
    activity_type: str
    start_time: datetime
    end_time: datetime | None