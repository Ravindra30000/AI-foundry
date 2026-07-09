---
name: today-habit
description: When building the Today daily home, missions, or streaks. Use to keep the sub-15-minute habit loop fast and never gate the first Loop.
---
# Skill: Today & Habit
## Read for the task
- Flow → `docs/bibles/prd-2.md` UF-06; module M-05. Screen → SCR-18. API → `docs/bibles/api-bible.md` §6. Domain → `docs/bibles/backend-bible.md` §3.8.
## Hard rules
- `/today` ≤1.5s target: precomposed, cached, event-invalidated (mission/streak/score events). One focal mission per day.
- Mission completion is idempotent (Idempotency-Key) and emits an evidence event. Streaks timezone-anchored, Redis-read + durable-write.
- First Loop never limited (invariant #9). No infinite feed, no vanity metrics.
## Definition of done
`/today` fast + cached; mission complete idempotent + emits evidence; streak durable; first loop free.
