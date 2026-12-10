from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db

from app.models.user import User

from app.schemas.memory import (
    MemorySummary,
    MemorySession,
    ActivityPattern,
    DistractionPattern,
)

from app.services.memory_service import (
    get_memory_summary,
    get_memory_sessions,
    get_activity_patterns,
    get_distraction_patterns,
)


router = APIRouter(
    prefix="/memory",
    tags=["Memory Management"],
)


@router.get(
    "/summary",
    response_model=MemorySummary,
)
def memory_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_memory_summary(
        db,
        current_user.user_id,
    )


@router.get(
    "/sessions",
    response_model=list[MemorySession],
)
def memory_sessions(
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_memory_sessions(
        db,
        current_user.user_id,
        limit,
    )


@router.get(
    "/activity-patterns",
    response_model=list[ActivityPattern],
)
def activity_patterns(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_activity_patterns(
        db,
        current_user.user_id,
    )


@router.get(
    "/distraction-patterns",
    response_model=list[DistractionPattern],
)
def distraction_patterns(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_distraction_patterns(
        db,
        current_user.user_id,
    )