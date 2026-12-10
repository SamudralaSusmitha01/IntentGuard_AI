from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.focus_session import FocusSession
from app.models.distraction import Distraction
from app.models.intervention import Intervention
from app.models.feedback import Feedback

from app.schemas.intervention import (
    InterventionCreate,
    InterventionStatusUpdate,
    InterventionResponse,
    FeedbackCreate,
    FeedbackResponse,
)


router = APIRouter(tags=["Intervention Management"])


# --------------------------------------------------
# CREATE INTERVENTION
# --------------------------------------------------

@router.post(
    "/distractions/{distraction_id}/interventions",
    response_model=InterventionResponse,
    status_code=201,
)
def create_intervention(
    distraction_id: int,
    payload: InterventionCreate,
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

    if not distraction:
        raise HTTPException(
            status_code=404,
            detail="Distraction not found",
        )

    intervention_type = payload.intervention_type.strip()

    if not intervention_type:
        raise HTTPException(
            status_code=422,
            detail="Intervention type cannot be empty",
        )

    message = payload.message

    if message is not None:
        message = message.strip() or None

    intervention = Intervention(
        distraction_id=distraction_id,
        intervention_type=intervention_type,
        message=message,
        triggered_at=datetime.now(timezone.utc),
        delivery_status="pending",
    )

    try:
        db.add(intervention)
        db.commit()
        db.refresh(intervention)

        return intervention

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to create intervention",
        )


# --------------------------------------------------
# GET INTERVENTIONS FOR A DISTRACTION
# --------------------------------------------------

@router.get(
    "/distractions/{distraction_id}/interventions",
    response_model=list[InterventionResponse],
)
def get_distraction_interventions(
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

    if not distraction:
        raise HTTPException(
            status_code=404,
            detail="Distraction not found",
        )

    return (
        db.query(Intervention)
        .filter(
            Intervention.distraction_id == distraction_id
        )
        .order_by(Intervention.triggered_at.desc())
        .all()
    )


# --------------------------------------------------
# GET INDIVIDUAL INTERVENTION
# --------------------------------------------------

@router.get(
    "/interventions/{intervention_id}",
    response_model=InterventionResponse,
)
def get_intervention(
    intervention_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intervention = (
        db.query(Intervention)
        .join(
            Distraction,
            Intervention.distraction_id == Distraction.distraction_id,
        )
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(
            Intervention.intervention_id == intervention_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if not intervention:
        raise HTTPException(
            status_code=404,
            detail="Intervention not found",
        )

    return intervention


# --------------------------------------------------
# UPDATE INTERVENTION DELIVERY STATUS
# --------------------------------------------------

@router.patch(
    "/interventions/{intervention_id}/status",
    response_model=InterventionResponse,
)
def update_intervention_status(
    intervention_id: int,
    payload: InterventionStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intervention = (
        db.query(Intervention)
        .join(
            Distraction,
            Intervention.distraction_id == Distraction.distraction_id,
        )
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(
            Intervention.intervention_id == intervention_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if not intervention:
        raise HTTPException(
            status_code=404,
            detail="Intervention not found",
        )

    intervention.delivery_status = payload.delivery_status

    try:
        db.commit()
        db.refresh(intervention)

        return intervention

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update intervention status",
        )


# --------------------------------------------------
# CREATE FEEDBACK
# --------------------------------------------------

@router.post(
    "/interventions/{intervention_id}/feedback",
    response_model=FeedbackResponse,
    status_code=201,
)
def create_feedback(
    intervention_id: int,
    payload: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intervention = (
        db.query(Intervention)
        .join(
            Distraction,
            Intervention.distraction_id == Distraction.distraction_id,
        )
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(
            Intervention.intervention_id == intervention_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if not intervention:
        raise HTTPException(
            status_code=404,
            detail="Intervention not found",
        )

    feedback = Feedback(
        intervention_id=intervention_id,
        user_response=(
            payload.user_response.strip()
            if payload.user_response
            else None
        ),
        feedback_text=(
            payload.feedback_text.strip()
            if payload.feedback_text
            else None
        ),
        created_at=datetime.now(timezone.utc),
    )

    try:
        db.add(feedback)
        db.commit()
        db.refresh(feedback)

        return feedback

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to create feedback",
        )


# --------------------------------------------------
# GET FEEDBACK FOR AN INTERVENTION
# --------------------------------------------------

@router.get(
    "/interventions/{intervention_id}/feedback",
    response_model=list[FeedbackResponse],
)
def get_intervention_feedback(
    intervention_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intervention = (
        db.query(Intervention)
        .join(
            Distraction,
            Intervention.distraction_id == Distraction.distraction_id,
        )
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(
            Intervention.intervention_id == intervention_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if not intervention:
        raise HTTPException(
            status_code=404,
            detail="Intervention not found",
        )

    return (
        db.query(Feedback)
        .filter(
            Feedback.intervention_id == intervention_id
        )
        .order_by(Feedback.created_at.desc())
        .all()
    )


# --------------------------------------------------
# GET INDIVIDUAL FEEDBACK
# --------------------------------------------------

@router.get(
    "/feedback/{feedback_id}",
    response_model=FeedbackResponse,
)
def get_feedback(
    feedback_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    feedback = (
        db.query(Feedback)
        .join(
            Intervention,
            Feedback.intervention_id == Intervention.intervention_id,
        )
        .join(
            Distraction,
            Intervention.distraction_id == Distraction.distraction_id,
        )
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(
            Feedback.feedback_id == feedback_id,
            FocusSession.user_id == current_user.user_id,
        )
        .first()
    )

    if not feedback:
        raise HTTPException(
            status_code=404,
            detail="Feedback not found",
        )

    return feedback