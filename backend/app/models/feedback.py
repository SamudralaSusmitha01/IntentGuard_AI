from sqlalchemy import (
    DateTime,
    String,
    TEXT,
    ForeignKey,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Feedback(Base):
    __tablename__ = "feedback"

    feedback_id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    intervention_id: Mapped[int] = mapped_column(
        ForeignKey("interventions.intervention_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    user_response: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
    )

    feedback_text: Mapped[str | None] = mapped_column(
        TEXT,
        nullable=True,
    )

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    # Relationship
    intervention: Mapped["Intervention"] = relationship(
        "Intervention",
        back_populates="feedback",
    )