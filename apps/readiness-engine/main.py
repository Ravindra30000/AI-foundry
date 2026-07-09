import threading
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, status, Header
from sqlalchemy import text
from sqlalchemy.orm import Session
from database import get_db
from outbox_worker import poll_outbox
from config import SERVICE_SECRET, PORT, MODEL_VERSION

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("readiness_engine")

# Lifespan manager to startup background poller thread
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start polling loop in a background thread
    poller_thread = threading.Thread(target=poll_outbox, daemon=True)
    poller_thread.start()
    logger.info("Outbox poller background thread started.")
    yield
    # Shutdown: Thread is a daemon, will stop when main process exits.
    logger.info("Shutting down readiness engine.")

app = FastAPI(
    title="AI Foundry Readiness Engine",
    version=MODEL_VERSION,
    lifespan=lifespan
)

# Authentication dependency for internal BFF requests
def verify_service_token(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing"
        )
    
    parts = authorization.split(" ")
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization format. Must be 'Bearer <token>'"
        )
    
    token = parts[1]
    if token != SERVICE_SECRET:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Invalid service token"
        )

# =========================================================================
# Read-Only API Endpoints
# =========================================================================

@app.get("/readiness/me", dependencies=[Depends(verify_service_token)])
def get_my_score(user_id: str, db: Session = Depends(get_db)):
    """Retrieve current composite and dimension scores for the user."""
    row = db.execute(
        text(
            """
            SELECT composite, ci_low, ci_high, level, model_version, updated_at
            FROM readiness.scores
            WHERE profile_id = :user_id
            """
        ),
        {"user_id": user_id}
    ).fetchone()
    
    # If no score exists yet, return a cold-start seed (default values)
    if not row:
        return {
            "profile_id": user_id,
            "composite": 50.0,
            "ci_low": 20.6,
            "ci_high": 79.4,
            "level": "L1 (Exploring)",
            "confidence_tier": "Low (Provisional)",
            "model_version": MODEL_VERSION,
            "updated_at": None,
            "is_cold_start": True
        }
        
    # We need the confidence tier, which we can get from the latest snapshot DNA
    # or calculate directly. Let's fetch the latest snapshot to get the DNA
    latest_snapshot = db.execute(
        text(
            """
            SELECT dna
            FROM readiness.snapshots
            WHERE profile_id = :user_id
            ORDER BY created_at DESC
            LIMIT 1
            """
        ),
        {"user_id": user_id}
    ).fetchone()
    
    confidence_tier = "Low (Provisional)"
    dimensions = {}
    
    if latest_snapshot and latest_snapshot[0]:
        import json
        dna_data = latest_snapshot[0]
        if isinstance(dna_data, str):
            dna_data = json.loads(dna_data)
        dimensions = dna_data.get("dimensions", {})
        
        # Determine confidence tier from standard deviation in the composite
        # Since we don't save sigma_comp directly in the scores table, we check snapshot dna.
        # But we can also compute confidence tier or default it. Let's fetch it from DNA.
        # Wait, if we don't have DNA yet (which shouldn't happen if a score row exists), fallback.
        
    # For composite confidence tier, let's look at the average sigma or just check DNA
    return {
        "profile_id": user_id,
        "composite": float(row.composite),
        "ci_low": float(row.ci_low),
        "ci_high": float(row.ci_high),
        "level": row.level,
        "confidence_tier": confidence_tier,
        "model_version": row.model_version,
        "updated_at": row.updated_at,
        "dimensions": dimensions,
        "is_cold_start": False
    }

@app.get("/readiness/me/dna", dependencies=[Depends(verify_service_token)])
def get_my_dna(user_id: str, db: Session = Depends(get_db)):
    """Retrieve detailed dimension scores and weights (DNA)."""
    row = db.execute(
        text(
            """
            SELECT dna, created_at
            FROM readiness.snapshots
            WHERE profile_id = :user_id
            ORDER BY created_at DESC
            LIMIT 1
            """
        ),
        {"user_id": user_id}
    ).fetchone()
    
    if not row:
        # Return default cold-start DNA
        from engine import DIMENSIONS, get_role_weights
        
        # Fetch profession to seed weights
        prof_row = db.execute(
            text("SELECT profession FROM identity.profiles WHERE id = :user_id"),
            {"user_id": user_id}
        ).fetchone()
        profession = prof_row[0] if prof_row else ""
        weights = get_role_weights(profession)
        
        dimensions = {}
        for d in DIMENSIONS:
            dimensions[d] = {
                "score": 50.0,
                "ci_low": 20.6,
                "ci_high": 79.4,
                "mu": 0.0,
                "sigma": 1.0
            }
            
        return {
            "evidence_count": 0,
            "dimensions": dimensions,
            "weights": weights,
            "is_cold_start": True
        }
        
    import json
    dna_data = row[0]
    if isinstance(dna_data, str):
        dna_data = json.loads(dna_data)
        
    return dna_data

@app.get("/readiness/me/history", dependencies=[Depends(verify_service_token)])
def get_my_history(user_id: str, db: Session = Depends(get_db)):
    """Retrieve historical snapshot list (for charts/trends)."""
    rows = db.execute(
        text(
            """
            SELECT id, composite, level, created_at
            FROM readiness.snapshots
            WHERE profile_id = :user_id
            ORDER BY created_at ASC
            """
        ),
        {"user_id": user_id}
    ).fetchall()
    
    history = []
    for r in rows:
        history.append({
            "snapshot_id": str(r.id),
            "composite": float(r.composite),
            "level": r.level,
            "created_at": r.created_at
        })
        
    return history

@app.get("/readiness/me/snapshots/{snapshot_id}", dependencies=[Depends(verify_service_token)])
def get_snapshot(snapshot_id: str, user_id: str, db: Session = Depends(get_db)):
    """Retrieve a specific historical snapshot by ID, ensuring user_id ownership."""
    row = db.execute(
        text(
            """
            SELECT id, composite, ci_low, ci_high, level, model_version, dna, created_at
            FROM readiness.snapshots
            WHERE id = :snapshot_id AND profile_id = :user_id
            """
        ),
        {"snapshot_id": snapshot_id, "user_id": user_id}
    ).fetchone()
    
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Snapshot not found or unauthorized access"
        )
        
    import json
    dna_data = row.dna
    if isinstance(dna_data, str):
        dna_data = json.loads(dna_data)
        
    return {
        "snapshot_id": str(row.id),
        "composite": float(row.composite),
        "ci_low": float(row.ci_low),
        "ci_high": float(row.ci_high),
        "level": row.level,
        "model_version": row.model_version,
        "created_at": row.created_at,
        "dna": dna_data
    }

# Healthcheck
@app.get("/health")
def healthcheck():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=False)
