from typing import Dict, Any

def screen_evidence_event(event_type: str, payload: Dict[str, Any]) -> Dict[str, int]:
    """
    Screens evidence events against threat vectors (e.g. speed-gaming, zero-attribution AI-ghostwriting).
    Returns a dict mapping each dimension name to an integrity gate value (1 = pass, 0 = quarantine/fail).
    """
    from engine import DIMENSIONS
    
    # Initialize all gates to 1 (passed)
    gates = {d: 1 for d in DIMENSIONS}
    
    # Defense against faking assessment (T1) and ghostwriting (T2)
    # Check if there is behavioral telemetry inside payload
    telemetry = payload.get("behavioral_telemetry", {})
    
    # 1. Test-gaming/speed threshold:
    # If the user completed items faster than 1.5s on average per question, it's flagged
    average_item_duration = telemetry.get("average_item_duration_seconds", None)
    if average_item_duration is not None and average_item_duration < 1.5:
        # Zero-out the weights across all dimensions for this event
        print(f"INTEGRITY ALERT: Event flagged for speed-gaming (avg duration: {average_item_duration}s)")
        for d in DIMENSIONS:
            gates[d] = 0
            
    # 2. Process/Provenance check (AI-ghostwriting defense):
    # Check if human-attribution is zero on some dimensions
    attributions = payload.get("attributions", {})
    for d in DIMENSIONS:
        # If attribution for a dimension is explicitly 0, we gate it out
        if d in attributions and float(attributions[d]) <= 0.0:
            print(f"INTEGRITY ALERT: Dimension {d} flagged for zero human-attribution (potential AI ghostwriting)")
            gates[d] = 0
            
    # 3. CodeSignal-style suspicion score:
    # If a suspicion score is present in the payload telemetry and exceeds threshold (e.g. 80/100), gate out
    suspicion_score = telemetry.get("suspicion_score", 0.0)
    if suspicion_score >= 80.0:
        print(f"INTEGRITY ALERT: Event flagged with high suspicion score: {suspicion_score}")
        for d in DIMENSIONS:
            gates[d] = 0
            
    return gates
