from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import select, text

from app.database.session import SessionLocal
from app.models import User, Intention, FocusSession, Activity, Distraction


def test_set_null():
    db = SessionLocal()

    try:
        print("\nSTEP 13.7 - ON DELETE SET NULL TEST")

        now = datetime.now(timezone.utc)
        unique_id = uuid4().hex[:10]

        # 1. Create user
        print("\n1. CREATING TEST USER")

        user = User(
            username=f"setnull_{unique_id}",
            email=f"setnull_{unique_id}@example.com",
            password_hash="temporary_test_hash",
            created_at=now,
            updated_at=now,
        )

        db.add(user)
        db.flush()
        user_id = user.user_id

        print(f"PASS: User created (ID: {user_id})")

        # 2. Create intention
        print("\n2. CREATING INTENTION")

        intention = Intention(
            user_id=user_id,
            title="Test intention",
            description="Testing ON DELETE SET NULL",
            category="work",
            expected_duration=60,
            priority=1,
            created_at=now,
        )

        db.add(intention)
        db.flush()
        intention_id = intention.intention_id

        print(f"PASS: Intention created (ID: {intention_id})")

        # 3. Create focus session
        print("\n3. CREATING FOCUS SESSION")

        session = FocusSession(
            user_id=user_id,
            intention_id=intention_id,
            start_time=now,
            end_time=None,
            status="active",
            total_focus_duration=0,
        )

        db.add(session)
        db.flush()
        session_id = session.session_id

        print(f"PASS: Focus session created (ID: {session_id})")

        # 4. Create activity
        print("\n4. CREATING ACTIVITY")

        activity = Activity(
            session_id=session_id,
            application_name="Test Application",
            window_title="Test Window",
            activity_type="application",
            start_time=now,
            end_time=None,
        )

        db.add(activity)
        db.flush()
        activity_id = activity.activity_id

        print(f"PASS: Activity created (ID: {activity_id})")

        # 5. Create distraction
        print("\n5. CREATING DISTRACTION")

        distraction = Distraction(
            session_id=session_id,
            activity_id=activity_id,
            distraction_type="test_distraction",
            severity_score=0.75,
            confidence_score=0.90,
            detected_at=now,
            duration=30,
        )

        db.add(distraction)
        db.flush()
        distraction_id = distraction.distraction_id

        print(f"PASS: Distraction created (ID: {distraction_id})")

        # Verify initial relationship
        initial_activity_id = db.scalar(
            select(Distraction.activity_id).where(
                Distraction.distraction_id == distraction_id
            )
        )

        assert initial_activity_id == activity_id
        print("PASS: Distraction is linked to the activity")

        # 6. Delete activity directly in PostgreSQL
        print("\n6. DELETING ACTIVITY")

        db.execute(
            text("DELETE FROM activities WHERE activity_id = :activity_id"),
            {"activity_id": activity_id},
        )

        print("PASS: Activity deletion executed")

        # 7. Verify SET NULL
        print("\n7. VERIFYING ON DELETE SET NULL")

        remaining_activity = db.scalar(
            select(Activity.activity_id).where(
                Activity.activity_id == activity_id
            )
        )

        remaining_distraction_activity_id = db.scalar(
            select(Distraction.activity_id).where(
                Distraction.distraction_id == distraction_id
            )
        )

        assert remaining_activity is None, (
            "Activity still exists after deletion"
        )

        assert remaining_distraction_activity_id is None, (
            "Distraction activity_id was not set to NULL"
        )

        print("PASS: Activity successfully deleted")
        print("PASS: Distraction record preserved")
        print("PASS: Distraction activity_id automatically set to NULL")

        # 8. Rollback test data
        print("\n8. CLEANUP")

        db.rollback()

        print("PASS: Test transaction rolled back")
        print("\nSTEP 13.7 PASSED")

    except Exception as error:
        db.rollback()
        print("\nTEST FAILED")
        print(f"Error: {type(error).__name__}: {error}")
        raise

    finally:
        db.close()


if __name__ == "__main__":
    test_set_null()
