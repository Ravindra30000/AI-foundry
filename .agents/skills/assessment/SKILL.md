---
name: assessment
description: When building the adaptive baseline assessment or reassessment (item serving, answers, completion) that feeds the first score. Use to route evidence to the Engine correctly and keep it non-exam-like.
---
# Skill: Assessment
## Read for the task
- Flow → `docs/bibles/prd-2.md` UF-04; module M-02. Screens → SCR-14/15/16/17.
- API → `docs/bibles/api-bible.md` §3.3. Domain → `docs/bibles/backend-bible.md` §3.4.
- How assessment evidence maps to dimensions → `docs/bibles/readiness-engine.md` (load via the `readiness-engine` skill).
## Hard rules
- Adaptive (CAT), resumable (pause/resume), answers never echoed, item-serve ≤500ms target.
- On complete, emit `AssessmentCompleted` → the Engine produces the baseline snapshot. NEVER write a score here (invariant #1).
- Score reveal shows composite + level + visible confidence interval; non-shaming, no pass/fail.
## Definition of done
Resumable adaptive flow; answers not echoed; completion emits evidence event yielding a real baseline snapshot; reveal shows CI honestly.
