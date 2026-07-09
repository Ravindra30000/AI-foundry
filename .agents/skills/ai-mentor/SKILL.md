---
name: ai-mentor
description: When building the AI Mentor, the AI Gateway, model routing, RAG/retrieval, streaming responses, or any LLM call. Use to route all AI through the governed Gateway with non-bypassable safety and always-available fallbacks.
---
# Skill: AI Mentor & Gateway
## Read for the task
- Orchestration/RAG/safety → `docs/bibles/ai-bible.md` §3, §4, §8 (authority; read the relevant part fully).
- API (Mentor SSE, async jobs, context APIs) → `docs/bibles/api-bible.md` §9. AI security → `docs/bibles/security-bible.md` §7.
- Domains → `docs/bibles/backend-bible.md` §3.10 (Gateway) / §3.11 (Mentor). Flow → prd-2 UF-08; screen SCR-29.
## Hard rules
- ALL model calls go through `ai-gateway`; LLM keys live only there. No service calls a provider directly.
- Mentor streams via SSE (first token ≤3s target) with an always-available typed FALLBACK; a kill-switch forces fallback (invariant #7).
- Untrusted content is framed as data (prompt-injection defense, invariant #5). Coach-not-ghostwriter boundary enforced. NO-fabricated-score guard: measurement AI proposes evidence; the Engine writes the score (invariant #1).
- Grounded-only facts; abstain over guess; AI content labeled.
## Definition of done
All AI via the Gateway; Mentor streams with a fallback + kill-switch; content framed as data; coach boundary + no-fabricated-score enforced.
