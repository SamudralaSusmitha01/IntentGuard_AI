from sqlalchemy import (
    DateTime,
    INTEGER,
    String,
    TEXT,
    ForeignKey,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Activity(Base):
    __tablename__ = "activities"

    activity_id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    session_id: Mapped[int] = mapped_column(
        ForeignKey("focus_sessions.session_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    application_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    window_title: Mapped[str | None] = mapped_column(
        TEXT,
        nullable=True,
    )

    activity_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    start_time: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    end_time: Mapped[DateTime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    session: Mapped["FocusSession"] = relationship(
        "FocusSession",
        back_populates="activities",
    )

    distractions: Mapped[list["Distraction"]] = relationship(
        "Distraction",
        back_populates="activity",
    )