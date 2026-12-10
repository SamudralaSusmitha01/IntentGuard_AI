from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db

from app.models.user import User
from app.models.focus_session import FocusSession
from app.models.activity import Activity

from app.schemas.activity import (
    ActivityCreate,
    ActivityResponse,
)


router = APIRouter(
    tags=["Activity Tracking"],
)


# --------------------------------------------------
# CREATE ACTIVITY
# --------------------------------------------------

@router.post(
    "/sessions/{session_id}/activities",
    response_model=ActivityResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_activity(
    session_id: int,
    activity_data: ActivityCreate,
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
            detail="Cannot record activity in an inactive session",
        )

    new_activity = Activity(
        session_id=session_id,
        application_name=activity_data.application_name,
        window_title=activity_data.window_title,
        activity_type=activity_data.activity_type,
        start_time=datetime.now(timezone.utc),
        end_time=None,
    )

    try:
        db.add(new_activity)
        db.commit()
        db.refresh(new_activity)

        return new_activity

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to record activity",
        )


# --------------------------------------------------
# GET ALL ACTIVITIES FOR A SESSION
# --------------------------------------------------

@router.get(
    "/sessions/{session_id}/activities",
    response_model=list[ActivityResponse],
)
def get_session_activities(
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

    activities = (
        db.query(Activity)
        .filter(Activity.session_id == session_id)
        .order_by(Activity.start_time.desc())
        .all()
    )

    return activities


# --------------------------------------------------
# GET ACTIVITY BY ID
# --------------------------------------------------

@router.get(
    "/activities/{activity_id}",
    response_model=ActivityResponse,
)
def get_activity(
    activity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    activity = (
        db.query(Activity)
        .join(
            FocusSession,
            Activity.session_id == FocusSession.session_id,
        )
        .filter(
            Activity.activity_id == activity_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if activity is None:
        raise HTTPException(
            status_code=404,
            detail="Activity not found",
        )

    return activity


# --------------------------------------------------
# END ACTIVITY
# --------------------------------------------------

@router.put(
    "/activities/{activity_id}/end",
    response_model=ActivityResponse,
)
def end_activity(
    activity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    activity = (
        db.query(Activity)
        .join(
            FocusSession,
            Activity.session_id == FocusSession.session_id,
        )
        .filter(
            Activity.activity_id == activity_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if activity is None:
        raise HTTPException(
            status_code=404,
            detail="Activity not found",
        )

    if activity.end_time is not None:
        raise HTTPException(
            status_code=409,
            detail="Activity has already ended",
        )

    try:
        activity.end_time = datetime.now(timezone.utc)

        db.commit()
        db.refresh(activity)

        return activity

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to end activity",
        )