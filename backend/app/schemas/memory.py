from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MemoryPreferences(BaseModel):
    notification_enabled: bool | None
    monitoring_interval: int | None
    intervention_sensitivity: str | None


class MemorySummary(BaseModel):
    user_id: int
    total_sessions: int
    completed_sessions: int
    total_focus_duration: int
    total_activities: int
    total_distractions: int
    average_distraction_severity: float | None
    preferences: MemoryPreferences | None


class MemorySession(BaseModel):
    session_id: int
    intention_id: int
    start_time: datetime
    end_time: datetime | None
    status: str
    total_focus_duration: int
    activity_count: int
    distraction_count: int


class ActivityPattern(BaseModel):
    application_name: str
    activity_type: str
    usage_count: int
    total_duration: int


class DistractionPattern(BaseModel):
    distraction_type: str
    occurrences: int
    average_severity: float
    average_confidence: float
    total_duration: int