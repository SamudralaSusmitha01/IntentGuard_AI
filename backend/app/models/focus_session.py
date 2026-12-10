from sqlalchemy import (
    DateTime,
    INTEGER,
    String,
    ForeignKey,
    ForeignKeyConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class FocusSession(Base):
    __tablename__ = "focus_sessions"

    __table_args__ = (
        ForeignKeyConstraint(
            ["user_id", "intention_id"],
            ["intentions.user_id", "intentions.intention_id"],
            name="fk_session_user_intention",
            ondelete="CASCADE",
        ),
    )

    session_id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
    )

    intention_id: Mapped[int] = mapped_column(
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

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    total_focus_duration: Mapped[int] = mapped_column(
        INTEGER,
        nullable=False,
        default=0,
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="focus_sessions",
        foreign_keys=[user_id],
    )
    intention: Mapped["Intention"] = relationship(
        "Intention",
        back_populates="focus_sessions",
        primaryjoin=(
            "and_("
            "Intention.user_id == FocusSession.user_id, "
            "Intention.intention_id == foreign(FocusSession.intention_id)"
            ")"
        ),
        foreign_keys=[intention_id],
    )

    activities: Mapped[list["Activity"]] = relationship(
        "Activity",
        back_populates="session",
        cascade="all, delete-orphan",
    )

    distractions: Mapped[list["Distraction"]] = relationship(
        "Distraction",
        back_populates="session",
        cascade="all, delete-orphan",
    )