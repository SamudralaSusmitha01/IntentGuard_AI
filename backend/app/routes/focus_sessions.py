from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db
from app.models.intention import Intention
from app.models.focus_session import FocusSession
from app.models.activity import Activity
from app.models.distraction import Distraction
from app.models.user import User
from app.schemas.focus_session import (
    FocusSessionCreate,
    FocusSessionResponse,
    FocusSessionStatistics,
)

router = APIRouter(prefix="/sessions", tags=["Focus Sessions"])


@router.post(
    "",
    response_model=FocusSessionResponse,
    status_code=status.HTTP_201_CREATED,
)
def start_session(
    session_data: FocusSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intention = (
        db.query(Intention)
        .filter(
            Intention.intention_id == session_data.intention_id,
            Intention.user_id == current_user.user_id,
        )
        .first()
    )

    if intention is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Intention not found",
        )

    active_session = (
        db.query(FocusSession)
        .filter(
            FocusSession.user_id == current_user.user_id,
            FocusSession.status == "active",
        )
        .first()
    )

    if active_session is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An active focus session already exists",
        )

    new_session = FocusSession(
        user_id=current_user.user_id,
        intention_id=session_data.intention_id,
        start_time=datetime.now(timezone.utc),
        end_time=None,
        status="active",
        total_focus_duration=0,
    )

    try:
        db.add(new_session)
        db.commit()
        db.refresh(new_session)
        return new_session

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to start focus session",
        )


@router.get("", response_model=list[FocusSessionResponse])
def get_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(FocusSession)
        .filter(FocusSession.user_id == current_user.user_id)
        .order_by(FocusSession.start_time.desc())
        .all()
    )


@router.get("/{session_id}", response_model=FocusSessionResponse)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(FocusSession)
        .filter(
            FocusSession.session_id == session_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Focus session not found",
        )

    return session


@router.put("/{session_id}/end", response_model=FocusSessionResponse)
def end_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(FocusSession)
        .filter(
            FocusSession.session_id == session_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Focus session not found",
        )

    if session.status != "active":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Focus session has already ended",
        )

    now = datetime.now(timezone.utc)

    start_time = session.start_time
    if start_time.tzinfo is None:
        start_time = start_time.replace(tzinfo=timezone.utc)

    elapsed_seconds = max(0, int((now - start_time).total_seconds()))

    try:
        # Close activities that are still running.
        active_activities = (
            db.query(Activity)
            .filter(
                Activity.session_id == session_id,
                Activity.end_time.is_(None),
            )
            .all()
        )

        for activity in active_activities:
            activity.end_time = now

        session.end_time = now
        session.total_focus_duration = elapsed_seconds
        session.status = "completed"

        db.commit()
        db.refresh(session)

        return session

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to end focus session",
        )


@router.get("/{session_id}/statistics", response_model=FocusSessionStatistics)
def get_session_statistics(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(FocusSession)
        .filter(
            FocusSession.session_id == session_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Focus session not found",
        )

    activities = (
        db.query(Activity)
        .filter(Activity.session_id == session_id)
        .all()
    )

    distractions = (
        db.query(Distraction)
        .filter(Distraction.session_id == session_id)
        .all()
    )

    total_distraction_duration = sum(
        distraction.duration for distraction in distractions
    )

    average_severity = (
        sum(d.severity_score for d in distractions) / len(distractions)
        if distractions else None
    )

    average_confidence = (
        sum(d.confidence_score for d in distractions) / len(distractions)
        if distractions else None
    )

    return FocusSessionStatistics(
        session_id=session.session_id,
        status=session.status,
        total_focus_duration=session.total_focus_duration,
        activity_count=len(activities),
        distraction_count=len(distractions),
        total_distraction_duration=total_distraction_duration,
        average_severity_score=average_severity,
        average_confidence_score=average_confidence,
    )