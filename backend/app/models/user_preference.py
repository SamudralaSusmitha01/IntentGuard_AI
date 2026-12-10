from sqlalchemy import (
    BOOLEAN,
    DateTime,
    INTEGER,
    String,
    ForeignKey,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class UserPreference(Base):
    __tablename__ = "user_preferences"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            name="uq_user_preferences_user_id",
        ),
    )

    preference_id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
    )

    notification_enabled: Mapped[bool] = mapped_column(
        BOOLEAN,
        nullable=False,
    )

    monitoring_interval: Mapped[int] = mapped_column(
        INTEGER,
        nullable=False,
    )

    intervention_sensitivity: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    # Relationship
    user: Mapped["User"] = relationship(
        "User",
        back_populates="preference",
    )