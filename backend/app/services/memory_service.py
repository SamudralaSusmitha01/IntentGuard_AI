from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.user_preference import UserPreference
from app.models.focus_session import FocusSession
from app.models.activity import Activity
from app.models.distraction import Distraction


def get_memory_summary(db: Session, user_id: int):

    sessions = (
        db.query(FocusSession)
        .filter(FocusSession.user_id == user_id)
    )

    total_sessions = sessions.count()

    completed_sessions = sessions.filter(
        FocusSession.status == "completed"
    ).count()

    total_focus_duration = (
        db.query(
            func.coalesce(
                func.sum(FocusSession.total_focus_duration), 0
            )
        )
        .filter(FocusSession.user_id == user_id)
        .scalar()
    )

    session_ids = (
        db.query(FocusSession.session_id)
        .filter(FocusSession.user_id == user_id)
        .subquery()
    )

    total_activities = (
        db.query(func.count(Activity.activity_id))
        .filter(Activity.session_id.in_(session_ids))
        .scalar()
    )

    total_distractions = (
        db.query(func.count(Distraction.distraction_id))
        .filter(Distraction.session_id.in_(session_ids))
        .scalar()
    )

    average_severity = (
        db.query(func.avg(Distraction.severity_score))
        .filter(Distraction.session_id.in_(session_ids))
        .scalar()
    )

    preference = (
        db.query(UserPreference)
        .filter(UserPreference.user_id == user_id)
        .first()
    )

    preferences = None

    if preference:
        preferences = {
            "notification_enabled": preference.notification_enabled,
            "monitoring_interval": preference.monitoring_interval,
            "intervention_sensitivity": preference.intervention_sensitivity,
        }

    return {
        "user_id": user_id,
        "total_sessions": total_sessions,
        "completed_sessions": completed_sessions,
        "total_focus_duration": int(total_focus_duration or 0),
        "total_activities": total_activities or 0,
        "total_distractions": total_distractions or 0,
        "average_distraction_severity": (
            round(float(average_severity), 2)
            if average_severity is not None
            else None
        ),
        "preferences": preferences,
    }


def get_memory_sessions(
    db: Session,
    user_id: int,
    limit: int = 10,
):

    sessions = (
        db.query(FocusSession)
        .filter(FocusSession.user_id == user_id)
        .order_by(FocusSession.start_time.desc())
        .limit(limit)
        .all()
    )

    results = []

    for session in sessions:

        activity_count = (
            db.query(func.count(Activity.activity_id))
            .filter(Activity.session_id == session.session_id)
            .scalar()
        )

        distraction_count = (
            db.query(func.count(Distraction.distraction_id))
            .filter(Distraction.session_id == session.session_id)
            .scalar()
        )

        results.append({
            "session_id": session.session_id,
            "intention_id": session.intention_id,
            "start_time": session.start_time,
            "end_time": session.end_time,
            "status": session.status,
            "total_focus_duration": session.total_focus_duration,
            "activity_count": activity_count or 0,
            "distraction_count": distraction_count or 0,
        })

    return results


def get_activity_patterns(
    db: Session,
    user_id: int,
):

    activities = (
        db.query(Activity)
        .join(
            FocusSession,
            Activity.session_id == FocusSession.session_id,
        )
        .filter(FocusSession.user_id == user_id)
        .order_by(Activity.start_time.desc())
        .all()
    )

    patterns = {}

    for activity in activities:

        key = (
            activity.application_name,
            activity.activity_type,
        )

        if key not in patterns:
            patterns[key] = {
                "application_name": activity.application_name,
                "activity_type": activity.activity_type,
                "usage_count": 0,
                "total_duration": 0,
            }

        patterns[key]["usage_count"] += 1

        if activity.end_time is not None:
            duration = (
                activity.end_time - activity.start_time
            ).total_seconds()

            patterns[key]["total_duration"] += max(
                int(duration), 0
            )

    return sorted(
        patterns.values(),
        key=lambda item: item["usage_count"],
        reverse=True,
    )


def get_distraction_patterns(
    db: Session,
    user_id: int,
):

    results = (
        db.query(
            Distraction.distraction_type,
            func.count(Distraction.distraction_id).label("occurrences"),
            func.avg(Distraction.severity_score).label("average_severity"),
            func.avg(Distraction.confidence_score).label("average_confidence"),
            func.sum(Distraction.duration).label("total_duration"),
        )
        .join(
            FocusSession,
            Distraction.session_id == FocusSession.session_id,
        )
        .filter(FocusSession.user_id == user_id)
        .group_by(Distraction.distraction_type)
        .order_by(
            func.count(Distraction.distraction_id).desc()
        )
        .all()
    )

    return [
        {
            "distraction_type": row.distraction_type,
            "occurrences": row.occurrences,
            "average_severity": round(
                float(row.average_severity), 2
            ),
            "average_confidence": round(
                float(row.average_confidence), 2
            ),
            "total_duration": int(row.total_duration or 0),
        }
        for row in results
    ]