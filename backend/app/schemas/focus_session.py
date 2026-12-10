from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class FocusSessionCreate(BaseModel):
    intention_id: int = Field(gt=0)


class FocusSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    session_id: int
    user_id: int
    intention_id: int
    start_time: datetime
    end_time: datetime | None
    status: str
    total_focus_duration: int


class FocusSessionStatistics(BaseModel):
    session_id: int
    status: str
    total_focus_duration: int

    activity_count: int
    distraction_count: int
    total_distraction_duration: int

    average_severity_score: float | None
    average_confidence_score: float | None