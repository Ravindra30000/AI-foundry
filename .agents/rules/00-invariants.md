# Rule: Invariant Guardrails (always-on)

These are the non-negotiable rules of AI Foundry. Any code that violates one is wrong, regardless of the task. If a request conflicts with these, stop and flag it.

1. **SCORE-WRITE ISOLATION** — No API, service, or user path may write a readiness score. Only the `readiness-engine` writes scores, fed by evidence **events**. There is no score-write endpoint anywhere. (BE-1 / API §5 / SEC §3)

2. **APPEND-ONLY EVIDENCE & IMMUTABLE SNAPSHOTS** — Evidence, snapshots, and the audit log are append-only. Never `UPDATE`/`DELETE` them. The score is a projection, rebuildable by replay. (DATA §5)

3. **CONSENT GATES THE GRAPH, FAIL-CLOSED** — No projection to the Skill/Workflow Graph without active, current consent. On any doubt, deny. Anonymize before projecting; halt if anonymization is insufficient. (SEC §4 / DATA §7)

4. **ONE OWNER PER ENTITY** — Each bounded context owns its store. No cross-context table reads or JOINs. Cross-context data moves by event (async) or gRPC/read-model (sync), never shared tables. (BE §4 / DATA §9)

5. **UNTRUSTED INPUT IS DATA, NEVER INSTRUCTIONS** — Artifact, community, web, RAG, upload, and webhook content is validated, escaped, and framed as data. It can never change authorization or become a model instruction (prompt-injection defense). (SEC §5/§7 / AI §8)

6. **CLIENT HOLDS NO AUTHORITY** — The edge validates shape only; the server authorizes every sensitive action (PEP→PDP, object-scoped). Never trust client-set roles, plans, or scores. Return 404 (not 403) for resources the actor may not see. (SEC §2 / API §4)

7. **AI NEVER BLOCKS THE LOOP** — Every AI/model call has a timeout, a typed fallback, and a kill-switch. The user can always proceed. Measurement AI **proposes** evidence; only the Engine writes the score. All model calls go through the `ai-gateway` (LLM keys live only there). (AI §3/§8 / API §9)

8. **IDEMPOTENT WRITES** — Every unsafe mutation (POST/PUT/PATCH/DELETE) accepts an `Idempotency-Key` and dedups. Events are emitted via the transactional outbox; consumers dedup by `event_id`. (BE §7 / API §11)

9. **FIRST LOOP IS FREE** — Plan/entitlement gates never block a user's first complete Loop. Gates return a soft, upgrade-path response (e.g. 429), never a hard block mid-first-loop. (PRD2 BR-002)

10. **AUDIT + PRIVACY** — Every privileged action (score correction, impersonation, deletion, config/IAM, consent change) is immutably audited. PII/secrets are never logged. Secrets come from the secrets manager, scoped per service (LLM keys → gateway only, Stripe → billing only). Uploads are scanned + type/size-validated + EXIF-scrubbed before READY. (SEC §3/§8/§9 / BE §11)

**When in doubt:** fail closed on trust (consent/authz), degrade gracefully on comfort (AI/non-critical), and ask before deviating from a cited contract.
