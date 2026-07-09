---
name: readiness-engine
description: When building, modifying, or reasoning about the readiness SCORE — scoring math, evidence ingestion, integrity gating, snapshots, confidence intervals, Score DNA, or anything that reads/affects a capability score. Use to enforce score-write isolation and load only the Readiness Engine sections needed.
---

# Skill: Readiness Engine (the score)

> [!NOTE]
> MVP STACK NOTE (see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md)):
> The Readiness Engine runs as a Render FastAPI service using the Supabase `service_role` (bypassing RLS). RLS prevents the frontend and BFF from writing scores.

**This is the crown jewel. Score-write isolation is absolute (invariant #1).** The Engine is the ONLY writer of scores; it is fed by evidence **events**, never by an API call. There is no score-write endpoint anywhere.

## When you are on a score-related task, do this
1. Read the relevant chunk in `docs/bibles/` — do NOT read the whole file:
   - **Scoring math, dimensions, levels, confidence, integrity, attribution, reproducibility** → `docs/bibles/readiness-engine.md` (read fully — it is the authority).
   - **Read-only score API contract + the read/write boundary** → `docs/bibles/api-bible.md` §5.
   - **Event-sourcing (evidence append-only, snapshot immutable, replay)** → `docs/bibles/data-bible.md` §5.
   - **Readiness & Integrity domains** → `docs/bibles/backend-bible.md` §3.5, §3.6.
2. Implement in `apps/readiness-engine` (Python/FastAPI, isolated). Nowhere else may write a score.

## Hard rules for this domain
- The Readiness Engine runs as a Python/FastAPI service on Render. It connects to the Supabase database using the privileged `service_role` key.
- Row Level Security (RLS) on the database blocks all other client and BFF write attempts on the `readiness.scores`, `readiness.evidence_events`, and `readiness.snapshots` tables.
- Evidence enters ONLY as events (e.g. `AssessmentCompleted`, `ChallengeAttemptCompleted`) written to the `readiness.outbox` table, which the Engine consumes. Never expose a score-write endpoint.
- Snapshots are **immutable** and pin the `model_version`. History is append-only, protected by database triggers that raise exceptions on UPDATE/DELETE operations. The score is rebuildable by replaying evidence.
- **Missing data widens the confidence interval — never impute.** Always expose CI + confidence + `model_version` on reads. Provisional vs established is decided by CI width.
- No leaderboards / percentiles on raw scores (anti-gaming). No red/pass-fail framing.
- Measurement AI (holistic scoring) **proposes** evidence via the `ai-gateway`; the Engine decides. AI never writes the score.
- SCORE-OPS corrections are the only manual path and are audited (Zone F) — not a user API.

## Definition of done
Engine is the sole score writer (enforced via Supabase RLS); evidence consumed from the outbox/events; snapshots immutable + version-pinned (enforced via triggers); reads expose CI/confidence/model_version; score reproducible by replay; runs isolated on Render.
