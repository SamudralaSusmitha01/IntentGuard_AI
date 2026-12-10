from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db
from app.models.intention import Intention
from app.models.user import User
from app.schemas.intention import IntentionCreate, IntentionResponse

router = APIRouter(prefix="/intentions", tags=["Intentions"])


@router.post(
    "",
    response_model=IntentionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_intention(
    intention_data: IntentionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_intention = Intention(
        user_id=current_user.user_id,
        title=intention_data.title,
        description=intention_data.description,
        category=intention_data.category,
        expected_duration=intention_data.expected_duration,
        priority=intention_data.priority,
        created_at=datetime.now(timezone.utc),
    )

    try:
        db.add(new_intention)
        db.commit()
        db.refresh(new_intention)
        return new_intention

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create intention",
        )


@router.get("", response_model=list[IntentionResponse])
def get_intentions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Intention)
        .filter(Intention.user_id == current_user.user_id)
        .order_by(Intention.created_at.desc())
        .all()
    )


@router.get("/{intention_id}", response_model=IntentionResponse)
def get_intention(
    intention_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intention = (
        db.query(Intention)
        .filter(
            Intention.intention_id == intention_id,
            Intention.user_id == current_user.user_id,
        )
        .first()
    )

    if intention is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Intention not found",
        )

    return intention

@router.delete("/{intention_id}")
def delete_intention(
    intention_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    intention = (
        db.query(Intention)
        .filter(
            Intention.intention_id == intention_id,
            Intention.user_id == current_user.user_id,
        )
        .first()
    )

    if intention is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Intention not found",
        )

    try:
        db.delete(intention)
        db.commit()

        return {
            "message": "Intention deleted successfully",
            "intention_id": intention_id,
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete intention",
        )