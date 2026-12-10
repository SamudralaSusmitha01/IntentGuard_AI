import os
os.environ["DATABASE_URL"] = "postgresql+psycopg://intentguard_app:TestPass123@localhost:5432/intentguard"

from app.main import app
print("FastAPI app imported successfully")