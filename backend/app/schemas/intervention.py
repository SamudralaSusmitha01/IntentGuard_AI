from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class InterventionCreate(BaseModel):
    intervention_type: str = Field(min_length=1, max_length=50)
    message: str | None = None


class InterventionStatusUpdate(BaseModel):
    delivery_status: Literal[
        "pending",
        "sent",
        "delivered",
        "failed",
        "skipped"
    ]


class InterventionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    intervention_id: int
    distraction_id: int
    intervention_type: str
    message: str | None
    triggered_at: datetime
    delivery_status: str


class FeedbackCreate(BaseModel):
    user_response: str | None = Field(default=None, max_length=50)
    feedback_text: str | None = None

    @model_validator(mode="after")
    def validate_feedback(self):
        if not (self.user_response or "").strip() and not (
            self.feedback_text or ""
        ).strip():
            raise ValueError("Provide a user response or feedback text")

        return self


class FeedbackResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    feedback_id: int
    intervention_id: int
    user_response: str | None
    feedback_text: str | None
    created_at: datetime