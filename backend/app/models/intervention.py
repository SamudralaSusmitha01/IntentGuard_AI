from sqlalchemy import (
    DateTime,
    String,
    TEXT,
    ForeignKey,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Intervention(Base):
    __tablename__ = "interventions"

    intervention_id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    distraction_id: Mapped[int] = mapped_column(
        ForeignKey("distractions.distraction_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    intervention_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    message: Mapped[str | None] = mapped_column(
        TEXT,
        nullable=True,
    )

    triggered_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    delivery_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    # Relationships
    distraction: Mapped["Distraction"] = relationship(
        "Distraction",
        back_populates="interventions",
    )

    feedback: Mapped[list["Feedback"]] = relationship(
        "Feedback",
        back_populates="intervention",
        cascade="all, delete-orphan",
    )