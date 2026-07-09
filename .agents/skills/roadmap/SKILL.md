---
name: roadmap
description: When building the personalized roadmap (ordered plan, why-this rationale, regenerate, complete/skip items). Use to keep it transparent and uncertainty-driven, not a generic course outline.
---
# Skill: Roadmap
## Read for the task
- Flow → `docs/bibles/prd-2.md` UF-05; module M-04. Screen → SCR-22. API → `docs/bibles/api-bible.md` §6.3. Domain → `docs/bibles/backend-bible.md` §3.9.
## Hard rules
- Each item shows a transparent WHY-THIS (tied to most-uncertain dimension or the user's goal). Order by uncertainty + goals, not a fixed syllabus.
- Regenerate is Pro cadence-gated → return 429 `regen_cadence`, never a hard failure. First-loop items never paywalled (invariant #9).
- Complete/skip are idempotent and emit events. Reads only — no score writes.
## Definition of done
Ordered transparent plan with per-item rationale; regenerate cadence-gated (429); item actions idempotent; first loop never gated.
