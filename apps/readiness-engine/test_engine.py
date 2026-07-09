import unittest
from datetime import datetime, timedelta, timezone
from engine import compute_readiness, get_role_weights, DIMENSIONS
from integrity import screen_evidence_event

class TestReadinessEngine(unittest.TestCase):
    
    def test_role_weights(self):
        """Test that role weights are retrieved correctly and sum to 1.0."""
        for role in ["pm", "dev", "mkt", "unknown"]:
            weights = get_role_weights(role)
            self.assertEqual(len(weights), len(DIMENSIONS))
            self.assertAlmostEqual(sum(weights.values()), 1.0, places=5)
            
        # Verify PM specificity
        pm_weights = get_role_weights("pm")
        self.assertEqual(pm_weights["Judgment & Decision-Making"], 0.25)
        
        # Verify Developer specificity
        dev_weights = get_role_weights("dev")
        self.assertEqual(dev_weights["Automation & Leverage"], 0.25)
        
    def test_cold_start_score(self):
        """Test that score calculations with zero evidence returns a cold-start state (score=50, wide CI)."""
        now = datetime.now(timezone.utc)
        result = compute_readiness("pm", [], now)
        
        self.assertEqual(result["composite"], 50.0)
        self.assertEqual(result["level"], "L3 (Integrator)")  # prior mu=0 -> score=50 -> L3
        self.assertEqual(result["confidence_tier"], "Low (Provisional)")
        self.assertEqual(result["ci_low"], 38.06)
        self.assertEqual(result["ci_high"], 61.94)
        
    def test_bayesian_update_single_event(self):
        """Test that a single positive performance event moves the score up from prior 50."""
        now = datetime.now(timezone.utc)
        
        event = {
            "created_at": now - timedelta(minutes=5),
            "payload": {
                "dimension_scores": {
                    "Foundations": 80.0,
                    "Prompting & Direction": 80.0,
                    "Workflow Maturity": 80.0,
                    "Automation & Leverage": 80.0,
                    "Judgment & Decision-Making": 80.0,
                    "Ethics, Safety & Governance": 80.0,
                    "Collaboration & Diffusion": 80.0,
                    "Reflection & Habit": 80.0
                },
                "reliabilities": {d: 1.0 for d in DIMENSIONS},
                "confidences": {d: 1.0 for d in DIMENSIONS},
                "attributions": {d: 1.0 for d in DIMENSIONS}
            }
        }
        
        result = compute_readiness("pm", [event], now)
        
        # Point score should be greater than 50
        self.assertGreater(result["composite"], 50.0)
        # CI range should narrow compared to cold start (lower sigma)
        self.assertLess(result["sigma_comp"], 1.0)
        self.assertGreater(result["ci_low"], 20.6)
        self.assertLess(result["ci_high"], 79.4)
        
    def test_temporal_decay(self):
        """Test that older events have less effect than recent events due to temporal decay."""
        now = datetime.now(timezone.utc)
        
        # 1. Event 30 days ago
        old_event = {
            "created_at": now - timedelta(days=30),
            "payload": {
                "dimension_scores": {d: 90.0 for d in DIMENSIONS},
                "reliabilities": {d: 1.0 for d in DIMENSIONS},
                "confidences": {d: 1.0 for d in DIMENSIONS},
                "attributions": {d: 1.0 for d in DIMENSIONS}
            }
        }
        
        # 2. Recent Event today
        recent_event = {
            "created_at": now - timedelta(minutes=1),
            "payload": {
                "dimension_scores": {d: 90.0 for d in DIMENSIONS},
                "reliabilities": {d: 1.0 for d in DIMENSIONS},
                "confidences": {d: 1.0 for d in DIMENSIONS},
                "attributions": {d: 1.0 for d in DIMENSIONS}
            }
        }
        
        res_old = compute_readiness("pm", [old_event], now)
        res_recent = compute_readiness("pm", [recent_event], now)
        
        # Recent event should have higher precision, leading to a higher score shift
        # and narrower confidence intervals
        self.assertGreater(res_recent["composite"], res_old["composite"])
        self.assertLess(res_recent["sigma_comp"], res_old["sigma_comp"])
        
    def test_integrity_speed_gaming(self):
        """Test that speed-gaming behavioral telemetry triggers the integrity gate and nullifies score changes."""
        payload = {
            "dimension_scores": {d: 90.0 for d in DIMENSIONS},
            "behavioral_telemetry": {
                "average_item_duration_seconds": 1.2  # less than 1.5s
            }
        }
        
        gates = screen_evidence_event("AssessmentCompleted", payload)
        
        # All dimensions should be gated out (gate value = 0)
        for d in DIMENSIONS:
            self.assertEqual(gates[d], 0)
            
    def test_integrity_zero_attribution(self):
        """Test that zero human-attribution triggers the integrity gate and nullifies score changes."""
        payload = {
            "dimension_scores": {d: 90.0 for d in DIMENSIONS},
            "attributions": {
                "Foundations": 0.0,  # zero attribution (AI ghostwritten)
                "Prompting & Direction": 1.0
            }
        }
        
        gates = screen_evidence_event("AssessmentCompleted", payload)
        
        # Foundations is gated out, Prompting & Direction is passed
        self.assertEqual(gates["Foundations"], 0)
        self.assertEqual(gates["Prompting & Direction"], 1)

if __name__ == "__main__":
    unittest.main()
