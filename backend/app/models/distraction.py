from sqlalchemy import (
    DateTime,
    INTEGER,
    NUMERIC,
    String,
    ForeignKey,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Distraction(Base):
    __tablename__ = "distractions"

    distraction_id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    session_id: Mapped[int] = mapped_column(
        ForeignKey("focus_sessions.session_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    activity_id: Mapped[int | None] = mapped_column(
        ForeignKey("activities.activity_id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    distraction_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    severity_score: Mapped[float] = mapped_column(
        NUMERIC(5, 2),
        nullable=False,
    )

    confidence_score: Mapped[float] = mapped_column(
        NUMERIC(5, 2),
        nullable=False,
    )

    detected_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    duration: Mapped[int] = mapped_column(
        INTEGER,
        nullable=False,
        default=0,
    )

    # Relationships
    session: Mapped["FocusSession"] = relationship(
        "FocusSession",
        back_populates="distractions",
    )

    activity: Mapped["Activity | None"] = relationship(
        "Activity",
        back_populates="distractions",
    )

    interventions: Mapped[list["Intervention"]] = relationship(
        "Intervention",
        back_populates="distraction",
        cascade="all, delete-orphan",
    )