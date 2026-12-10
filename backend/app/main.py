from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.routes.auth import router as auth_router
from app.routes.intentions import router as intentions_router
from app.routes.focus_sessions import router as focus_sessions_router
from app.routes.activities import router as activities_router
from app.routes.distractions import router as distractions_router
from app.routes.interventions import router as interventions_router
from app.routes.memory import router as memory_router

app = FastAPI(
    title="IntentGuard AI API",
    description="Backend API for IntentGuard AI",
    version="1.0.0",
)

# Register API routers
app.include_router(auth_router)
app.include_router(intentions_router)
app.include_router(focus_sessions_router)
app.include_router(activities_router)
app.include_router(distractions_router)
app.include_router(interventions_router)
app.include_router(memory_router)

@app.get("/")
def root():
    return {"message": "IntentGuard AI Backend is running"}


@app.get("/health/database")
def database_health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {
            "status": "connected",
            "database": "PostgreSQL",
        }
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )