# AI Foundry — Implementation Plan & Citation Map

### Version 1.0 · The build sequence + the "which document to read" router for every feature

> **Why this exists:** the locked knowledge base is ~20,000 lines across 16 Bibles. An AI coding agent (Antigravity, Cursor, Claude Code) **cannot** hold all of it in context. This document is the **router**: it breaks the product into small **work packages**, and for each one tells the agent *exactly which document and section to open* before writing code — plus the screens, endpoints, events, and data it touches. Feed the agent **one work package at a time**, not the whole plan.
>
> **How to use it:**
> 1. Keep the **§0 Invariant Guardrails** block in the agent's system/context **at all times** — these are the rules it must never break.
> 2. Pick the next **work package** (they're in dependency order). Paste its block + the **cited sections** of the named documents (copy just those sections into the agent, not the whole Bible).
> 3. Use the **§2 Per-Package Prompt Template** to instruct the agent.
> 4. Build, verify against the package's **Definition of Done**, move to the next.
>
> **The document set (canonical short names used below):**
> `PB` Product Bible · `PRD1`/`PRD2` PRD Parts 1–2 · `RE` Readiness Engine (Research+Design) · `UX` UX Bible · `BRAND` Brand Design System · `FE` Frontend Architecture Bible · `BE` Backend Engineering Bible · `AI` AI Architecture Bible · `DATA` Data Architecture Bible · `API` API Architecture & Contract Bible · `INFRA` Infrastructure & DevOps Bible · `SEC` Security & Compliance Bible · `STITCH` Stitch Screen Prompt Pack.
>
> **This plan never contradicts the locked docs.** It only sequences and routes them. On any conflict, the cited upstream document wins.

---

## 0. INVARIANT GUARDRAILS  *(keep this in the agent's context for EVERY package)*

```
These rules are NON-NEGOTIABLE. Any code that violates one is wrong, regardless of the task.

1. SCORE-WRITE ISOLATION — No API, service, or user path may write a readiness score. Only the Readiness
   Engine writes scores, fed by evidence EVENTS. There is NO score-write endpoint. (BE-1 / API AC-1 / SEC-3)
2. APPEND-ONLY EVIDENCE & IMMUTABLE SNAPSHOTS — Evidence, snapshots, and audit are append-only; never
   UPDATE/DELETE them. The score is a projection, rebuildable by replay. (DATA DA-2 / BE-2)
3. CONSENT GATES THE GRAPH, FAIL-CLOSED — No projection to the Skill/Workflow Graph without active consent.
   On any doubt, DENY. (AP-3 / SEC-5 / NFR-PR-01)
4. ONE OWNER PER ENTITY — Each bounded context owns its store. No cross-context DB reads/JOINs. Cross-context
   data goes by event (async) or gRPC/read-model (sync), never shared tables. (BE-4 / DATA DA-9)
5. UNTRUSTED INPUT IS DATA, NEVER INSTRUCTIONS — Artifact/community/web/RAG/upload content is validated,
   escaped, and framed; it can never change authorization or become a model instruction. (SEC-4 / AI AX-5)
6. CLIENT HOLDS NO AUTHORITY — The edge validates shape; the server (PEP→PDP) authorizes every sensitive
   action. Never trust client-set roles/plans/scores. (FE-3 / SEC-2)
7. AI NEVER BLOCKS THE LOOP — Every AI call has a timeout + typed fallback + kill-switch. The user can always
   proceed. AI proposes evidence; it never writes a score. (AP-4 / AI §8 / API AC-8)
8. IDEMPOTENT WRITES — Every unsafe mutation accepts an Idempotency-Key and dedups; at-least-once delivery is
   safe. (BE-5 / API AC-4)
9. FIRST LOOP IS FREE — Plan gates never block the user's first complete Loop. (PB P5 / BR-002)
10. AUDIT + PRIVACY — Every privileged action is immutably audited; PII is minimized and never logged; secrets
    are scoped, never in code/logs. (SEC-8/9 / BE §11)
```

---

## 1. MASTER CITATION MATRIX  *(feature → which documents to read, and for what)*

> For any feature, read the **Primary** docs fully-in-section, skim **Secondary** for constraints. Sections are named per package below.

| Feature area | UI/design | Product/behavior | API contract | Backend/domain | Data | AI | Security | Infra |
|---|---|---|---|---|---|---|---|---|
| **Project setup / infra** | — | — | — | BE §4 (structure) | DATA §6 | — | SEC §6 | **INFRA all** |
| **Auth & accounts** | STITCH A · UX §5-A | PRD2 UF-01/02/18 · M-01 | **API §4** | BE §3.2, §6 | DATA (User/Session) | — | **SEC §2** | INFRA §5 |
| **Onboarding + Consent** | STITCH B · UX §5-B | PRD2 UF-03 · M-01/M-18 | API §3.1 | BE §3.3 | DATA (Profile/Consent) | — | **SEC §4** | — |
| **Assessment (baseline)** | STITCH B (SCR-14) | PRD2 UF-04 · M-02 | API §3.3 | BE §3.4 | DATA (Assessment) | AI §2 (measurement) | — | — |
| **Readiness Engine + scores** | STITCH D | **RE (all)** · PB §3 | **API §5** (read-only) | BE §3.5, §3.6 (Integrity) | **DATA §5** (event-sourcing) | AI §2.3 (proposals) | SEC §3.4 | — |
| **Roadmap** | STITCH E | PRD2 UF-05 · M-04 | API §6.3 | BE §3.9 | DATA (Roadmap) | AI §2.2 | — | — |
| **Today / habit** | STITCH C | PRD2 UF-06 · M-05 | API §6 | BE §3.8 | DATA (Mission/Streak) | — | — | — |
| **Workflows / Workspace** | STITCH F (SCR-25 ★) | PRD2 UF-07/10 · M-06/M-09 | API §3.5 | BE §3.7 | DATA (Attempt/Artifact) | AI §3 (Reviewer) | SEC §3.7 (uploads) | INFRA §11 (S3) |
| **AI Mentor** | STITCH G | PRD2 UF-08 · M-07 | **API §9** (streaming) | BE §3.10/§3.11 | — | **AI §3–§8** | SEC §7 | — |
| **Portfolio (private+public)** | STITCH I + SCR-09 | PRD2 UF-11 · M-10 | **API §7** | BE §3.13 | DATA (Portfolio) | — | SEC §3.5 | INFRA §11 (CDN) |
| **Community (pods)** | STITCH H | PRD2 UF-09 · M-08 | **API §8** | BE §3.12 | DATA (Pod/Post) | — | SEC §3.6 | — |
| **Notifications** | STITCH J (SCR-34) | PRD2 UF-17 · M-16 | API §3.11 | BE §3.18, §8 | DATA (Notification) | — | — | INFRA §6 (email/push) |
| **Settings + Privacy** | STITCH J (SCR-35–40) | PRD2 UF-19 · M-18 | API §3.1 | BE §3.3 | DATA (Settings/Consent) | — | **SEC §4** | — |
| **Billing** | STITCH J (Billing) | PRD2 UF-20 · M-17 | API §3.10, §10 | BE §3.19 | DATA (Subscription) | — | **SEC §8** | — |
| **Graph / recommendations** | — | PB §7 | API §3.14 | BE §3.17 | DATA §7 (Graph) | AI §4 (RAG) | SEC §4 | — |
| **Search** | — | — | API §3.14 | BE §3.16, §10 | DATA §6 (projections) | AI §4.3 (vector) | — | INFRA §6 |
| **Events / async** | — | — | **API §11** | **BE §7/§8** | DATA §5 | — | — | INFRA §6 (queue) |
| **Admin / Zone F** | — | PRD2 M-15 | API §3.12 | BE §3.20 | DATA (Audit) | — | **SEC §9** | INFRA §12 |

---

## 2. PER-PACKAGE PROMPT TEMPLATE  *(how to instruct the coding agent)*

```
You are building ONE work package of AI Foundry. Obey the INVARIANT GUARDRAILS (pasted above) at all times.

CONTEXT (pasted): [the relevant cited sections — copy ONLY those sections from the named docs]
PACKAGE: [package name from this plan]
GOAL: [the one-line goal]
BUILD: [the specific deliverables — screens/endpoints/services/events/entities]
STACK: TypeScript + Next.js (frontend/BFF), NestJS (product-api), Python/FastAPI (readiness-engine, ai-gateway),
       PostgreSQL + Prisma (TS) / SQLAlchemy (Py), Redis, S3, outbox→queue. (BE §2)
CONSTRAINTS: [the package's specific rules + which guardrails are most at risk here]
DEFINITION OF DONE: [the package's DoD checklist]

Do NOT: invent endpoints/entities not in the contract; write a score anywhere but the Engine; read another
context's tables; skip validation/authz; block the Loop on an AI call; commit secrets.
Ask me before deviating from the cited contract.
```

---

## 3. BUILD SEQUENCE OVERVIEW

```
PHASE 0  Foundation:        repo · monorepo · IaC skeleton · CI · local dev · packages/contracts + platform
PHASE 1  Identity spine:    auth (signup/login/verify/reset/MFA) · session · PDP · me/profile
PHASE 2  Onboarding→Aha:    profession · profile · CONSENT · assessment · Readiness Engine (baseline) · score reveal
PHASE 3  Daily loop:        Today · Roadmap · Readiness overview/detail/history
PHASE 4  The doing (core):  Workflow catalog/detail · Challenge WORKSPACE · AI Gateway + Mentor · Reviewer (async) · evidence→Engine
PHASE 5  Proof:             Portfolio (private editor + public page)
PHASE 6  Extend:            BYOW · Projects · Community (pods)
PHASE 7  Support:           Notifications · Settings · Privacy dashboard · Billing (Stripe)
PHASE 8  Platform hardening: Graph (consented) · Search · Analytics/Validity Console · observability · security review
LATER    Waves:             Enterprise [W3] · Certification [W2] · Creator [W2] · Zone F build-out
```

> **Golden rule of sequencing:** you cannot build Phase N's evidence-producing features correctly until the **Readiness Engine + event bus + contracts** (Phase 0–2) exist, because every capability action must emit an evidence event the Engine consumes. Build the spine first.

---

# PHASE 0 — FOUNDATION

### P0.1 · Accounts + project (MVP Setup)

- **Goal:** Setup the Next.js application, the Supabase project, and Render compute services.
- **Build:**
  - Next.js application setup.
  - Supabase project setup: enable `pgvector` extension; configure Supabase Auth to use Email and Google/GitHub providers; create private Supabase Storage buckets for artifacts.
  - Render services: create separate Render services for `readiness-engine` and `ai-gateway` (Python/FastAPI).
  - Environment Variables configuration:
    - Vercel + Frontend: Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
    - Render `readiness-engine` service: Set `SUPABASE_SERVICE_ROLE_KEY` (MUST ONLY exist here).
    - Render `ai-gateway` service: Set LLM provider API keys (MUST ONLY exist here).
- **Read (cite to agent):**
  - `INFRA §4` (dev environment, secrets) — **primary**
  - `INFRA §2` (topology) · `INFRA §6` (components) — secondary
  - `BE §4` (backend project structure) — **primary**
- **Definition of Done:** Next.js application is initialized; Supabase project is created and configured with pgvector, Auth, and Storage; Render services are provisioned; environment variables are verified and restricted to their respective environments.
- **Guardrails at risk:** #10 (secrets scoped).

### P0.2 · Database + isolation (MVP Schema & Outbox)

- **Goal:** Scaffold database schemas, enforce RLS policies for isolation, set up the transactional outbox, and verify score-write isolation.
- **Build:**
  - Multi-schema database structure: `identity`, `assessment`, `readiness`, `work`, `learning`, `community`, and `billing`.
  - Row Level Security (RLS) policies: enforce row access constraints on all tables.
  - Score-write isolation test: SQL test asserting an authenticated user cannot write to `readiness.scores`, `readiness.evidence_events`, or `readiness.snapshots`.
  - Transactional outbox pattern: create the `readiness.outbox` table and a Realtime/trigger consumer skeleton.
  - Triggers to enforce append-only constraints on `readiness.evidence_events`, `readiness.snapshots`, and `identity.consent_records`.
- **Read (cite):**
  - `API §1.3` (envelope) · `§1.4` (error object) · `§1.5–1.8` (naming/pagination) — **primary**
  - `API §11` (event APIs / Published Language, envelope) — **primary**
  - `BE §7` (events: outbox, ordering, idempotency) — **primary**
  - `DATA §5` (event-sourcing, idempotency, ordering) — secondary
- **DoD:** RLS policies and append-only triggers are active; the RLS score isolation test passes; the `readiness.outbox` table is provisioned; an event consumer skeleton is configured.
- **Guardrails at risk:** #1 (score-write isolation), #2 (append-only), #4 (one owner per entity), #8 (idempotent writes).

---

# PHASE 1 — IDENTITY SPINE

### P1.1 · Authentication (signup, login, verify, reset, MFA)

- **Goal:** users can register, verify, log in, recover, and (optionally) enable MFA — securely.
- **Build:**
  - **MVP Stack Note:** Authentication and session management are handled entirely by Supabase Auth (signup, login, verification, password resets, MFA, OAuth). The Next.js BFF and Supabase client handle session state.
  - **Screens:** `SCR-04` Signup, `SCR-05` Login, `SCR-06/07/08` Verify/Reset/MFA (STITCH Module A).
  - **Endpoints:** `POST /auth/register`, `/auth/verify-email`, `/auth/login`, `/auth/token:refresh`, `/auth/logout(:logout-all)`, `/auth/oauth/{provider}:callback`, `/auth/mfa:enroll(:verify)`, `/auth/password:reset-request(:reset)` (API §3.1).
  - **Backend:** Identity context (S-01): credentials (Argon2id), sessions, JWT+JWKS, **rotating opaque refresh + reuse detection**, OAuth, magic link, TOTP MFA.
  - **Events:** `UserRegistered`, `EmailVerified`, `PasswordReset`.
- **Read (cite):**
  - `SEC §2` (IAM: authn methods, tokens, rotation, MFA, passkeys) — **primary**
  - `API §4` (auth wire contract: token model, register/verify/login/refresh sequences, reuse detection) — **primary**
  - `BE §6` (auth/authz backend: token strategy, rotation, methods) · `BE §3.2` (Identity domain) — **primary**
  - `PRD2 UF-01/02/18` (registration/login/recovery flows) · `M-01` (auth module) — behavior
  - `UX §5-A` + `STITCH A` — UI
- **DoD:** signup→verify→login works; refresh rotates and **reuse revokes the session family**; no user-enumeration on any error (generic messages); passwords Argon2id; MFA enroll/verify works; all auth endpoints rate-limited; nothing authorizes score-write.
- **Guardrails at risk:** #6 (no client authority), #10 (audit/secrets), SEC-1 (zero trust).

### P1.2 · Authorization (PEP→PDP), `me`, profile, sessions

- **Goal:** object-scoped authorization usable by every later service; the user's own profile + session management.
- **Build:**
  - **Endpoints:** `POST /internal/authz:check` (PDP), `GET/PATCH /me`, `GET /me/sessions` + `DELETE /me/sessions/{id}`, `POST /me:change-profession`.
  - **Backend:** the PDP (RBAC role table + ABAC attribute checks: ownership/consent/org/plan/risk); `packages/auth-lib` (token verify + PDP client + guards); Users/Profiles context (S-02) for profile/handle/settings.
  - **Events:** `ProfileCreated`, `ProfessionChanged`.
- **Read (cite):**
  - `SEC §2.2–2.5` (RBAC+ABAC, role model, org perms) — **primary**
  - `BE §6.4` (authorization model, PEP/PDP) · `BE §3.3` (Users/Profiles) — **primary**
  - `API §4.5` (authorization contract on the wire) · `API §3.1` (Identity endpoints) — **primary**
  - `PRD1 §0` (actor taxonomy) — reference for roles
- **DoD:** `authz:check(actor,verb,object)` returns allow/deny with ABAC; a **score-write verb check always denies**; `404` (not `403`) for invisible resources; sessions listable + revocable; profession change triggers a re-baseline event.
- **Guardrails at risk:** #1 (score-write in no role), #6, #4.

---

# PHASE 2 — ONBOARDING → THE AHA (the activation arc) ★

> This is the make-or-break flow: profession → profile → **consent** → assessment → **Readiness Engine baseline** → **score reveal** → first-challenge handoff. Build the Engine here because the score reveal needs a real score.

### P2.1 · Onboarding steps + Consent

- **Goal:** the user picks a profession, sets a minimal profile, and gives legible, honest consent.
- **Build:**
  - **Screens:** `SCR-11` Profession, `SCR-12` Profile, `SCR-13` Consent ★ (STITCH Module B).
  - **Endpoints:** `PATCH /me` (profile/handle), `POST /me/consent:grant(:revoke)`.
  - **Backend:** Users/Profiles consent capture — **versioned, append-only ConsentRecord**; handle uniqueness; **fail-closed** consent state usable by the Graph gate later.
  - **Events:** `ConsentGranted`, `ConsentRevoked`.
- **Read (cite):**
  - `SEC §4` (consent model: layers a/b, versioned, append-only, fail-closed, revocable) — **primary**
  - `PRD2 UF-03` (onboarding flow) · `PRD1 §11` (consent/privacy) — **primary**
  - `BE §3.3` (Users/Profiles/Consent domain) · `DATA` (ConsentRecord append-only) — **primary**
  - `UX §5-B` (SCR-11/12/13) + `STITCH B` — UI; `UX §0 XP-6` (trust)
- **DoD:** consent is two clearly-separated layers (required vs optional-Graph), **default OFF for optional**, versioned, append-only, revocable; revocation is honored fail-closed downstream; no dark patterns; profession set drives the assessment baseline.
- **Guardrails at risk:** #3 (consent fail-closed), #10 (privacy).

### P2.2 · Readiness Engine (baseline scoring) ★★

- **Goal:** the scoring spine — ingest evidence, gate integrity, produce an immutable snapshot + score with confidence. **This is the crown jewel.**
- **Build:**
  - **Service:** `apps/readiness-engine` (Python/FastAPI, **isolated**) — evidence ingestion → Integrity gate → reliability/attribution-weighted Bayesian update → composite + confidence-gated level → **immutable snapshot** + Score DNA + audit.
  - **Endpoints (READ-ONLY at edge):** `GET /readiness/me`, `/readiness/me/dna`, `/readiness/me/history`, `/readiness/me/snapshots/{id}`, internal consented read. **NO score-write endpoint.**
  - **Consumes events:** `AssessmentCompleted`, later `ChallengeAttemptCompleted`, `ReviewCompleted`, `WorkflowTransformationRecorded`, `IntegrityVerdict`.
  - **Emits:** `ScoreUpdated` (strict per-user order), `SnapshotCreated`, `LevelChanged`.
- **Read (cite):**
  - `RE` Readiness Engine **Research + Design (all)** — the scoring math, dimensions, levels, confidence, integrity, attribution, reproducibility — **primary, read fully**
  - `API §5` (Readiness APIs — read-only-by-law, the read/write boundary) — **primary**
  - `BE §3.5` (Readiness domain) · `§3.6` (Integrity) — **primary**
  - `DATA §5` (event-sourcing: evidence append-only, snapshot immutable, replay, reproducibility) — **primary**
  - `SEC §3.4` (score internals sensitive) · `PB §3` (what the score means)
- **DoD:** the Engine is the **only** writer of scores; evidence in via events only; snapshots immutable + model-version-pinned; **missing data widens CI (never imputed)**; score reproducible by replay; read APIs expose CI + confidence + model_version; Engine runs in an isolated deployment/subnet.
- **Guardrails at risk:** #1 (score-write isolation) ★, #2 (append-only) ★, #7 (AI proposes only).

### P2.3 · Assessment (baseline) → first score → reveal + handoff

- **Goal:** the adaptive baseline that produces the user's first real score, then the emotional reveal and the push into the first challenge.
- **Build:**
  - **Screens:** `SCR-14` Assessment ★, `SCR-15` Score reveal ★★, `SCR-16/17` Roadmap intro + first-challenge handoff ★.
  - **Endpoints:** `POST /assessments:start`, `GET /assessments/{id}/next-item`, `POST /assessments/{id}:answer(:complete)(:pause)(:resume)`.
  - **Backend:** Assessment context (S-03) — serve CAT items, capture responses+timing, hand evidence to Integrity→Engine.
  - **Events:** `AssessmentStarted`, `AssessmentCompleted` (→ Engine produces baseline snapshot → `ScoreUpdated`).
- **Read (cite):**
  - `PRD2 UF-04` (assessment flow) · `M-02` — **primary**
  - `API §3.3` (Assessment endpoints) · `BE §3.4` (Assessment domain) — **primary**
  - `RE` (how assessment evidence maps to dimensions) — **primary**
  - `UX §5-B` (SCR-14/15/16/17) + `STITCH B` — UI; `UX §4.2` (the Aha)
- **DoD:** assessment is resumable, answers never echoed, item-serve ≤500ms target; on complete, an `AssessmentCompleted` event yields a **real baseline snapshot**; the reveal shows composite + level + **visible confidence interval** (no false precision), non-shaming; handoff drives into the first challenge.
- **Guardrails at risk:** #1, #2, #7, #9.

---

# PHASE 3 — DAILY LOOP

### P3.1 · Today + Roadmap + Readiness views

- **Goal:** the daily habit home, the transparent plan, and the honest score views.
- **Build:**
  - **Screens:** `SCR-18` Today ★, `SCR-22` Roadmap ★, `SCR-19` Readiness overview ★, `SCR-20` Dimension detail, `SCR-21` History.
  - **Endpoints:** `GET /today`, `GET /roadmap`, `POST /roadmap:regenerate`, `POST /roadmap/items/{id}:complete(:skip)`, `GET /missions/today` + `:complete`, `GET /streak`; readiness reads from P2.2.
  - **Backend:** Learning context (S-08: Mission/Streak) + Roadmap context (S-09: uncertainty+goal-driven ordered plan).
  - **Events:** `RoadmapGenerated`, `MissionCompleted`, `StreakContinued`.
- **Read (cite):**
  - `PRD2 UF-05` (roadmap) · `UF-06` (today/missions/streaks) · `M-04`/`M-05` — **primary**
  - `API §6` (Learning APIs: today, roadmap, missions, streak) — **primary**
  - `BE §3.8` (Learning) · `§3.9` (Roadmap) — **primary**
  - `UX §5-C/D/E` (SCR-18/19/20/21/22) + `STITCH C/D/E` — UI
- **DoD:** `/today` ≤1.5s target, cached + event-invalidated; roadmap shows a transparent **why-this** per item; regenerate is Pro cadence-gated (429, not a hard fail); mission completion is idempotent and emits an evidence event; readiness views show CI + one-tap evidence; **first loop never gated** (#9).
- **Guardrails at risk:** #8 (idempotent), #9 (first loop free), #1 (reads only).

---

# PHASE 4 — THE DOING (the core value) ★★

> The Workspace is where real work happens and improves, the Mentor coaches, the Reviewer measures, and evidence flows to the Engine. This phase creates the product's actual value and most of its evidence.

### P4.1 · AI Gateway + Mentor (streaming)

- **Goal:** the single governed doorway to models, and the grounded coach.
- **Build:**
  - **Service:** `apps/ai-gateway` (Python/FastAPI) — orchestration pipeline (safety pre → retrieve → reason → evaluate → safety post), routing, **typed fallbacks**, kill-switches, LLM keys **here only**.
  - **Screens:** `SCR-29` Mentor ★.
  - **Endpoints:** `POST /mentor/threads`, `GET /mentor/threads/{id}`, `POST /mentor/threads/{id}/messages` (**SSE stream**); internal `/internal/ai/*` (generate/answer/embed/score-holistic).
  - **Backend:** Mentor context (S-10) + AI Gateway (S-11).
  - **Events:** `MentorMessageSent`, `MentorSignalEmitted`.
- **Read (cite):**
  - `AI §3` (agent architecture/orchestration) · `§4` (knowledge/RAG) · `§8` (safety) — **primary, read fully**
  - `API §9` (AI APIs: Mentor SSE, async jobs, context APIs) — **primary**
  - `SEC §7` (AI security: prompt injection, model/context isolation, output validation) — **primary**
  - `BE §3.10/§3.11` (AI Gateway + Mentor) — **primary**
  - `PRD2 UF-08` · `M-07` · `UX §5-G` + `STITCH G` — behavior/UI
- **DoD:** all model calls go through the Gateway (no direct LLM calls elsewhere); Mentor streams (first-token ≤3s target) with an always-available **fallback frame**; **coach-not-ghostwriter** boundary enforced; untrusted content framed as data; **no-fabricated-score guard**; kill-switch forces fallback.
- **Guardrails at risk:** #5 (untrusted-as-data) ★, #7 (AI never blocks / proposes only) ★, SEC-7.

### P4.2 · Workflow catalog/detail + Challenge WORKSPACE ★★ + Reviewer (async) → evidence

- **Goal:** the core "doing" surface — do real work, get it reviewed, produce evidence that moves the score.
- **Build:**
  - **Screens:** `SCR-23` Catalog, `SCR-24` Challenge detail, `SCR-25` **Workspace ★★**.
  - **Endpoints:** `GET /workflow-challenges(/{id})`, `POST /challenge-attempts:start`, artifact upload (`:request-upload` pre-signed S3 → `:finalize`), `POST /challenge-attempts/{id}:submit` (**202 async review job**), `:complete`, `GET /ai/jobs/{id}`.
  - **Backend:** Workflow-Catalog (S-06) + Work Session (S-07): attempt/artifact lifecycle, provenance capture, orchestrate Mentor/Reviewer, transformation recording; Reviewer runs via the Gateway as an **async job**.
  - **Events:** `ArtifactSubmitted`, `ReviewCompleted`, `ChallengeAttemptCompleted`, `WorkflowTransformationRecorded` → all consumed by the **Engine** (evidence).
- **Read (cite):**
  - `PRD2 UF-07` (challenge workspace) · `UF-10` (project submission) · `M-06`/`M-09` — **primary**
  - `API §3.5` (Work endpoints) · `API §9.2` (async AI jobs) — **primary**
  - `BE §3.7` (Catalog + Work Session) · `BE §9` (file storage / upload flow) — **primary**
  - `SEC §3.7` (secure uploads: scan/type/EXIF/sandbox) — **primary**
  - `AI §3` (Reviewer pattern) · `INFRA §11` (S3) — secondary
  - `UX §5-F` (SCR-23/24/25) + `STITCH F` — UI
- **DoD:** uploads go **direct to S3 via signed URLs** (API never proxies bytes), scanned + type/size-validated + EXIF-scrubbed before READY; submit returns **202 + async review** (never blocks); completion emits evidence events the Engine consumes → score updates ≤10s target; artifact content treated as untrusted; provenance/attribution captured (integrity).
- **Guardrails at risk:** #1/#2/#7 (evidence→Engine, not direct writes) ★, #5 (upload/artifact untrusted) ★, #8.

---

# PHASE 5 — PROOF

### P5.1 · Portfolio (private editor + public page)

- **Goal:** the proof surface — curate finalized artifacts into a shareable public page.
- **Build:**
  - **Screens:** `SCR-33` Portfolio editor ★ (private), `SCR-09` Public portfolio ★.
  - **Endpoints:** `GET/PATCH /portfolios/me`, `POST /portfolios/me:publish(:unpublish)`, `GET /p/{handle}` (public), `GET /p/{handle}/verify/{artifactId}`, exports.
  - **Backend:** Portfolio context (S-13): private-by-default, verify-before-publish, confidential exclusion, CDN purge on publish.
  - **Events:** `PortfolioPublished`, `PortfolioUpdated`.
- **Read (cite):**
  - `PRD2 UF-11` · `M-10` — **primary**
  - `API §7` (Portfolio APIs: private/publish/public/verify) — **primary**
  - `BE §3.13` (Portfolio domain) · `SEC §3.5` (storage/visibility) — **primary**
  - `INFRA §11` (CDN for public assets) — secondary
  - `UX §5-A/I` (SCR-09/33) + `STITCH I` — UI
- **DoD:** private by default; `GET /p/{handle}` returns `404` unless published+curated; **confidential artifacts require explicit re-consent** to publish; public page CDN-fronted + purged on publish; readiness badge shows provisional honestly.
- **Guardrails at risk:** #3 (consent for confidential), #10 (privacy).

---

# PHASE 6 — EXTEND

### P6.1 · BYOW · Projects · Community

- **Goal:** broaden the doing surface (bring-your-own-workflow, multi-artifact projects) and add light community.
- **Build:**
  - **Screens:** `SCR-26` BYOW, `SCR-27/28` Projects, `SCR-30/31/32` Community.
  - **Endpoints:** `POST /workflows:byow`, `POST /projects:start` + `GET /projects/{id}` + `:submit`, Community `GET /pods` + `:join`, posts, `POST /artifacts/{id}:share`, feedback, flag.
  - **Backend:** Work Session (projects, BYOW quality gate); Community context (S-12): artifact-anchored pods, share permission, confidential re-consent, light moderation.
  - **Events:** `ByowQualityGated`, `ProjectCompleted`, `ArtifactShared`, `PodPostCreated`, `PostFlagged`.
- **Read (cite):**
  - `PRD2 UF-09` (community) · `M-06` (BYOW/projects) · `M-08` (community) — **primary**
  - `API §8` (Community APIs) · `API §3.5` (Work) — **primary**
  - `BE §3.12` (Community) · `§3.7` (Work) · `SEC §3.6` (tenant/sharing) — **primary**
  - `UX §5-F/H` (SCR-26/27/28/30/31/32) + `STITCH F/H` — UI
- **DoD:** BYOW must clear a quality gate before counting toward score/Graph; projects respect the Pro=1 / Pro+=unlimited gate (never blocks first loop); every community post is **artifact-anchored** (free-chat guardrailed); sharing a confidential artifact requires re-consent; flags route to moderation.
- **Guardrails at risk:** #3, #9, #5.

---

# PHASE 7 — SUPPORT SURFACES

### P7.1 · Notifications · Settings · Privacy dashboard · Billing

- **Goal:** the surfaces that keep the habit, let users control their account/privacy, and monetize — without blocking the Loop.
- **Build:**
  - **Screens:** `SCR-34` Notifications, `SCR-35–40` Settings (incl. **Privacy dashboard ★** and Billing).
  - **Endpoints:** `GET /notifications` + `:read` + `/preferences`, `/notifications/stream` (SSE); `/me:request-export(:request-deletion)`; `GET /billing/plan`, `/billing/checkout:session`, `/billing/subscription:change(:cancel)`, `POST /webhooks/stripe`.
  - **Backend:** Notification (S-14: actionable, daily-capped), Users/Profiles (export/delete saga), Billing (S-15: entitlements, **card data never stored**, webhook reconcile).
  - **Events:** `NotificationSent`, `AccountDeleted`, `SubscriptionChanged`, `EntitlementUpdated`.
- **Read (cite):**
  - `PRD2 UF-17` (notifications) · `UF-19` (delete/export) · `UF-20` (billing) · `M-16/M-18/M-17` — **primary**
  - `API §3.10/§3.11` · `API §10` (webhooks) — **primary**
  - `SEC §4` (privacy dashboard, export/delete) · `SEC §8` (payment security) — **primary**
  - `BE §3.18/§3.19` (Notification/Billing) · `BE §8` (queues) · `INFRA §6` (email/push) — secondary
  - `UX §5-J` (SCR-34–40) + `STITCH J` — UI
- **DoD:** notifications are actionable + daily-capped (no engagement-farming); **Privacy dashboard** shows held/consented/shared + self-serve export/delete (≤30 days); Stripe handles card data (we never store PAN); webhooks are **signature-verified + reconciled** before touching entitlements; **first complete Loop never paywalled**.
- **Guardrails at risk:** #3/#10 (privacy), #9 (first loop free), SEC-8 (payments).

---

# PHASE 8 — PLATFORM HARDENING

### P8.1 · Graph (consented) · Search · Analytics/Validity Console · Observability · Security review

- **Goal:** the moat substrate, discovery, sense-making, and production-grade observability/security before scale.
- **Build:**
  - **Backend:** Graph context (S-16: **consent-gated, anonymized, fail-closed** projection + recommendations); Search (S-16 projections: PG FTS + pgvector); Analytics (S-17: warehouse read models + **Score Validity Console**); full OTel tracing/metrics/logs + immutable audit; kill-switches; security review pass.
  - **Endpoints:** `GET /search`, `/recommendations`, `/analytics/me`, internal validity feeds.
  - **Events:** `GraphProjected`, `ValidityAlert`, `DriftDetected`.
- **Read (cite):**
  - `DATA §7` (Graph: consented anonymized projection) · `PB §7` (the moat) — **primary**
  - `BE §3.16/§3.17` (Search/Graph) · `§10` (search) · `AI §4` (RAG/vector) — **primary**
  - `API §3.13/§3.14` (Analytics/Search) — **primary**
  - `INFRA §9` (observability, Validity Console, runbooks) · `SEC §11` (monitoring) — **primary**
  - `SEC (all)` — security review checklist before scale
- **DoD:** **no Graph projection without active consent** (fail-closed, tested); search reads permission-tagged projections only; the Validity Console is live (score↔outcome, drift, DIF); every request traced with correlation-id; every privileged action audited; a security review passes against `SEC` before opening to scale.
- **Guardrails at risk:** #3 (Graph consent) ★, #4 (projections not joins), #10 (audit).

---

# LATER — WAVES (build when the wave arrives)

| Wave item | Screens | Primary docs |
|---|---|---|
| **Certification** [W2] | `SCR-10` credential verify | `PRD2 M-11`, `BE §3.14`, `API §7` |
| **Creator / Mentor Studio** [W2] | (creator screens) | `PRD2 M-14`, `BE §3.15` |
| **Enterprise** [W3] | `SCR-41–45` `/org/:id/*` | `PRD2 UF-15/16 · M-13`, `BE §3.21`, `API §3.9`, `SEC §9` |
| **Zone F console** [internal] | `SCR-46–51` | `PRD2 M-15`, `BE §3.20`, `SEC §9`, `INFRA §12` |

> All waves are **additive** and must preserve every invariant guardrail. Enterprise adds org isolation (tested at the PDP); Zone F is a **separate app** with its own IdP+MFA.

---

## Appendix A — "Which doc do I open?" quick router

```
Building a SCREEN?              → STITCH (prompt) + UX §5 (spec) + BRAND (tokens)
Defining an ENDPOINT?           → API (contract card + the matching deep-dive part)
Building a SERVICE/domain?      → BE §3 (the domain) + §4 (structure) + §5 (business logic)
Touching the SCORE?             → RE (all) + API §5 (read-only) + DATA §5 — and NEVER write it outside the Engine
Persisting DATA?                → DATA (entity + store) + BE §3 (owning context) — one owner, append-only where truth lives
Calling AI?                     → AI (§3 orchestration, §8 safety) + SEC §7 + API §9 — Gateway only, fallback always
Auth / consent / privacy?       → SEC §2/§4 + API §4 + BE §6
Events / async / queues?        → API §11 + BE §7/§8 + DATA §5
Deploy / CI / infra?            → INFRA (§2 topology, §5 CI/CD, §8 deploy)
Payments?                       → SEC §8 + API §10 + BE §3.19
Behavior / rules / edge cases?  → PRD2 (UF flows, M modules, BR rules, EC edge cases) + PB (why)
```

## Appendix B — Definition-of-Done master checklist (apply to every package)

```
☐ Matches the cited API contract exactly (no invented endpoints/fields)
☐ One owner per entity; no cross-context DB reads; cross-context via event/gRPC/read-model
☐ Writes are idempotent (Idempotency-Key); events emitted via outbox
☐ Authorized via PEP→PDP (object-scoped); client holds no authority; 404 for invisible resources
☐ NO score write outside the Engine; evidence flows as events
☐ Consent/entitlement checks fail-closed where relevant; first loop never blocked
☐ Untrusted input validated/escaped/framed; uploads scanned; AI content framed as data
☐ AI calls have timeout + typed fallback + kill-switch; Loop never blocks
☐ Traced (correlation-id) + metered; privileged actions audited; no PII/secrets in logs
☐ UI matches BRAND (Ink + one Ember + Signal Blue, Geist + mono numerics, flat, 8px) and shows no dead ends
☐ Tests: domain unit + integration + contract; eval gate if scoring/AI
```

## Appendix C — Traceability

| This plan routes to | Governs |
|---|---|
| INFRA | setup, monorepo, CI/CD, deploy, storage, observability |
| BE | domains/services, project structure, business logic, events, auth |
| API | every endpoint contract + streaming/async/webhooks/events |
| RE | the scoring engine (read fully before any score work) |
| DATA | entities, stores, event-sourcing, the Graph |
| AI | Gateway, Mentor, RAG, safety |
| SEC | auth, consent, isolation, uploads, payments, monitoring |
| UX + STITCH + BRAND | screens, flows, states, and the visual system |
| PB + PRD1/PRD2 | product intent, flows, modules, business rules, edge cases |

---

### End of Implementation Plan & Citation Map v1.0

**How this fits the build:** this is the router between your locked knowledge base and your coding agent. Work through the phases in order — **Foundation → Identity → Onboarding/Aha → Daily Loop → The Doing → Proof → Extend → Support → Hardening** — feeding the agent one work package at a time along with only the cited sections it names. Keep the **Invariant Guardrails** in context always. Build the **Readiness Engine + event backbone first** (Phase 0–2), because every capability action downstream must emit evidence the Engine consumes. Verify each package against its Definition of Done before moving on.

**The ten guardrails hold in every package, at every scale:** score-write isolation · append-only evidence · consent fail-closed · one owner per entity · untrusted-input-as-data · client holds no authority · AI never blocks the Loop · idempotent writes · first loop free · audit + privacy. Build fast, but never past these lines.

*This plan sequences and routes the locked documents; it never overrides them. On any conflict, the cited document wins.*
