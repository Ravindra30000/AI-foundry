import os
from dotenv import load_dotenv

# Load env variables from a local .env file if it exists (for local development)
load_dotenv(override=True)

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    # Try parsing from SUPABASE_DB_URL or local env
    DATABASE_URL = os.environ.get("SUPABASE_DB_URL")

SERVICE_SECRET = os.environ.get("SERVICE_SECRET", "super-secret-service-token-change-me")
MODEL_VERSION = os.environ.get("MODEL_VERSION", "v1.0")
PORT = int(os.environ.get("PORT", "8000"))

# Verify vital settings
if not DATABASE_URL:
    # Print warning - it's crucial, but during builds we might not have it yet
    print("WARNING: DATABASE_URL is not set in environment variables!")
else:
    # Replace postgres:// with postgresql:// for SQLAlchemy compatibility if needed
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
