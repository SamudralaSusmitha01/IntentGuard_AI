from sqlalchemy import (
    DateTime,
    INTEGER,
    String,
    TEXT,
    ForeignKey,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Intention(Base):
    __tablename__ = "intentions"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "intention_id",
            name="uq_intentions_user_intention",
        ),
    )

    intention_id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        TEXT,
        nullable=True,
    )

    category: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    expected_duration: Mapped[int | None] = mapped_column(
        INTEGER,
        nullable=True,
    )

    priority: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="intentions",
    )

    focus_sessions: Mapped[list["FocusSession"]] = relationship(
        "FocusSession",
        back_populates="intention",
        primaryjoin=(
            "and_("
            "Intention.user_id == FocusSession.user_id, "
            "Intention.intention_id == foreign(FocusSession.intention_id)"
            ")"
        ),
        foreign_keys="FocusSession.intention_id",
    )