import os
from dotenv import load_dotenv

# Load env variables from a local .env file if it exists
load_dotenv(override=True)

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    DATABASE_URL = os.environ.get("SUPABASE_DB_URL", "")

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# Port to listen on (default 8001 to not conflict with readiness-engine at 8000)
PORT = int(os.environ.get("PORT", "8001"))

# Shared service-to-service authentication secret
SERVICE_SECRET = os.environ.get("SERVICE_SECRET", "super-secret-service-token-change-me")

# LLM Keys
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")

# Supabase Configurations
SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL") or os.environ.get("SUPABASE_URL") or "https://cvtgntpxwoduvqrywtfv.supabase.co"
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")

# Readiness Engine Configs
READINESS_ENGINE_URL = os.environ.get("READINESS_ENGINE_URL", "http://localhost:8000")

# Default model definitions
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-1.5-flash")
