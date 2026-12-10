from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database.session import get_db

from app.models.user import User
from app.models.focus_session import FocusSession
from app.models.activity import Activity
from app.models.distraction import Distraction

from app.schemas.distraction import (
    DistractionCreate,
    DistractionDurationUpdate,
    DistractionResponse,
)

from app.core.dependencies import get_current_user


router = APIRouter(
    tags=["Distraction Tracking"]
)


# --------------------------------------------------
# CREATE DISTRACTION
# --------------------------------------------------

@router.post(
    "/sessions/{session_id}/distractions",
    response_model=DistractionResponse,
    status_code=201,
)
def create_distraction(
    session_id: int,
    data: DistractionCreate,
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
            status_code=404,
            detail="Focus session not found",
        )

    if session.status != "active" or session.end_time is not None:
        raise HTTPException(
            status_code=409,
            detail="Cannot record distraction in an inactive session",
        )

    if data.activity_id is not None:
        activity = (
            db.query(Activity)
            .filter(
                Activity.activity_id == data.activity_id,
                Activity.session_id == session_id,
            )
            .first()
        )

        if activity is None:
            raise HTTPException(
                status_code=404,
                detail="Activity not found in this focus session",
            )

    distraction = Distraction(
        session_id=session_id,
        activity_id=data.activity_id,
        distraction_type=data.distraction_type.strip(),
        severity_score=data.severity_score,
        confidence_score=data.confidence_score,
        detected_at=datetime.now(timezone.utc),
        duration=data.duration,
    )

    if not distraction.distraction_type:
        raise HTTPException(
            status_code=422,
            detail="Distraction type cannot be empty",
        )

    try:
        db.add(distraction)
        db.commit()
        db.refresh(distraction)

        return distraction

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to record distraction",
        )


# --------------------------------------------------
# GET ALL DISTRACTIONS FOR A SESSION
# --------------------------------------------------

@router.get(
    "/sessions/{session_id}/distractions",
    response_model=list[DistractionResponse],
)
def get_session_distractions(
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
            status_code=404,
            detail="Focus session not found",
        )

    distractions = (
        db.query(Distraction)
        .filter(
            Distraction.session_id == session_id
        )
        .order_by(
            Distraction.detected_at.desc()
        )
        .all()
    )

    return distractions


# --------------------------------------------------
# GET INDIVIDUAL DISTRACTION
# --------------------------------------------------

@router.get(
    "/distractions/{distraction_id}",
    response_model=DistractionResponse,
)
def get_distraction(
    distraction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    distraction = (
        db.query(Distraction)
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(
            Distraction.distraction_id == distraction_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if distraction is None:
        raise HTTPException(
            status_code=404,
            detail="Distraction not found",
        )

    return distraction


# --------------------------------------------------
# UPDATE DISTRACTION DURATION
# --------------------------------------------------

@router.put(
    "/distractions/{distraction_id}/duration",
    response_model=DistractionResponse,
)
def update_distraction_duration(
    distraction_id: int,
    data: DistractionDurationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    distraction = (
        db.query(Distraction)
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(
            Distraction.distraction_id == distraction_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if distraction is None:
        raise HTTPException(
            status_code=404,
            detail="Distraction not found",
        )

    try:
        distraction.duration = data.duration

        db.commit()
        db.refresh(distraction)

        return distraction

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to update distraction duration",
        )