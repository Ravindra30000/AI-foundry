import time
import json
import logging
from typing import Any
from datetime import datetime, timezone
from sqlalchemy import text
from sqlalchemy.orm import Session
from database import SessionLocal
from engine import compute_readiness, DIMENSIONS
from integrity import screen_evidence_event
from config import MODEL_VERSION

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("outbox_worker")

def get_user_profession(db: Session, user_id: str) -> str:
    """Fetch user's profession from identity.profiles table."""
    try:
        # profiles table is in the identity schema
        result = db.execute(
            text("SELECT profession FROM identity.profiles WHERE id = :user_id"),
            {"user_id": user_id}
        ).fetchone()
        if result and result[0]:
            return result[0]
    except Exception as e:
        logger.error(f"Error fetching profession for user {user_id}: {e}")
    return ""

def process_outbox_event(db: Session, event: Any) -> bool:
    """
    Process a single outbox event in a transaction.
    Returns True if successfully processed, False otherwise.
    """
    event_id = event.id
    user_id = str(event.user_id)
    event_type = event.type
    payload = event.payload
    
    logger.info(f"Processing outbox event {event_id} of type {event_type} for user {user_id}")
    
    # We only process assessment and challenge completion events that affect scores
    if event_type not in ["AssessmentCompleted", "ChallengeAttemptCompleted", "evidence_event_received"]:
        # Mark as published anyway, but don't compute score (it's not scoring evidence)
        db.execute(
            text("UPDATE readiness.outbox SET published = true WHERE id = :event_id"),
            {"event_id": event_id}
        )
        return True

    # 1. Screen event using integrity layer
    integrity_gates = screen_evidence_event(event_type, payload)
    
    # Enrich the payload with the integrity gates
    payload_copy = dict(payload)
    payload_copy["integrity_gate"] = integrity_gates
    
    # 2. Insert into readiness.evidence_events (append-only)
    # Note: RLS is bypassed because the connection uses service_role key
    source = payload.get("source", "system")
    db.execute(
        text(
            """
            INSERT INTO readiness.evidence_events (profile_id, type, payload, source, created_at)
            VALUES (:profile_id, :type, :payload, :source, :created_at)
            """
        ),
        {
            "profile_id": user_id,
            "type": event_type,
            "payload": json.dumps(payload_copy),
            "source": source,
            "created_at": datetime.now(timezone.utc)
        }
    )
    
    # 3. Retrieve all historical evidence events for this user to compute updated score
    # Fetch chronologically
    rows = db.execute(
        text("SELECT type, payload, created_at FROM readiness.evidence_events WHERE profile_id = :profile_id ORDER BY created_at ASC"),
        {"profile_id": user_id}
    ).fetchall()
    
    evidence_list = []
    for r in rows:
        evt_payload = r[1]
        if isinstance(evt_payload, str):
            evt_payload = json.loads(evt_payload)
        
        # Ensure timestamp is timezone-aware
        created_at_val = r[2]
        if created_at_val.tzinfo is None:
            created_at_val = created_at_val.replace(tzinfo=timezone.utc)
            
        evidence_list.append({
            "type": r[0],
            "payload": evt_payload,
            "created_at": created_at_val
        })

    # Fetch user's profession
    profession = get_user_profession(db, user_id)
    
    # 4. Compute updated scores using Bayesian engine
    current_time = datetime.now(timezone.utc)
    readiness_result = compute_readiness(profession, evidence_list, current_time)
    
    composite = readiness_result["composite"]
    ci_low = readiness_result["ci_low"]
    ci_high = readiness_result["ci_high"]
    level = readiness_result["level"]
    dna = readiness_result["dna"]
    
    # 5. Upsert into readiness.scores (current state)
    db.execute(
        text(
            """
            INSERT INTO readiness.scores (profile_id, composite, ci_low, ci_high, level, model_version, updated_at, created_at)
            VALUES (:profile_id, :composite, :ci_low, :ci_high, :level, :model_version, now(), now())
            ON CONFLICT (profile_id) DO UPDATE SET
                composite = EXCLUDED.composite,
                ci_low = EXCLUDED.ci_low,
                ci_high = EXCLUDED.ci_high,
                level = EXCLUDED.level,
                model_version = EXCLUDED.model_version,
                updated_at = now()
            """
        ),
        {
            "profile_id": user_id,
            "composite": composite,
            "ci_low": ci_low,
            "ci_high": ci_high,
            "level": level,
            "model_version": MODEL_VERSION
        }
    )
    
    # 6. Insert into readiness.snapshots (append-only history)
    db.execute(
        text(
            """
            INSERT INTO readiness.snapshots (profile_id, composite, ci_low, ci_high, level, model_version, dna, created_at)
            VALUES (:profile_id, :composite, :ci_low, :ci_high, :level, :model_version, :dna, now())
            """
        ),
        {
            "profile_id": user_id,
            "composite": composite,
            "ci_low": ci_low,
            "ci_high": ci_high,
            "level": level,
            "model_version": MODEL_VERSION,
            "dna": json.dumps(dna)
        }
    )
    
    # 7. Mark the outbox event as published
    db.execute(
        text("UPDATE readiness.outbox SET published = true WHERE id = :event_id"),
        {"event_id": event_id}
    )
    
    logger.info(f"Successfully processed outbox event {event_id}. User {user_id} score updated to {composite}")
    return True

def poll_outbox():
    """Main polling loop to run in the background."""
    logger.info("Starting outbox polling loop...")
    while True:
        db: Session = SessionLocal()
        try:
            # Fetch unpublished events. 
            # We select them using a transaction lock FOR UPDATE SKIP LOCKED to prevent duplicate processing by multiple instances
            events = db.execute(
                text(
                    """
                    SELECT id, user_id, aggregate, type, payload
                    FROM readiness.outbox
                    WHERE published = false
                    ORDER BY created_at ASC
                    LIMIT 5
                    FOR UPDATE SKIP LOCKED
                    """
                )
            ).fetchall()
            
            if not events:
                # Sleep if no events to avoid hammering the database
                time.sleep(2.0)
                continue
            
            for event in events:
                try:
                    success = process_outbox_event(db, event)
                    if success:
                        db.commit()
                    else:
                        db.rollback()
                except Exception as e:
                    db.rollback()
                    logger.error(f"Failed to process outbox event {event.id}: {e}", exc_info=True)
                    # For safety, let's mark it as published or log it so it doesn't block the outbox forever
                    # In a production system we might put it in a DLQ or error out. 
                    # Let's log it heavily and mark as published to prevent infinite loop of crashes.
                    try:
                        with SessionLocal() as fail_db:
                            fail_db.execute(
                                text("UPDATE readiness.outbox SET published = true WHERE id = :event_id"),
                                {"event_id": event.id}
                            )
                            fail_db.commit()
                    except Exception as fe:
                        logger.error(f"Failed to quarantine event {event.id}: {fe}")
            
        except Exception as e:
            logger.error(f"Error in outbox polling main loop: {e}", exc_info=True)
            time.sleep(5.0)
        finally:
            db.close()
