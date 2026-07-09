import math
from datetime import datetime, timezone
from typing import Dict, List, Any, Tuple

DIMENSIONS = [
    "Foundations",
    "Prompting & Direction",
    "Workflow Maturity",
    "Automation & Leverage",
    "Judgment & Decision-Making",
    "Ethics, Safety & Governance",
    "Collaboration & Diffusion",
    "Reflection & Habit"
]

# Role weights w_{role, d} (must sum to 1.0)
ROLE_WEIGHTS = {
    "pm": {
        "Foundations": 0.15,
        "Prompting & Direction": 0.15,
        "Workflow Maturity": 0.20,
        "Automation & Leverage": 0.05,
        "Judgment & Decision-Making": 0.25,
        "Ethics, Safety & Governance": 0.10,
        "Collaboration & Diffusion": 0.05,
        "Reflection & Habit": 0.05
    },
    "dev": {
        "Foundations": 0.15,
        "Prompting & Direction": 0.10,
        "Workflow Maturity": 0.15,
        "Automation & Leverage": 0.25,
        "Judgment & Decision-Making": 0.20,
        "Ethics, Safety & Governance": 0.05,
        "Collaboration & Diffusion": 0.05,
        "Reflection & Habit": 0.05
    },
    "mkt": {
        "Foundations": 0.15,
        "Prompting & Direction": 0.25,
        "Workflow Maturity": 0.20,
        "Automation & Leverage": 0.10,
        "Judgment & Decision-Making": 0.10,
        "Ethics, Safety & Governance": 0.10,
        "Collaboration & Diffusion": 0.05,
        "Reflection & Habit": 0.05
    }
}

# Decay rate lambda_d per dimension
DECAY_RATES = {
    "Foundations": 0.003,              # slower decay
    "Prompting & Direction": 0.010,    # fast-moving field
    "Workflow Maturity": 0.005,
    "Automation & Leverage": 0.008,    # fast-moving tools
    "Judgment & Decision-Making": 0.004,
    "Ethics, Safety & Governance": 0.004,
    "Collaboration & Diffusion": 0.005,
    "Reflection & Habit": 0.003
}

def get_role_weights(profession: str) -> Dict[str, float]:
    """Retrieve dimension weights based on profession."""
    if not profession:
        return {d: 0.125 for d in DIMENSIONS}
    
    prof_lower = profession.lower().strip()
    
    if "product manager" in prof_lower or "pm" == prof_lower:
        return ROLE_WEIGHTS["pm"]
    elif "developer" in prof_lower or "engineer" in prof_lower or "dev" == prof_lower:
        return ROLE_WEIGHTS["dev"]
    elif "marketer" in prof_lower or "marketing" in prof_lower or "mkt" == prof_lower:
        return ROLE_WEIGHTS["mkt"]
    else:
        # Default flat prior
        return {d: 0.125 for d in DIMENSIONS}

def map_latent_to_reported(mu: float, sigma: float) -> Tuple[float, float, float]:
    """
    Map latent ability theta ~ N(mu, sigma^2) to reported 0-100 score and 95% CI.
    Score = 50 + 15 * mu (clamped to 0-100)
    """
    score = 50.0 + 15.0 * mu
    score_clamped = max(0.0, min(100.0, score))
    
    ci_half = 1.96 * 15.0 * sigma
    ci_low = max(0.0, min(100.0, score - ci_half))
    ci_high = max(0.0, min(100.0, score + ci_half))
    
    return score_clamped, ci_low, ci_high

def get_level(composite_score: float) -> str:
    """Map composite score to level L1-L5."""
    if composite_score < 20.0:
        return "L1 (Exploring)"
    elif composite_score < 40.0:
        return "L2 (Practitioner)"
    elif composite_score < 60.0:
        return "L3 (Integrator)"
    elif composite_score < 80.0:
        return "L4 (Leader)"
    else:
        return "L5 (Architect)"

def get_confidence_tier(sigma_comp: float) -> str:
    """Classify confidence tier based on compound standard deviation."""
    if sigma_comp < 0.20:
        return "High (Established)"
    elif sigma_comp < 0.35:
        return "Medium"
    else:
        return "Low (Provisional)"

def compute_readiness(
    profession: str,
    evidence_events: List[Dict[str, Any]],
    current_time: datetime
) -> Dict[str, Any]:
    """
    Computes current scores by replaying all evidence events chronologically.
    
    Each evidence_event is a dict containing:
      - 'created_at': datetime (timezone aware)
      - 'payload': dict containing scoring signals, e.g.:
        {
          "dimension_scores": {"Foundations": 80.0, ...},
          "reliabilities": {"Foundations": 0.8, ...},
          "confidences": {"Foundations": 0.9, ...},
          "attributions": {"Foundations": 1.0, ...},
          "integrity_gate": {"Foundations": 1, ...} (optional, default to 1)
        }
    """
    weights = get_role_weights(profession)
    
    # Sort events by created_at chronologically
    sorted_events = sorted(evidence_events, key=lambda x: x['created_at'])
    
    # Initialize dimension posterior representations
    # Prior: mu = 0.0, variance = 1.0, precision = 1.0
    dim_posteriors = {
        d: {"sum_weighted_x": 0.0, "sum_precision": 1.0}
        for d in DIMENSIONS
    }
    
    # Replay events
    for event in sorted_events:
        event_time = event['created_at']
        payload = event['payload']
        
        # Calculate elapsed time in days
        delta = current_time - event_time
        elapsed_days = max(0.0, delta.total_seconds() / (24.0 * 3600.0))
        
        dimension_scores = payload.get("dimension_scores", {})
        reliabilities = payload.get("reliabilities", {})
        confidences = payload.get("confidences", {})
        attributions = payload.get("attributions", {})
        integrity_gate = payload.get("integrity_gate", {})
        
        for d in DIMENSIONS:
            if d not in dimension_scores:
                continue
            
            # 1. Retrieve performance score (on 0-100 scale) and map to latent space x_e
            score_val = float(dimension_scores[d])
            x_e = (score_val - 50.0) / 15.0
            
            # 2. Extract weights
            r_s = float(reliabilities.get(d, 0.5))
            c_e = float(confidences.get(d, 1.0))
            a_e = float(attributions.get(d, 1.0))
            g_e = int(integrity_gate.get(d, 1))
            
            # 3. Apply temporal decay to precision: pi_e(t) = pi_e_initial * exp(-lambda * delta_t)
            lambda_d = DECAY_RATES.get(d, 0.005)
            decay = math.exp(-lambda_d * elapsed_days)
            pi_e = g_e * r_s * c_e * a_e * 1.0 * decay
            
            # 4. Update accumulated sums
            dim_posteriors[d]["sum_weighted_x"] += pi_e * x_e
            dim_posteriors[d]["sum_precision"] += pi_e

    # Calculate final dimension posteriors and reported scores
    reported_dimensions = {}
    mu_comp = 0.0
    var_comp = 0.0
    
    for d in DIMENSIONS:
        post = dim_posteriors[d]
        pi_post = post["sum_precision"]
        
        mu_d = post["sum_weighted_x"] / pi_post
        var_d = 1.0 / pi_post
        sigma_d = math.sqrt(var_d)
        
        score_val, ci_low, ci_high = map_latent_to_reported(mu_d, sigma_d)
        
        reported_dimensions[d] = {
            "score": round(score_val, 2),
            "ci_low": round(ci_low, 2),
            "ci_high": round(ci_high, 2),
            "mu": mu_d,
            "sigma": sigma_d
        }
        
        # Accumulate composite
        w_d = weights[d]
        mu_comp += w_d * mu_d
        var_comp += (w_d ** 2) * var_d

    # Calculate composite reported scores
    sigma_comp = math.sqrt(var_comp)
    comp_score, comp_ci_low, comp_ci_high = map_latent_to_reported(mu_comp, sigma_comp)
    
    level = get_level(comp_score)
    conf_tier = get_confidence_tier(sigma_comp)
    
    # Build DNA representation for evidence lineage
    dna = {
        "evidence_count": len(sorted_events),
        "dimensions": reported_dimensions,
        "weights": weights
    }
    
    return {
        "composite": round(comp_score, 2),
        "ci_low": round(comp_ci_low, 2),
        "ci_high": round(comp_ci_high, 2),
        "level": level,
        "confidence_tier": conf_tier,
        "mu_comp": mu_comp,
        "sigma_comp": sigma_comp,
        "dna": dna
    }
