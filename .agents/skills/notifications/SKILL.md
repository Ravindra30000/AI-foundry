---
name: notifications
description: When building the notification center, preferences, delivery (email/push/in-app), or the live inbox stream. Use to keep notifications actionable and daily-capped, never engagement-farming.
---
# Skill: Notifications
## Read for the task
- Flow → prd-2 UF-17; module M-16. Screen → SCR-34. API → `docs/bibles/api-bible.md` §3.11. Domain → `docs/bibles/backend-bible.md` §3.18 + §8 (queues). Providers → `docs/bibles/infra-bible.md` §6.
## Hard rules
- Every notification is actionable + deep-linked. Hard daily behavioral cap; transactional ones are non-optout. No engagement-noise.
- Fan-out via the queue (rate-laned). In-app inbox via SSE. Preferences per channel/category.
## Definition of done
Actionable, deep-linked, daily-capped notifications; queue fan-out; SSE inbox; per-channel prefs.
