from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class DistractionCreate(BaseModel):
    activity_id: int | None = Field(default=None, gt=0)

    distraction_type: str = Field(
        min_length=1,
        max_length=100,
    )

    severity_score: float = Field(
        ge=0,
        le=100,
    )

    confidence_score: float = Field(
        ge=0,
        le=100,
    )

    duration: int = Field(
        default=0,
        ge=0,
    )


class DistractionDurationUpdate(BaseModel):
    duration: int = Field(ge=0)


class DistractionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    distraction_id: int
    session_id: int
    activity_id: int | None

    distraction_type: str

    severity_score: float
    confidence_score: float

    detected_at: datetime
    duration: int