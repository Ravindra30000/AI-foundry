# AI Foundry — Engineering Architecture

### Version 1.0 · The Engineering Bible

> **Status:** foundational, extends (never overrides) the locked knowledge base — Market Research, Competitive Analysis, Product Strategy, **Product Bible**, **Readiness Engine Research**, **Readiness Engine Design**, **PRD Part 1**, **PRD Part 2**. On conflict, the upstream document wins and this document is corrected.
>
> **What this is:** the complete engineering blueprint. A team of ~50 engineers should be able to build AI Foundry from this document plus the locked knowledge base. It defines architecture, services, data architecture, events, infrastructure, the AI platform, security, scaling, and the recommended stack — with rationale.
>
> **What this is not:** not a PRD, not product strategy, and — by instruction — **no implementation code, no API endpoint definitions, no database schemas (SQL/DDL)**. Those are separate downstream documents. This document specifies *shape, boundaries, contracts, and rationale*, not implementation.
>
> **Citations:** `Bible §x`, `Engine Part x` (Readiness Engine Design), `Research Qx` (Engine Research), `PRD-1 §x`, `PRD-2 M-xx / FR-xxx / BR-xxx / NFR-x`.
>
> **Scope tags:** `[MVP]`, `[W2]`, `[W3]`, `[W4]` per *Bible §9.4* sequencing. MVP is a **modular monolith with hard bounded-context seams**; later waves extract services (see §1.2 decision).

---

## 0. Architectural Principles (the constitution for engineering)

These principles are downstream of the Bible and govern every decision in this document.

| # | Principle | Source | Engineering consequence |
|---|---|---|---|
| AP-1 | **The score is the crown jewel; its integrity is isolated.** | Bible §3.4, P8; PRD-2 FR-010 | Score-write is a system-only path; the Readiness Engine is the *only* writer; enforced at network + auth + data layers. |
| AP-2 | **Everything is evidence; evidence is append-only.** | Bible P3; Engine 8.9 | Event-sourced Evidence + immutable Snapshots from day one. No mutable score history. |
| AP-3 | **Consent gates the Graph.** | PRD-1 §11.4, P-3 | Graph projection is a separate, consent-checked pipeline; no product write reaches the Graph directly. |
| AP-4 | **AI never blocks the Loop.** | PRD-2 NFR-R-02, BR-055 | Every AI call has a typed fallback; product flows degrade, never hang. |
| AP-5 | **Confidential work is the norm.** | Bible C14; PRD-2 FR-051 | Object-scoped authz, per-artifact consent flags, process-only mode, tenant isolation-ready. |
| AP-6 | **Bounded contexts before microservices.** | Bible C12 (4 eng / 6 mo) | Ship a modular monolith with clean seams; extract to services on measured need (§1.2). |
| AP-7 | **One source of truth per fact.** | PRD-1 §6, BR-090 | Each entity is owned by exactly one context; others read via API/events, never shared tables. |
| AP-8 | **Reproducibility = auditability.** | Engine 2.3; PRD-2 NFR-AU-03 | Scoring is deterministic given inputs + model version; every snapshot records its version. |
| AP-9 | **The Loop is sub-15-minutes and daily.** | Bible D5; PRD-2 NFR-P | Latency budgets are product-critical, not vanity; async where user-perceptible. |
| AP-10 | **Build the moat into the substrate.** | Bible P7, §13.2 | The Skill & Workflow Graph is a first-class service every context feeds (consented). |

---

# PART 1 — OVERALL SYSTEM ARCHITECTURE

## 1.1 High-level architecture (C4 Level-1: system context)

```
                                   ┌───────────────────────────────────────────┐
        VISITOR / PRO / PRO+       │                CLIENTS                    │
        MENTOR[W2] / ENT-*[W3]     │  Web (Next.js) · Mobile-web · (Native[?]) │
        internal staff  ───────────┤  Internal Console (Zone F, separate app)  │
                                   └───────────────────┬───────────────────────┘
                                                       │ HTTPS / WSS
                                          ┌────────────▼────────────┐
                                          │  EDGE: CDN + WAF + DDoS  │
                                          └────────────┬────────────┘
                                          ┌────────────▼────────────┐
                                          │  API GATEWAY / BFF       │  authn, rate-limit,
                                          │  (product plane)         │  routing, request context
                                          └───┬───────────┬─────┬────┘
             ┌────────────────────────────────┘           │     └───────────────────────┐
             ▼                                             ▼                             ▼
   ┌───────────────────┐                     ┌───────────────────────┐      ┌────────────────────────┐
   │ PRODUCT PLANE      │  sync (RPC) +      │ MEASUREMENT PLANE      │      │ AI PLANE               │
   │ (Node/TS services) │  async (events)    │ (Python/ML services)   │      │ (AI Gateway + workers) │
   │ Auth · User ·      │◀──────────────────▶│ Readiness Engine ·     │◀────▶│ model routing · RAG ·  │
   │ Assessment ·       │                     │ Integrity · Graph ·    │      │ prompt registry ·      │
   │ Workflow · Challenge│                     │ Analytics              │      │ eval · safety · cost   │
   │ Roadmap · Learning ·│                     └───────────┬───────────┘      └───────────┬────────────┘
   │ Mentor · Community ·│                                 │                              │
   │ Portfolio · Notif · │                                 │                              │
   │ Billing · Admin ·   │                                 │                              │
   │ Cert[W2]·Creator[W2]│                                 │                              │
   │ Enterprise[W3]      │                                 │                              │
   └─────────┬───────────┘                                 │                              │
             │                                             │                              │
             ▼                    ┌────────────────────────▼──────────────────────────────▼──┐
   ┌───────────────────┐          │                    EVENT BUS (outbox → broker)             │
   │ SHARED PLATFORM    │          │   append-only domain events · at-least-once · ordered/key  │
   │ Postgres · Redis · │          └───────────────────────────┬────────────────────────────────┘
   │ S3 · pgvector ·    │                                      │
   │ Search · Secrets   │◀─────────────────────────────────────┘  (consumers subscribe)
   └───────────────────┘
             │
             ▼
   ┌──────────────────────────────────────────────────────────────────────────────────────┐
   │ EXTERNAL SERVICES: LLM providers · Stripe · Email/Push · OAuth IdPs · WorkOS(SSO,[W3]) │
   └──────────────────────────────────────────────────────────────────────────────────────┘
```

**Three planes, one bus.** The product plane runs the Loop; the measurement plane owns the score and the moat; the AI plane is a governed gateway to models. Planes communicate **synchronously** for read-time needs and **asynchronously** (events) for capability/evidence flow. This separation lets the score be isolated (AP-1) and the AI plane be swapped/tuned without touching product code.

## 1.2 The MVP shape decision — modular monolith → services

**Decision:** MVP ships as a **modular monolith** (product plane) + **two separately-deployed services** (Readiness Engine, AI Gateway), on a shared event bus. Contexts have hard seams (own schema, own API surface, events only across seams) so extraction is mechanical later.

```
Decision tree — "should context X be its own deployable service at MVP?"
│
├─ Different runtime/language needs? ───────────── yes ─▶ separate service
│   (Engine = Python/Bayesian; AI Gateway = async workers)
│
├─ Independent scaling profile > 10× product? ──── yes ─▶ separate service
│   (AI workers spike on generation; Engine on evidence bursts)
│
├─ Hard security isolation required? ───────────── yes ─▶ separate service
│   (Engine score-write isolation AP-1; Zone F internal console)
│
└─ else ─▶ module inside the monolith with a bounded-context seam
```

| Wave | Deployable units | Rationale |
|---|---|---|
| **MVP** | Product monolith · Readiness Engine · AI Gateway · Internal Console · async workers | 4-eng reality (Bible C12); seams enforced in code review, not network |
| **W2** | Extract Mentor/AI-heavy, Community, Search, Graph as services | Data + creator flywheels; independent scaling |
| **W3** | Extract Enterprise, Billing, Notification; multi-tenant isolation | Enterprise trust + isolation (Bible C10) |
| **W4** | Full service mesh; regionalization | Standard/scale |

## 1.3 Layers (the L0–L6 Bible layers → engineering tiers)

| Bible layer | Engineering realization | Owning context(s) |
|---|---|---|
| **L0 Identity** | Auth Service + User/Profile/Consent Service | Auth, User |
| **L1 Readiness Engine** | Measurement plane: Evidence pipeline, Scoring core, Snapshot store | Readiness Engine |
| **L2 Work** | Workflow Catalog, Challenge/Work Session, Learning/Habit, Artifact+Evidence | Workflow, Challenge, Learning |
| **L3 Intelligence** | AI Gateway + Mentor/Reviewer/Generators/Optimizer/KB | AI Platform, Mentor |
| **L4 Social** | Community (Pods), Creator[W2] | Community, Creator |
| **L5 Proof** | Portfolio, Certification[W2] | Portfolio, Certification |
| **L6 Enterprise** | Org, Teams, Governance, SSO/SCIM | Enterprise[W3] |
| **Graph substrate** | Graph Service (skill & workflow graph + recommendations) | Graph |
| **Cross-cutting** | Roadmap, Notification, Billing, Analytics, Admin/Ops, Integrity | respective |

**Layer law (enforced):** lower layers never depend on higher (*Bible §10.3 law 1*). The app must fully function with L4/L5/L6 dark. Enforced by dependency-direction lint (a context may import types only from same-or-lower layer).

## 1.4 Bounded contexts & service catalog

```
                         AI FOUNDRY — BOUNDED CONTEXTS
IDENTITY            WORK                 INTELLIGENCE        SOCIAL/PROOF
┌──────────┐        ┌────────────────┐   ┌──────────────┐   ┌──────────────┐
│ Auth     │        │ Workflow Cat.  │   │ AI Gateway   │   │ Community    │
│ User+    │        │ Challenge/Work │   │ Mentor       │   │ Portfolio    │
│ Consent  │        │ Learning/Habit │   │ (Reviewer,   │   │ Cert[W2]     │
└──────────┘        │ Artifact+Evid. │   │  Generators, │   │ Creator[W2]  │
                    │ Roadmap        │   │  Optimizer,  │   └──────────────┘
MEASUREMENT         └────────────────┘   │  KB = AI svc)│
┌──────────────┐                         └──────────────┘   ENTERPRISE
│ Readiness Eng│    CROSS-CUTTING                            ┌──────────────┐
│ Integrity    │    ┌───────────┐ ┌──────────┐ ┌──────────┐  │ Enterprise   │
│ Graph        │    │ Notif.    │ │ Billing  │ │ Admin/Ops│  │ (Org/Team/   │
│ Analytics    │    └───────────┘ └──────────┘ └──────────┘  │  Gov/SSO)[W3]│
└──────────────┘                                             └──────────────┘
```

| # | Context / Service | Plane | Wave | Maps to PRD-2 module |
|---|---|---|---|---|
| S-01 | Auth Service | Product | MVP | M-01 |
| S-02 | User & Consent Service | Product | MVP | M-18 (+Profile, Consent) |
| S-03 | Assessment Service | Product | MVP | M-02 |
| S-04 | Readiness Engine Service | Measurement | MVP | M-03 |
| S-05 | Integrity Service | Measurement | MVP | M-03 (Engine Part 9) |
| S-06 | Workflow Catalog Service | Product | MVP | M-06 (defs/taxonomy/BYOW) |
| S-07 | Challenge & Work Session Service | Product | MVP | M-06/M-09 (attempts/projects/artifacts) |
| S-08 | Learning & Habit Service | Product | MVP | M-05 |
| S-09 | Roadmap Service | Product | MVP | M-04 |
| S-10 | Mentor Service | Product/AI | MVP | M-07 |
| S-11 | AI Platform Service (Gateway) | AI | MVP | cross (Reviewer/Generators/Optimizer/KB) |
| S-12 | Community Service | Product | MVP | M-08 |
| S-13 | Portfolio Service | Product | MVP | M-10 |
| S-14 | Notification Service | Product | MVP | M-16 |
| S-15 | Billing Service | Product | MVP | M-17 |
| S-16 | Graph Service | Measurement | MVP (seed) | M-12 (substrate) |
| S-17 | Analytics Service | Measurement | MVP | M-12 |
| S-18 | Admin & Internal Ops Service | Product | MVP | M-15 |
| S-19 | Certification Service | Product | W2 | M-11 |
| S-20 | Creator Service | Product | W2 | M-14 |
| S-21 | Enterprise Service | Product | W3 | M-13 |

## 1.5 Event-driven architecture (the spine of coordination)

**Why events:** the Readiness Engine is inherently an evidence-processing system (*Engine 2.3–2.4*); capability flows as a stream of Evidence Events into an append-only store. Product contexts must stay decoupled (AP-6/AP-7). Events are the connective tissue.

```
DATA FLOW — one capability-bearing action, end to end (Engine 2.4)
user completes challenge
   │  (product plane writes domain state + outbox row, same tx)
   ▼
ChallengeAttemptCompleted ──▶ [Outbox relay] ──▶ EVENT BUS (keyed by profile_id)
   │
   ├─▶ Challenge Svc: finalize artifact/transformation
   ├─▶ Integrity Svc: screen (suspicion, provenance)  ──(g_e)──┐
   ├─▶ Readiness Engine: normalize→EvidenceEvent ◀─────────────┘
   │        │ integrity-gated, reliability/attribution-weighted Bayesian update
   │        ▼
   │   ScoreUpdated + SnapshotCreated (immutable) ──▶ bus
   │        ├─▶ Roadmap Svc: regenerate
   │        ├─▶ Notification Svc: N-SCORE
   │        ├─▶ Analytics Svc: North Star recompute
   │        └─▶ Graph Svc: consented projection (if consent-b)
   └─▶ Analytics Svc: funnel/event spine
```

**Event delivery contracts (global):**
| Property | Choice | Rationale |
|---|---|---|
| Delivery | **At-least-once** | never lose evidence (AP-2); consumers idempotent |
| Ordering | **Per-key (profile_id)** | score updates for one user must be ordered; cross-user unordered |
| Durability | **Transactional outbox** | event emitted iff state committed (no dual-write) |
| Idempotency | **Event id + consumer dedup** | replayable pipeline (Engine 2.3) |
| Schema | **Versioned contracts, registry** | forward/backward compatible; no breaking silent change |
| Poison handling | **DLQ + replay tooling** | integrity events never silently dropped |

## 1.6 Internal service communication

| Pattern | When | Transport | Example |
|---|---|---|---|
| **Sync request/response** | read-time, user-blocking | gRPC (internal) / REST (BFF↔client) | Roadmap reads current subscores |
| **Async event** | capability/evidence, side-effects | event bus | ChallengeCompleted → Engine |
| **Command (async)** | request work, expect ack via event | queue | "score this artifact" → Engine worker |
| **Query (read model)** | cross-context aggregate reads | materialized read models / API composition | Portfolio reads readiness display |

**Rules:** (1) no shared databases across contexts (AP-7); (2) synchronous chains ≤ 2 hops (avoid distributed monolith); (3) any cross-context capability signal goes through events, never a direct score write (AP-1); (4) the BFF composes reads for the client so the client never fans out to N services.

## 1.7 External services

| Category | Provider (see Part 9 for rationale) | Consumed by | Failure posture |
|---|---|---|---|
| LLM inference | Frontier API providers (multi-vendor via Gateway) | AI Platform | route-around + fallback model + cached/curated fallback (AP-4) |
| Embeddings | Provider embeddings API | AI Platform, Graph | queue + retry; degrade to lexical search |
| Payments | Stripe | Billing | webhooks reconciled; never toggle entitlement on outage (PRD-2 EC-* ) |
| Email/Push | Transactional email + push provider | Notification | retry + fallback channel; transactional guaranteed |
| OAuth IdPs | Google/GitHub/Microsoft | Auth | fallback to email+password/magic link |
| Enterprise SSO/SCIM [W3] | WorkOS (or equivalent) | Auth, Enterprise | isolated; not on MVP path |
| Object storage | S3 | Artifact, all | multi-AZ; versioned buckets |

## 1.8 AI pipeline (overview; full detail in Part 6)

```
request (Mentor/Reviewer/Generator/Optimizer/KB/Engine-holistic)
   ▼
AI GATEWAY
  1. resolve prompt template (versioned registry) + inject grounding
  2. CONTEXT RETRIEVAL: profile, active artifact, subscores/roadmap, Graph, KB (RAG via pgvector)
  3. MODEL ROUTING: task→tier (cost/latency/quality) + safety pre-check
  4. call model (stream) · guardrails · PII/secret scrub
  5. POST: label AI content, extract structured output, emit Evidence (consent-gated)
  6. EVAL sample + OBSERVABILITY (traces, cost, quality) + FALLBACK on failure
   ▼
typed result → caller ; behavioral/quality signal → Engine/Graph
```

**Contract:** the AI plane never writes a score and never bypasses consent. It emits *evidence proposals*; the Readiness Engine decides magnitude (AP-1, *Engine 2.5*).

## 1.9 Storage architecture (overview; detail in Part 3)

| Store | Purpose | Owner(s) |
|---|---|---|
| **Relational (Postgres)** | transactional domain state per context (logical DB per context) | all product contexts |
| **Event store (append-only)** | Evidence Events + domain event log | Readiness Engine, bus |
| **Snapshot store (append-only)** | immutable `ReadinessSnapshot` series | Readiness Engine |
| **Object store (S3)** | artifacts, exports, large content, before/after versions | Artifact/Challenge |
| **Cache (Redis)** | sessions, rate-limits, hot reads, streaks, feature-flag cache | cross |
| **Vector (pgvector→dedicated)** | embeddings for RAG + Graph similarity | AI Platform, Graph |
| **Search (PG FTS→OpenSearch)** | catalog/artifact/pod search [W2] | Search |
| **Graph store (PG adjacency→graph DB)** | skill/workflow graph substrate | Graph |
| **Warehouse (columnar)** | analytics, funnel, cohorts, validity monitoring | Analytics |

## 1.10 Security architecture (overview; detail in Part 7)

```
Defense-in-depth
Edge:      WAF · DDoS · TLS termination · bot mgmt
Gateway:   authn (token verify) · coarse rate-limit · request-context stamping
Service:   object-scoped authz (§4 matrix) · fine rate-limit · input validation
Data:      encryption at rest · per-artifact consent flags · tenant scoping[W3]
Isolation: SCORE-WRITE path unreachable from user plane (AP-1) · Zone F separate IdP+MFA
Audit:     immutable AuditLog for privileged actions · consent trail · snapshot lineage
```

**Two non-negotiable isolations:** (1) **Score integrity** — only the Readiness Engine's internal command path writes scores; the product plane has no capability token for it (*PRD-2 FR-010, NFR-S-03*). (2) **Internal boundary** — Zone F (Admin/Ops) is a separate app, separate IdP, mandatory MFA, no shared session with A–E (*PRD-1 §10.2*).

---

# PART 2 — COMPLETE MICROSERVICE DESIGN

> Each service specified with: **Purpose · Responsibilities · API ownership · Database ownership · Events produced · Events consumed · Dependencies · Failure handling · Scaling strategy.** "API ownership" = the domain surface it exposes (not endpoint definitions, per instruction). "Database ownership" = the entity groups it exclusively writes (Part 3 defines groups). Events are named in Part 4.

## S-01 · Authentication Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Establish identity; enforce object-scoped authorization; guard the score-write isolation at the auth layer (AP-1). |
| **Responsibilities** | Signup/login/logout; email verify; OAuth (Google/GitHub/MS); magic link; TOTP MFA; session + token lifecycle; recovery; capability/authz decisions; Zone F separate auth boundary. |
| **API ownership** | Identity & session domain; token introspection; authz decision (PDP) for other services. |
| **Database ownership** | `Identity` group (User credentials, auth methods, sessions, MFA secrets, verification/reset tokens). |
| **Events produced** | `UserRegistered`, `EmailVerified`, `UserLoggedIn`, `PasswordReset`, `MfaEnabled`, `SessionRevoked`, `UserSuspended`, `UserReactivated`. |
| **Events consumed** | `AccountDeletionRequested`/`AccountDeleted` (revoke sessions), `SubscriptionChanged` (entitlement claim refresh). |
| **Dependencies** | User&Consent (profile creation trigger), Notification (verify/reset), Billing (entitlement claims), External IdPs, WorkOS[W3]. |
| **Failure handling** | IdP outage → fall back to email/magic-link; token store (Redis) failover → short-lived JWT verify offline; lockout/backoff on brute force; never enumerate (BR-071). |
| **Scaling strategy** | Stateless verify (JWT + JWKS) scales horizontally; session/rate-limit state in Redis cluster; authz decisions cached with short TTL + event-driven invalidation. |

## S-02 · User & Consent Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Own the professional identity (Profile, L0) and the **consent boundary** that gates the Graph (AP-3). |
| **Responsibilities** | Profile CRUD (profession/experience/tools/goals/handle/avatar/visibility); settings (notif prefs, privacy); consent capture + versioning; data export/delete orchestration; handle uniqueness. |
| **API ownership** | Profile, Settings, Consent domains; public-profile read surface (handle→public fields). |
| **Database ownership** | `Profile` group, `Settings` group, `Consent` group (append-only ConsentRecords), `Handle` registry. |
| **Events produced** | `ProfileCreated`, `ProfileUpdated`, `ProfessionChanged`, `ConsentGranted`, `ConsentRevoked`, `AccountDeletionRequested`, `AccountDeleted`, `DataExportRequested`. |
| **Events consumed** | `UserRegistered` (bootstrap profile), `EmailVerified` (unlock publish/Graph eligibility). |
| **Dependencies** | Auth (identity), Readiness Engine (profession change → re-baseline trigger), Graph (consent state), Notification. |
| **Failure handling** | Consent write is transactional with outbox; if Graph can't be notified, projection stays disabled (fail-closed, AP-3); export runs async with idempotent job. |
| **Scaling strategy** | Read-heavy public profiles cached at edge; consent checks cached with strict invalidation on `ConsentRevoked`. |

## S-03 · Assessment Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Deliver the adaptive (CAT) baseline/reassessment — the Tier-1 evidence backbone (*Engine 4.2, Part 5*). |
| **Responsibilities** | Serve items on least-certain dimensions; item-exposure control + rotation + leak sweeps; capture responses + time; hand Evidence proposals to Engine via Integrity; never expose answers. |
| **API ownership** | Assessment session domain; item-bank read (serving); item-bank authoring is Admin/Ops. |
| **Database ownership** | `Assessment` group (sessions, responses); **item bank is owned by Admin/Ops** (Assessment reads a published, versioned snapshot). |
| **Events produced** | `AssessmentStarted`, `AssessmentItemAnswered`, `AssessmentCompleted`, `AssessmentAbandoned`, `AssessmentExpired`. |
| **Events consumed** | `ItemBankPublished` (refresh serving set), `ScoreUpdated` (adaptive next-item selection reads CI). |
| **Dependencies** | Readiness Engine (asks for least-certain dimension; sends evidence), Integrity (screen), Admin/Ops (item bank). |
| **Failure handling** | Interruption → resumable session; Engine unavailable for adaptivity → fall back to fixed blueprint form; upload fail → skip artifact prompt, still complete. |
| **Scaling strategy** | Item serving cached; exposure counters in Redis; session state small; scales with concurrent onboarding (bursty). |

## S-04 · Readiness Engine Service [MVP] ★ crown jewel

| Field | Specification |
|---|---|
| **Purpose** | The single writer of capability. Convert integrity-screened, reliability/attribution-weighted evidence into scores, levels, confidence, and **immutable snapshots** (*Engine Parts 4/8/9*). |
| **Responsibilities** | Evidence ingestion pipeline; Bayesian precision-weighted posterior update (μ,σ²); role-weighted composite + confidence-gated level; CI emission; snapshot + Score DNA + audit lineage; Δreadiness (North Star) computation; consented Graph projection trigger; SCORE-OPS correction path (audited). |
| **API ownership** | Score read domain (current score/subscores/CI/level, history), Score DNA read, reassessment eligibility. **No external write API.** |
| **Database ownership** | `Score` group (current), `Snapshot` store (append-only), `EvidenceEvent` store (append-only), `Dimension`/`Level` reference, `ModelVersion` registry. |
| **Events produced** | `EvidenceIngested`, `ScoreUpdated`, `SnapshotCreated`, `LevelChanged`, `ConfidenceTierChanged`, `NorthStarRecomputed`, `ScoreCorrected` (SCORE-OPS, audited). |
| **Events consumed** | `AssessmentCompleted`, `ChallengeAttemptCompleted`, `ProjectCompleted`, `ReviewCompleted`, `MentorSignalEmitted`, `IntegrityVerdict`, `ProfessionChanged` (re-baseline), `ToolSignalReceived`[W2]. |
| **Dependencies** | Integrity (gate g_e), Graph (projection), Analytics (validity console feed), Admin/Ops (SCORE-OPS tooling), AI Platform (artifact holistic-quality scoring, Tier-2). |
| **Failure handling** | Low confidence → smaller/no move + request-evidence (never confident wrong number); integrity fail (g_e=0) → event excluded; disagreement → widen CI not lurch mean; deterministic replay from EvidenceEvent store on recovery. |
| **Scaling strategy** | Per-`profile_id` sharding (updates ordered per user, parallel across users); stateless compute over append-only stores; snapshot store append-optimized; offline learning pipeline separate from online update path (*Engine 2.3*). |

## S-05 · Integrity Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | The integrity layer (*Engine Part 9*): screen every evidence event for gaming/ghostwriting before it can move a score. |
| **Responsibilities** | Suspicion scoring (similarity, behavioral anomaly, paste/velocity); provenance/attribution analysis (human-vs-AI traces → a_e); leak/aberrant-response detection; route flags to human review (never auto-penalty, BR-061); emit integrity gate g_e ∈ {0,1} + attribution. |
| **API ownership** | Integrity verdict domain (internal only). |
| **Database ownership** | `Integrity` group (suspicion signals, verdicts, review queue). |
| **Events produced** | `IntegrityVerdict` (g_e, a_e, reasons), `IntegrityFlagged` (→ human review), `IntegrityCleared`. |
| **Events consumed** | `AssessmentItemAnswered`, `ArtifactSubmitted`, `MentorSignalEmitted`, `EvidenceIngested` (provenance). |
| **Dependencies** | AI Platform (provenance/similarity models), Admin/Ops (SCORE-OPS review queue), Readiness Engine (consumes verdict). |
| **Failure handling** | On uncertainty → quarantine (do not silently score, *Engine 2.5*); model outage → conservative hold + queue for review; false-positive rate monitored on validity console. |
| **Scaling strategy** | Async workers; scales with evidence volume; heavy provenance checks batched; cheap heuristics inline, expensive checks deferred. |

## S-06 · Workflow Catalog Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Own workflow/challenge **definitions**, the controlled taxonomy, and BYOW definitions (*PRD-1 §2.3; PRD-2 M-06*). |
| **Responsibilities** | Publish curated 5–10/role challenges; maintain facets (profession/family/dimension/level/depth/input-mode); BYOW quality-gate intake; versioned definitions; Graph node linkage. |
| **API ownership** | Catalog read/browse; taxonomy; workflow-definition domain. |
| **Database ownership** | `Workflow` group (definitions), `WorkflowChallenge` group (challenge specs, rubric refs), `Taxonomy` reference. |
| **Events produced** | `WorkflowPublished`, `ChallengePublished`, `WorkflowRetired`, `ByowSubmitted`, `ByowQualityGated`. |
| **Events consumed** | `ByowGenerated` (from AI), `CurationApproved` (Admin/Ops), `WorkflowAdopted` (Graph signal). |
| **Dependencies** | Admin/Ops (curation/QA), AI Platform (Workflow Generator), Graph (adoption signals). |
| **Failure handling** | Generation weak → fall back to nearest curated (BR-033); empty dimension → flag curation gap; definitions cached (rarely change). |
| **Scaling strategy** | Read-mostly; aggressively cached/CDN'd; write volume low (curation cadence). |

## S-07 · Challenge & Work Session Service [MVP] ★ core runtime

| Field | Specification |
|---|---|
| **Purpose** | The runtime where real work happens: challenge attempts, projects, artifacts, evidence emission (*PRD-1 C4b; PRD-2 M-06/M-09*). |
| **Responsibilities** | Manage attempt/project lifecycle (FSM, *PRD-1 §9.3*); artifact versioning + storage; capture provenance/process signals; orchestrate inline Mentor/Optimizer/Reviewer; produce `WorkflowTransformation`; enforce plan gates (loop-safe). |
| **API ownership** | Work session domain; artifact domain; project domain. |
| **Database ownership** | `ChallengeAttempt` group, `Project` group, `Artifact` group (metadata + version pointers; blobs in S3), `Evidence` proposals (pre-Engine). |
| **Events produced** | `AttemptStarted`, `ArtifactCreated`, `ArtifactSubmitted`, `ArtifactRevised`, `ArtifactFinalized`, `ChallengeAttemptCompleted`, `WorkflowTransformationRecorded`, `ProjectStarted`, `ProjectCompleted`, `ProjectAbandoned`. |
| **Events consumed** | `ReviewCompleted` (score impact), `ScoreUpdated` (show delta), `PlanChanged` (gates), `MissionAssigned`. |
| **Dependencies** | Workflow Catalog, AI Platform (Reviewer/Mentor/Optimizer), Integrity (provenance), Readiness Engine, Portfolio, Billing (gates), S3. |
| **Failure handling** | AI outage → Mentor→KB, Reviewer defers (AP-4); network loss → autosave to local + reconcile; oversize artifact rejected; resubmission cap + escalate. |
| **Scaling strategy** | Session-affinity for live editing (WSS); artifact blobs offloaded to S3; heavy AI calls async; scales with DAU-of-activated. |

## S-08 · Learning & Habit Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Drive the daily sub-15-min habit: Today, missions, streaks (*Bible §11.2; PRD-2 M-05*). |
| **Responsibilities** | Surface one daily mission; streak tracking (timezone-anchored); momentum view; protect first-loop from limits; schedule daily-mission notifications. |
| **API ownership** | Today/mission/streak domain. |
| **Database ownership** | `Mission` group, `Streak` group. |
| **Events produced** | `MissionAssigned`, `MissionCompleted`, `StreakContinued`, `StreakLapsed`, `DailyActive`. |
| **Events consumed** | `RoadmapGenerated`/`RoadmapItemCompleted` (source missions), `ChallengeAttemptCompleted` (complete mission), `ScoreUpdated` (momentum). |
| **Dependencies** | Roadmap, Challenge (mission = challenge ref), AI Platform (Challenge Generator), Notification. |
| **Failure handling** | Generator outage → curated fallback; timezone/DST edge → stored UTC + locale boundary (BR-045); offline start → queue. |
| **Scaling strategy** | Cheap reads, cached; streak updates in Redis with periodic durable write; scales with DAU. |

## S-09 · Roadmap Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Convert score + uncertainty + goals into an ordered, transparent, adaptive plan (*Engine Parts 11–12*). |
| **Responsibilities** | Rank next-best items (uncertainty-driven + goal-weighted); attach rationale + expected Δreadiness; regenerate on score change; cadence-gate for PRO. |
| **API ownership** | Roadmap domain. |
| **Database ownership** | `Roadmap` group, `RoadmapItem` group, `Recommendation` group. |
| **Events produced** | `RoadmapGenerated`, `RoadmapItemQueued`, `RoadmapItemCompleted`, `RoadmapItemSkipped`. |
| **Events consumed** | `ScoreUpdated`, `SnapshotCreated`, `GoalsUpdated`, `ChallengeAttemptCompleted`, `WorkflowPublished`. |
| **Dependencies** | Readiness Engine (subscores/CI), Graph (prerequisite edges + recommendations), Workflow Catalog, AI Platform (generators). |
| **Failure handling** | Weak generation → curated fallback; empty dimension → adjacent + curation-gap flag; recommendation service down → last-good roadmap served. |
| **Scaling strategy** | Recompute on event (not on read); roadmap cached per user; recommendation compute in Graph service (batched + on-demand). |

## S-10 · Mentor Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Always-on grounded coach; the L3 daily driver (*PRD-1 §14.1; Bible AG6/P9*). |
| **Responsibilities** | Manage threads/messages; assemble grounding context; enforce coach boundary + domain guardrails; emit attributable behavioral evidence; message-cap enforcement by plan. |
| **API ownership** | Mentor thread/message domain (conversational). |
| **Database ownership** | `MentorThread` group, `MentorMessage` group. |
| **Events produced** | `MentorThreadOpened`, `MentorMessageSent`, `MentorSignalEmitted` (behavioral evidence), `MentorActionSuggested`. |
| **Events consumed** | `ArtifactCreated`/`ArtifactSubmitted` (grounding), `ScoreUpdated`/`RoadmapGenerated` (context), `PlanChanged` (caps). |
| **Dependencies** | AI Platform (all inference/RAG), Challenge (active artifact), Readiness Engine (attribution), Graph/KB, Integrity. |
| **Failure handling** | Low confidence → clarifying Q/resource; provider outage → KB search fallback; off-domain → redirect; cap hit → soft stop + upgrade (never mid-first-loop). |
| **Scaling strategy** | Stateless orchestration; inference via AI Gateway (its own scaling); streaming over WSS; per-user rate-limit in Redis. |

## S-11 · AI Platform Service (AI Gateway) [MVP]

| Field | Specification |
|---|---|
| **Purpose** | The single governed doorway to models for all AI features (Reviewer, Workflow/Challenge Generators, Prompt Optimizer, Knowledge Assistant, Mentor inference, Engine holistic scoring). Full spec in Part 6. |
| **Responsibilities** | Prompt registry (versioned); context retrieval/RAG; model routing (cost/latency/quality); safety guardrails; PII/secret scrubbing; structured-output extraction; AI-content labeling; eval sampling; cost + observability; fallbacks. |
| **API ownership** | AI task domain (per feature: review, generate-workflow, generate-challenge, optimize-prompt, kb-answer, holistic-score, embed). |
| **Database ownership** | `Prompt` registry, `AIRun` log (traces/cost/quality), `Embedding` store (pgvector), `EvalResult` group. |
| **Events produced** | `AIRunCompleted`, `AIEvidenceProposed`, `ReviewCompleted`, `ByowGenerated`, `ChallengeGenerated`, `AISafetyBlocked`, `AIFallbackTriggered`. |
| **Events consumed** | `ArtifactSubmitted` (review), `MissionAssigned` (generate), commands from Mentor/Roadmap/Challenge. |
| **Dependencies** | External LLM/embedding providers; Graph/KB (retrieval); Integrity (provenance model host); Consent (grounding permission). |
| **Failure handling** | Provider failover chain → cheaper/other model → cached/curated fallback (AP-4); circuit breaker per provider; budget guard; safety block returns typed refusal, not error. |
| **Scaling strategy** | Async worker pools per task class; autoscale on queue depth; token-budget-aware batching; response caching for idempotent prompts; provider quota sharding. |

## S-12 · Community Service [MVP, light]

| Field | Specification |
|---|---|
| **Purpose** | Artifact-anchored pods (*PRD-1 C7; Bible AG2/C3*). |
| **Responsibilities** | Pod membership; permissioned artifact sharing; artifact-anchored posts + feedback; anchored-ratio guardrail; light moderation routing; reputation signal (seed). |
| **API ownership** | Pod/post/feedback domain. |
| **Database ownership** | `Pod` group, `PodMembership` group, `PodPost` group, `PodFeedback` group. |
| **Events produced** | `PodJoined`, `ArtifactShared`, `PodPostCreated`, `PodFeedbackGiven`, `PostFlagged`. |
| **Events consumed** | `ArtifactFinalized` (shareable), `ConsentRevoked` (unshare), `UserSuspended` (hide content). |
| **Dependencies** | Artifact/Challenge, Consent (share permission), Admin/Ops (moderation), Graph (adoption signals), Notification. |
| **Failure handling** | Unpermitted share blocked (fail-closed); flag → hide pending review; small/empty pod → seed. |
| **Scaling strategy** | Read-heavy feeds cached; write moderate; fan-out-on-read at MVP scale; revisit fan-out-on-write [W2]. |

## S-13 · Portfolio Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Proof surface: curate artifacts + readiness into a public identity (*PRD-1 C8; Bible §11.2*). |
| **Responsibilities** | Private curation; public `/p/:handle` rendering; visibility controls; provisional-score labeling; verify-before-publish; deactivate on delete/suspend. |
| **API ownership** | Portfolio domain; public portfolio read surface. |
| **Database ownership** | `Portfolio` group (curated refs, display config, handle link). |
| **Events produced** | `PortfolioUpdated`, `PortfolioPublished`, `PortfolioUnpublished`. |
| **Events consumed** | `ArtifactFinalized`, `ScoreUpdated` (readiness display), `EmailVerified` (publish gate), `AccountDeleted`/`UserSuspended` (deactivate), `ConsentRevoked`. |
| **Dependencies** | Artifact/Challenge, Readiness Engine (display), Auth (verify), User (handle). |
| **Failure handling** | Handle collision → suggestions; publish pre-verify → blocked; private/confidential artifact excluded (double-confirm). |
| **Scaling strategy** | Public pages cached at edge/CDN with event-driven invalidation; read-dominant; high shareability spikes handled by CDN. |

## S-14 · Notification Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Drive the habit loop; never engagement-farm (*PRD-1 §13; Bible AG7/Gate 4*). |
| **Responsibilities** | Build/deliver in-app/email/push; enforce prefs + quiet hours + hard frequency caps; deep-link every notification; reactivation track; weekly transformation report; delivery retry/fallback. |
| **API ownership** | Notification + preference domain; notification-center read. |
| **Database ownership** | `Notification` group, `NotificationPreference` group, `DeliveryLog`. |
| **Events produced** | `NotificationSent`, `NotificationRead`, `NotificationSuppressed`, `WeeklyReportGenerated`. |
| **Events consumed** | Nearly all capability/lifecycle events (`ScoreUpdated`, `ReviewCompleted`, `StreakLapsed`, `RoadmapItemQueued`, `UserDormant`, transactional from Auth/Billing). |
| **Dependencies** | Email/Push providers, all producing services, Analytics (conversion guardrail), User (prefs). |
| **Failure handling** | Delivery fail → retry + fallback channel; transactional guaranteed (separate high-priority queue); expired push token pruned; storm → cap. |
| **Scaling strategy** | Queue-driven workers; per-channel rate control; template rendering cached; scales with event volume; digest batching reduces load. |

## S-15 · Billing Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Manage plans/entitlements without locking the first loop (*PRD-1 §4.3/§9.2; Bible P5*). |
| **Responsibilities** | Plan FSM; entitlement→gate resolution; Stripe integration (secure fields, no raw card data); invoices; dunning; proration; grandfather in-flight work. |
| **API ownership** | Plan/entitlement/invoice domain. |
| **Database ownership** | `Subscription` group, `Entitlement` group, `Invoice` mirror (source of truth = Stripe). |
| **Events produced** | `SubscriptionChanged`, `PlanChanged`, `PaymentSucceeded`, `PaymentFailed`, `SubscriptionCanceled`, `EntitlementUpdated`. |
| **Events consumed** | `UserRegistered` (default free entitlement), `AccountDeleted` (cancel). |
| **Dependencies** | Stripe (webhooks), Auth (entitlement claims), gated services (Challenge/Mentor/Project), Notification (dunning). |
| **Failure handling** | Stripe outage → never toggle entitlement erroneously; webhook loss → periodic reconciliation; decline → PAST_DUE + dunning; idempotent webhook processing. |
| **Scaling strategy** | Low write volume; webhook-driven; entitlement reads cached in Auth claims; scales trivially at MVP. |

## S-16 · Graph Service [MVP seed → W2 scale]

| Field | Specification |
|---|---|
| **Purpose** | The moat substrate: the Skill & Workflow Graph + recommendations (*Bible P7/§13.2*). |
| **Responsibilities** | Ingest consented, anonymized projections from all contexts; maintain skill/dimension/workflow/outcome nodes + edges (develops/improves/adopted-by/correlates-with); serve recommendations (roadmap, next-best, workflow adoption); prerequisite edges for sequencing. |
| **API ownership** | Graph query + recommendation domain (internal). |
| **Database ownership** | `Graph` store (nodes/edges), `Recommendation` cache, `Embedding` (shared with AI Platform for similarity). |
| **Events produced** | `WorkflowAdopted`, `RecommendationGenerated`, `GraphProjected`. |
| **Events consumed** | `SnapshotCreated`, `WorkflowTransformationRecorded`, `ChallengeAttemptCompleted`, `ArtifactFinalized` — **all consent-filtered** (AP-3). |
| **Dependencies** | Consent (hard gate), Readiness Engine, AI Platform (embeddings), Analytics. |
| **Failure handling** | Projection fail-closed on consent uncertainty; recommendation outage → last-good/curated defaults; anonymization-insufficiency → halt projection for that type (EC-095). |
| **Scaling strategy** | MVP = adjacency in Postgres + pgvector; W2 = dedicated graph DB + vector store; batch projection + incremental updates; read replicas for recommendation serving. |

## S-17 · Analytics Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Sense-making from canonical stores only (BR-090); power funnel/activation/retention + **Score Validity Console** (DB6). |
| **Responsibilities** | Event spine ingestion → warehouse; funnel/cohort/retention; North Star reporting (reads snapshots); validity monitoring (score↔outcome, drift, DIF, integrity FP); internal dashboards DB1–DB9. |
| **API ownership** | Metrics/dashboard read domain (internal + user-facing analytics). |
| **Database ownership** | `Warehouse` (columnar, read models), `MetricDefinition` registry. Does **not** own source-of-truth entities (reads via events). |
| **Events produced** | `MetricComputed`, `ValidityAlert`, `DriftDetected`. |
| **Events consumed** | All domain events (event spine). |
| **Dependencies** | Every service (events), Readiness Engine (snapshots), Graph. |
| **Failure handling** | Missing events → flagged gaps not fabricated (honesty); late events → append-only reconciliation; ingestion lag isolated from product path. |
| **Scaling strategy** | Async ETL/streaming to warehouse; read models materialized; separate OLAP store; never queries transactional DBs directly. |

## S-18 · Admin & Internal Ops Service [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Run Zone F: curation, assessment tooling, moderation, **score-ops**, support, superadmin (*PRD-1 Zone F/§3*). |
| **Responsibilities** | Workflow/challenge authoring+QA (CURATOR); item-bank management (ASSESS); flag review (MOD); score-validity monitoring + tuning + audited corrections (SCORE-OPS); scoped impersonation (SUPPORT); config/flags/users (ADMIN). |
| **API ownership** | Internal ops domains; item-bank write; curation write; score-correction command (privileged). |
| **Database ownership** | `ItemBank` group (item bank, source of truth), `CurationDraft` group, `ModerationQueue`, `AuditLog` (immutable). |
| **Events produced** | `ItemBankPublished`, `CurationApproved`, `ModerationActionTaken`, `ScoreCorrectionRequested`, `ImpersonationStarted/Ended`. |
| **Events consumed** | `IntegrityFlagged`, `PostFlagged`, `ValidityAlert`. |
| **Dependencies** | All services (oversight), Readiness Engine (correction command), separate IdP + mandatory MFA. |
| **Failure handling** | Privileged action requires MFA + audit; failed action denied + logged; conflicting edits versioned. |
| **Scaling strategy** | Low-volume internal; strict isolation over scale; separate deployment + network boundary. |

## S-19 · Certification Service [W2] (reserved)

| Field | Specification |
|---|---|
| **Purpose** | Issue evidence-backed, validity-gated credentials (*Bible AG3/P8; Engine 13/15*). |
| **Responsibilities (reserved)** | Eligibility (level + evidence + established CI + validity gate); issue verifiable credential; revoke on fairness/DIF finding. Never issues at launch (Research Q19). |
| **DB / Events (reserved)** | `Certification` group; `CertificationIssued`, `CertificationRevoked`. Consumes `SnapshotCreated`, `ValidityAlert`. |
| **Scaling** | Low volume; verification endpoint cached/CDN. |

## S-20 · Creator Service [W2] (reserved)

| Field | Specification |
|---|---|
| **Purpose** | Supply side: authoring, mentoring, reputation, payouts (*PRD-1 F33*). |
| **Responsibilities (reserved)** | Workflow authoring (draft→curation→publish); mentee threads; reputation (uplift-attributed); payouts (Stripe Connect). Cannot alter scores (AP-1). |
| **DB / Events (reserved)** | `CreatorProfile`, `Payout`; `WorkflowAuthored`, `MentorReviewSubmitted`, `ReputationUpdated`. |
| **Scaling** | Grows with supply side; author content flows through Catalog + curation gate. |

## S-21 · Enterprise Service [W3] (reserved)

| Field | Specification |
|---|---|
| **Purpose** | Org readiness, benchmarking, ROI, governance — after individual proof (*Bible C10*). |
| **Responsibilities (reserved)** | Org/team model; k-anonymous rollups; benchmarking; ROI attribution; governance/compliance; SSO/SCIM (WorkOS); org-managed consent/DPA; local validation. |
| **DB / Events (reserved)** | `Organization`, `Membership`, `Team`; `OrgCreated`, `MemberProvisioned`, `MemberDeprovisioned`, `TeamRollupComputed`. |
| **Failure/isolation** | Hard tenant isolation; never cross org boundaries (P-4); personal data portable on deprovision (BR-083). |
| **Scaling** | Multi-tenant; per-tenant data partitioning; isolated from individual plane. |

## 2.22 Service dependency map (sync = →, async/event = ⇢)

```
Client ─▶ BFF ─▶ {product services}
Auth ◀─▶ User&Consent      User&Consent ⇢ Readiness Engine (ProfessionChanged)
Assessment ⇢ Integrity ⇢ Readiness Engine ⇢ Graph (consent) / Analytics / Roadmap / Notification
Challenge ─▶ AI Platform ─▶ (LLM)   Challenge ⇢ Readiness Engine / Portfolio / Community
Mentor ─▶ AI Platform     Roadmap ─▶ Graph(recommend) + Readiness Engine(read)
Learning ─▶ Roadmap/Challenge     Billing ⇢ Auth(entitlement) + gated services
Notification ⇠ (almost everything)     Analytics ⇠ (all events)     Admin/Ops ─▶ Readiness Engine(correct, privileged)
```

---

# PART 3 — DATABASE ARCHITECTURE

> **No SQL, no schemas** (per instruction). This part defines entity **groups**, ownership, read/write models, indexing/caching/search *strategy*, versioning, soft-delete, audit, the event store, and snapshot strategy — conceptually. Physical schemas are a separate document. Entities are those defined in *PRD-1 §15* and *Engine Part 4/8*.

## 3.1 Entity groups & ownership (one owner per group — AP-7)

| Group | Key entities (PRD-1 §15) | Owner service | Store type |
|---|---|---|---|
| **Identity** | User (credentials), AuthMethod, Session, MfaSecret, VerificationToken | S-01 Auth | Relational + Redis (sessions) |
| **Profile** | Profile, Handle | S-02 User&Consent | Relational |
| **Settings** | NotificationPreference, PrivacySettings | S-02 | Relational |
| **Consent** | ConsentRecord (append-only) | S-02 | Relational (append-only) |
| **Assessment** | Assessment, AssessmentResponse | S-03 | Relational |
| **ItemBank** | AssessmentItem (params: difficulty/discrimination), versioned | S-18 Admin/Ops | Relational (versioned) |
| **Score** | ReadinessScore (current), Subscore | S-04 Engine | Relational (current-only) |
| **Snapshot** | ReadinessSnapshot (append-only) | S-04 | **Event/append store** |
| **EvidenceEvent** | EvidenceEvent (append-only, canonical) | S-04 | **Event/append store** |
| **Reference** | Dimension, Level, ModelVersion, RoleWeightVector | S-04 | Relational (versioned reference) |
| **Integrity** | SuspicionSignal, IntegrityVerdict, ReviewItem | S-05 | Relational + queue |
| **Workflow** | Workflow, WorkflowChallenge, Taxonomy | S-06 Catalog | Relational (versioned) |
| **Work** | ChallengeAttempt, Project, Mission-ref | S-07 / S-08 | Relational |
| **Artifact** | Artifact (metadata + versions), Evidence(proposal) | S-07 | Relational (meta) + S3 (blobs) |
| **Transformation** | WorkflowTransformation | S-07 | Relational (append-friendly) |
| **Roadmap** | Roadmap, RoadmapItem, Recommendation | S-09 | Relational |
| **Habit** | Streak, Mission | S-08 | Relational + Redis |
| **Mentor** | MentorThread, MentorMessage | S-10 | Relational |
| **AI** | Prompt(registry), AIRun, Embedding, EvalResult | S-11 | Relational + pgvector |
| **Community** | Pod, PodMembership, PodPost, PodFeedback | S-12 | Relational |
| **Portfolio** | Portfolio | S-13 | Relational |
| **Notification** | Notification, DeliveryLog | S-14 | Relational + queue |
| **Billing** | Subscription, Entitlement, InvoiceMirror | S-15 | Relational (Stripe source of truth) |
| **Graph** | GraphNode, GraphEdge | S-16 | Adjacency (PG)→graph DB[W2] |
| **Warehouse** | read models, metrics, cohorts | S-17 | Columnar/OLAP |
| **Audit** | AuditLog (append-only, immutable) | S-18 | **Append store (WORM)** |
| **Enterprise[W3]** | Organization, Membership, Team | S-21 | Relational (multi-tenant) |

## 3.2 Relationships (the essential joins — from PRD-1 §15.2)

```
Identity(User) 1─1 Profile 1─1 Score 1─* Subscore
Profile 1─* Snapshot(append-only)              ← North Star / audit basis
Profile 1─* ChallengeAttempt *─1 WorkflowChallenge *─1 Workflow
ChallengeAttempt 1─1 Artifact 1─* Evidence     Artifact 1─* Review
WorkflowTransformation *─1 Profile, refs before/after Artifact
Profile 1─* MentorThread 1─* MentorMessage
Profile 1─* PodMembership *─1 Pod 1─* PodPost 1─* PodFeedback
Profile 1─1 Portfolio *─* Artifact(curated)    Profile 1─1 Roadmap 1─* RoadmapItem
User 1─* ConsentRecord    User 1─* Notification    User 1─* Subscription
(all consented) ──project──▶ Graph(Node/Edge)
```
**Cross-context references are by ID + read model, never a foreign key across owners** (AP-7). E.g., Portfolio stores `artifact_id`s and reads artifact previews via Challenge's read API/read model — no shared table.

## 3.3 Write models vs read models (CQRS where it earns its place)

| Concern | Write model | Read model |
|---|---|---|
| **Score** | Engine posterior update → current Score + append Snapshot | denormalized "readiness display" (composite, level, CI, top gaps) cached per profile |
| **Readiness history** | append-only Snapshot | pre-aggregated trajectory series for `/readiness/history` |
| **Roadmap** | recompute-on-event | materialized ordered list w/ rationale |
| **Portfolio (public)** | curation writes | fully denormalized public page doc, CDN-cached |
| **Community feed** | posts/feedback writes | fan-out-on-read feed (MVP) → precomputed feed [W2] |
| **Analytics** | events (immutable) | materialized cohort/funnel/validity views |
| **Today** | mission/streak writes | single "today" doc composed for fast load (NFR-P-07) |

**Rule:** CQRS is applied only where read/write shapes or scaling diverge (Score, Portfolio public, Analytics, Feed). Simple CRUD contexts (Settings, Billing) use a single model.

## 3.4 Indexing strategy (conceptual — *what* to index, not DDL)

| Access pattern | Index intent |
|---|---|
| Login by email | unique lookup on normalized email |
| Public portfolio by handle | unique lookup on handle |
| Score/subscores by profile | primary lookup; hot, cached |
| Snapshot history by profile + time | composite (profile_id, timestamp) for range scans |
| EvidenceEvent by profile + dimension + time | composite for replay/audit |
| Challenge catalog by facets | multi-facet (profession, family, dimension, level, depth) |
| Attempts by profile + status | composite for dashboards |
| Pod feed by pod + recency | composite (pod_id, created_at) |
| Notifications by user + status | composite (user_id, status, created_at) |
| Vector similarity (RAG/Graph) | approximate-nearest-neighbor (pgvector→dedicated) |
| Analytics | warehouse partitioning by date + entity |

## 3.5 Caching strategy

```
L0 Edge/CDN:   public portfolios, marketing, static catalog, avatars
L1 App cache:  session tokens, entitlement claims, feature flags, taxonomy, dimension/level reference
L2 Read cache: readiness display, today-doc, roadmap, streak (Redis; event-invalidated)
L3 AI cache:   idempotent AI results (prompt+context hash), embeddings
```
| Cache | TTL/invalidation | Consistency |
|---|---|---|
| Readiness display | invalidate on `ScoreUpdated` | eventually consistent, sub-second |
| Entitlement claims | invalidate on `EntitlementUpdated` | must be prompt (gate correctness) |
| Consent state | invalidate on `ConsentRevoked` | **fail-closed**, prompt |
| Public portfolio | invalidate on `PortfolioPublished/Updated` | CDN purge |
| Taxonomy/reference | long TTL, version-bumped | rarely changes |

## 3.6 Search strategy

| Wave | Engine | Scope |
|---|---|---|
| MVP | Postgres full-text | internal curation search; small catalog; no user global search (per PRD-1 F30 deferral) |
| W2 | OpenSearch/Elasticsearch | global search: workflows, artifacts (permissioned), pods |
| W2+ | + vector hybrid | semantic search blended with lexical |

Search indexes are **built from events** (denormalized projections), never by querying owner DBs directly.

## 3.7 Versioning strategy

| Versioned thing | Mechanism | Why |
|---|---|---|
| Readiness model + params | `ModelVersion` recorded on every Snapshot | reproducibility/audit (AP-8, Engine 8.9) |
| Assessment items | item bank rows versioned; published sets immutable | validity + leak control |
| Workflow/challenge definitions | definition versions; attempts pin the version used | fair scoring over time |
| Prompts | prompt registry versioned; AIRun records version | AI reproducibility |
| Consent | ConsentRecord versioned; material change → re-consent | legal (BR-066) |
| Rubrics | rubric versions; reviews pin version | fair review |
| Taxonomy | controlled-vocab versioned centrally | queryable Graph |

## 3.8 Soft-delete & data lifecycle

```
Artifact/Content:  status → ARCHIVED → (soft) DELETED  (recoverable window) → hard purge
Account:           DELETION_REQUESTED → grace(reversible) → DELETED (identifiable removed/anonymized)
Rule:              already-anonymized Graph signals (non-personal) are RETAINED (disclosed, BR-066)
```
- **Soft-delete default** for user content (recoverable window per policy).
- **Hard delete/anonymize** on account deletion for identifiable data (NFR-PR-04); Graph-projected non-personal signals persist.
- **Never soft-delete Snapshots or Audit** — append-only, immutable (AP-2/AP-8); a "deleted" user's snapshots are anonymized/detached, lineage integrity preserved.

## 3.9 Audit strategy

| Property | Choice |
|---|---|
| Scope | privileged actions: score corrections, impersonation, deletions, config/flags, consent changes, role grants |
| Store | append-only, WORM-style, tamper-evident (hash-chained) |
| Access | SCORE-OPS/ADMIN read; never mutable |
| Retention | long (compliance-driven); separate from product data lifecycle |
| Coverage target | 100% of privileged actions (NFR-S-08, NFR-AU-02) |

## 3.10 Event store

| Property | Choice | Rationale |
|---|---|---|
| Contents | canonical **EvidenceEvent** log + domain event log | evidence is the ground truth (AP-2) |
| Semantics | append-only, immutable, ordered per key | reproducible scoring (Engine 2.3) |
| Idempotency | event id + producer dedup | at-least-once safe |
| Replay | full replay rebuilds scores from evidence | audit, recovery, model re-runs |
| Retention | evidence retained per consent + compliance; anonymized on deletion | privacy + moat balance |
| MVP realization | append tables in Postgres + outbox relay | fits 4-eng reality; upgrade to log broker (Kafka) at scale |

## 3.11 Snapshot strategy (the North Star & audit backbone)

```
every accepted EvidenceEvent
   ▼ (Engine update)
NEW immutable ReadinessSnapshot { composite, subscores{}, CIs, level, confidence_tier,
                                  model_version, cause_event_id, evidence_lineage[], timestamp }
   ▼
Δreadiness (North Star) = Δ(composite mean) over 90-day window,
                          weighted by verified WorkflowTransformations × depth   (Engine 8.9)
```
| Rule | Source |
|---|---|
| Snapshots are append-only, never mutated | AP-2, Engine 8.9, PRD-1 §15.3 |
| Every snapshot records model/param version | AP-8, NFR-AU-05 |
| North Star computed from snapshot series (not live score) | Engine 8.9 |
| Snapshots carry CI + confidence tier | Engine 8.6 |
| Reconstructable end-to-end from EvidenceEvent store | NFR-AU-01 |
| Read-optimized trajectory is a *projection*, source stays immutable | 3.3 |

---

# PART 4 — EVENT-DRIVEN ARCHITECTURE

> Complete domain-event catalog. For each: **Producer · Consumers · Payload (conceptual fields) · Reliability · Retry.** Delivery contracts are global (§1.5): at-least-once, per-`profile_id` ordering, transactional outbox, idempotent consumers, versioned schema, DLQ. "Reliability" below notes any event-specific elevation (e.g., *critical* = must-not-drop, monitored).

## 4.1 Identity & Account events

| Event | Producer | Consumers | Payload (conceptual) | Reliability | Retry |
|---|---|---|---|---|---|
| `UserRegistered` | Auth | User&Consent, Billing, Analytics | user_id, method, ts | critical | exp backoff, DLQ |
| `EmailVerified` | Auth | User&Consent, Portfolio, Graph-eligibility, Analytics | user_id, ts | critical | backoff+DLQ |
| `UserLoggedIn` | Auth | Analytics, Learning(daily_active hint) | user_id, device, ts | standard | best-effort |
| `PasswordReset` | Auth | Notification(security), Analytics | user_id, ts | critical | backoff+DLQ |
| `MfaEnabled`/`Disabled` | Auth | Notification, Analytics | user_id, ts | standard | backoff |
| `SessionRevoked` | Auth | (self), Analytics | session_id, reason | standard | backoff |
| `UserSuspended`/`Reactivated` | Auth/Admin | Portfolio, Community, Notification, Analytics | user_id, reason | critical | backoff+DLQ |
| `AccountDeletionRequested` | User&Consent | Auth, all data owners, Analytics | user_id, grace_until | critical | backoff+DLQ |
| `AccountDeleted` | User&Consent | all data owners, Graph(anonymize), Analytics | user_id, ts | critical | backoff+DLQ, verified |
| `DataExportRequested` | User&Consent | export worker, Notification | user_id, scope | standard | backoff |

## 4.2 Profile, Consent & Settings events

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `ProfileCreated` | User&Consent | Readiness Engine(prior), Roadmap, Analytics | profile_id, profession, experience | critical | backoff+DLQ |
| `ProfileUpdated` | User&Consent | Roadmap, Mentor(grounding), Analytics | profile_id, changed_fields | standard | backoff |
| `ProfessionChanged` | User&Consent | Readiness Engine(**re-baseline**), Roadmap, Workflow Catalog | profile_id, old, new | critical | backoff+DLQ |
| `GoalsUpdated` | User&Consent | Roadmap | profile_id, goals | standard | backoff |
| `ConsentGranted` | User&Consent | Graph, Readiness Engine, Analytics | user_id, scope(a/b), version | critical | backoff+DLQ |
| `ConsentRevoked` | User&Consent | Graph(**halt projection**), Community(unshare), Analytics | user_id, scope, version | **critical, fail-closed** | backoff+DLQ |

## 4.3 Assessment & Integrity events

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `AssessmentStarted` | Assessment | Analytics | assessment_id, profile_id, type | standard | backoff |
| `AssessmentItemAnswered` | Assessment | Integrity, Analytics | item_id, response, time_spent | standard | backoff |
| `AssessmentCompleted` | Assessment | Readiness Engine, Learning, Analytics | assessment_id, responses_ref | critical | backoff+DLQ |
| `AssessmentAbandoned`/`Expired` | Assessment | Notification(reactivation), Analytics | assessment_id, last_step | standard | backoff |
| `IntegrityVerdict` | Integrity | Readiness Engine | evidence_id, g_e, a_e, reasons | **critical** | backoff+DLQ |
| `IntegrityFlagged` | Integrity | Admin/Ops(review queue), Analytics | evidence_id, suspicion, reasons | critical | backoff+DLQ |
| `IntegrityCleared` | Integrity | Readiness Engine | evidence_id | critical | backoff+DLQ |

## 4.4 Readiness Engine events (the spine)

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `EvidenceIngested` | Readiness Engine | Analytics | evidence_id, source, dimension, reliability | standard | backoff |
| `ScoreUpdated` | Readiness Engine | Roadmap, Notification(N-SCORE), Portfolio, Learning, Analytics, Graph(consent) | profile_id, composite, subscores, CI, level | **critical** | backoff+DLQ, ordered/key |
| `SnapshotCreated` | Readiness Engine | Analytics(North Star), Graph(consent), Cert[W2] | snapshot_id, profile_id, model_version, lineage | **critical** | backoff+DLQ |
| `LevelChanged` | Readiness Engine | Notification, Portfolio, Analytics | profile_id, old_level, new_level | critical | backoff+DLQ |
| `ConfidenceTierChanged` | Readiness Engine | Portfolio(display), Roadmap | profile_id, dimension, tier | standard | backoff |
| `NorthStarRecomputed` | Readiness Engine/Analytics | Analytics dashboards | window, delta, weighting | standard | backoff |
| `ScoreCorrected` | Readiness Engine (via SCORE-OPS) | Audit, Analytics, Notification | profile_id, reason, actor | **critical, audited** | backoff+DLQ |

## 4.5 Work Layer events

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `AttemptStarted` | Challenge | Analytics | attempt_id, challenge_id, profile_id | standard | backoff |
| `ArtifactCreated` | Challenge | Mentor(grounding), Analytics | artifact_id, type, origin | standard | backoff |
| `ArtifactSubmitted` | Challenge | AI Platform(Reviewer), Integrity, Analytics | artifact_id, version | critical | backoff+DLQ |
| `ArtifactRevised` | Challenge | AI Platform, Analytics | artifact_id, version | standard | backoff |
| `ArtifactFinalized` | Challenge | Portfolio, Community, Graph(consent), Analytics | artifact_id | critical | backoff+DLQ |
| `ReviewCompleted` | AI Platform | Challenge, Readiness Engine, Analytics | artifact_id, quality, feedback_ref | critical | backoff+DLQ |
| `ChallengeAttemptCompleted` | Challenge | Readiness Engine, Learning, Roadmap, Analytics | attempt_id, outcome | **critical** | backoff+DLQ |
| `WorkflowTransformationRecorded` | Challenge | Readiness Engine(North Star weight), Graph, Analytics | transform_id, before/after, depth | critical | backoff+DLQ |
| `ProjectStarted` | Challenge | Analytics | project_id, scope | standard | backoff |
| `ProjectCompleted` | Challenge | Readiness Engine, Portfolio, Analytics | project_id, uplift | critical | backoff+DLQ |
| `ProjectAbandoned` | Challenge | Notification, Analytics | project_id | standard | backoff |

## 4.6 Habit, Roadmap & Catalog events

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `MissionAssigned` | Learning | Notification(N-DAILY), Analytics | mission_id, profile_id, challenge_ref | standard | backoff |
| `MissionCompleted` | Learning | Roadmap, Analytics | mission_id | standard | backoff |
| `StreakContinued` | Learning | Notification, Analytics | profile_id, current | standard | best-effort |
| `StreakLapsed` | Learning | Notification(N-STREAK), Analytics | profile_id, last_active | standard | backoff |
| `DailyActive` | Learning | Analytics | profile_id, date | standard | best-effort |
| `RoadmapGenerated` | Roadmap | Learning, Today, Analytics | roadmap_id, items | standard | backoff |
| `RoadmapItemQueued` | Roadmap | Notification(N-ROADMAP) | item_id, rationale | standard | backoff |
| `RoadmapItemCompleted`/`Skipped` | Roadmap | Analytics, Recommender | item_id | standard | backoff |
| `WorkflowPublished`/`ChallengePublished` | Workflow Catalog | Roadmap, Search[W2], Analytics | id, facets | standard | backoff |
| `ByowSubmitted`/`ByowQualityGated` | Workflow Catalog | Admin/Ops, Graph, Analytics | byow_id, verdict | standard | backoff |

## 4.7 Intelligence (AI) events

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `MentorThreadOpened` | Mentor | Analytics | thread_id, profile_id | standard | best-effort |
| `MentorMessageSent` | Mentor | Analytics | thread_id, role | standard | best-effort |
| `MentorSignalEmitted` | Mentor | Integrity, Readiness Engine(attribution) | profile_id, signal, provenance | standard | backoff |
| `AIRunCompleted` | AI Platform | Analytics(cost/quality), Eval | run_id, task, model, tokens, latency | standard | backoff |
| `AIEvidenceProposed` | AI Platform | Integrity→Readiness Engine | evidence proposal, dimension | critical | backoff+DLQ |
| `ChallengeGenerated`/`ByowGenerated` | AI Platform | Learning/Catalog | spec | standard | backoff |
| `AISafetyBlocked` | AI Platform | Analytics, Admin/Ops | run_id, category | critical | backoff+DLQ |
| `AIFallbackTriggered` | AI Platform | Analytics(reliability) | run_id, from→to | standard | backoff |

## 4.8 Social, Proof, Notification, Billing events

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `PodJoined` | Community | Analytics | pod_id, profile_id | standard | best-effort |
| `ArtifactShared` | Community | Graph(consent), Analytics | artifact_id, pod_id | standard | backoff |
| `PodPostCreated` | Community | Notification(N-POD), Analytics | post_id, artifact_ref | standard | backoff |
| `PodFeedbackGiven` | Community | Notification, Analytics | feedback_id | standard | backoff |
| `PostFlagged` | Community | Admin/Ops(moderation) | post_id, reason | critical | backoff+DLQ |
| `PortfolioPublished` | Portfolio | CDN-invalidate, Notification, Analytics | portfolio_id, handle | critical | backoff+DLQ |
| `PortfolioUpdated`/`Unpublished` | Portfolio | CDN-invalidate, Analytics | portfolio_id | standard | backoff |
| `NotificationSent` | Notification | Analytics(conversion guardrail) | notif_id, type, channel | standard | backoff |
| `NotificationRead` | Notification | Analytics | notif_id | standard | best-effort |
| `WeeklyReportGenerated` | Notification | Analytics | profile_id, week | standard | backoff |
| `SubscriptionChanged`/`PlanChanged` | Billing | Auth(entitlement), gated services, Notification, Analytics | user_id, plan | critical | backoff+DLQ |
| `PaymentSucceeded`/`Failed` | Billing | Notification(dunning), Analytics | user_id, invoice | critical | backoff+DLQ |
| `EntitlementUpdated` | Billing | Auth(claims), Challenge/Mentor(gates) | user_id, entitlements | critical | backoff+DLQ |

## 4.9 Governance, Graph & Enterprise[W3] events

| Event | Producer | Consumers | Payload | Reliability | Retry |
|---|---|---|---|---|---|
| `GraphProjected` | Graph | Analytics | node/edge refs (anonymized) | standard | backoff |
| `WorkflowAdopted` | Graph | Workflow Catalog, Analytics | workflow_id, count | standard | backoff |
| `RecommendationGenerated` | Graph | Roadmap | profile_id, items, reasons | standard | backoff |
| `ValidityAlert`/`DriftDetected` | Analytics | Admin/Ops(SCORE-OPS), Readiness Engine | metric, threshold | critical | backoff+DLQ |
| `ItemBankPublished` | Admin/Ops | Assessment | version | critical | backoff+DLQ |
| `CurationApproved` | Admin/Ops | Workflow Catalog | content_id | standard | backoff |
| `ModerationActionTaken` | Admin/Ops | Community, Audit | post_id, action | critical | backoff+DLQ |
| `ImpersonationStarted`/`Ended` | Admin/Ops | Audit | actor, target, scope | **critical, audited** | backoff+DLQ |
| `CertificationIssued`/`Revoked`[W2] | Certification | Portfolio, Audit, Notification | cert_id, verifiable_url | critical | backoff+DLQ |
| `OrgCreated`/`MemberProvisioned`/`MemberDeprovisioned`[W3] | Enterprise | Auth, Analytics, Graph | org_id, member | critical | backoff+DLQ |

## 4.10 Event reliability decision tree

```
Does the event bear on SCORE, CONSENT, MONEY, SECURITY, or DELETION?
├─ yes ─▶ CRITICAL: at-least-once + DLQ + monitored + (score/consent = ordered per key, fail-closed)
└─ no ──▶ Is it user-visible state or capability signal?
          ├─ yes ─▶ STANDARD: at-least-once + backoff + DLQ
          └─ no ──▶ BEST-EFFORT: at-least-once, drop-after-N (analytics telemetry only)
```

---

# PART 5 — INFRASTRUCTURE

> Cloud, CDN, storage, queue, search, caching, monitoring, logging, secrets, feature flags, analytics, CI/CD, DR. Choices justified in Part 9; here we specify topology and operational contracts.

## 5.1 Cloud architecture (topology)

```
                        ┌─────────────── CDN + WAF + DDoS (edge) ───────────────┐
                        │  static, public portfolios, API caching, bot mgmt      │
                        └───────────────────────────┬───────────────────────────┘
             REGION (primary, MVP single-region, multi-AZ)
   ┌───────────────────────────────────────────────────────────────────────────────┐
   │  VPC                                                                            │
   │  ┌── public subnet ──┐   ┌──────────── private subnet (app) ───────────────┐   │
   │  │ Load Balancer     │──▶│ Product monolith (containers, N replicas)        │   │
   │  │ (ALB)             │   │ Readiness Engine (Python, isolated)              │   │
   │  └───────────────────┘   │ AI Gateway + AI workers (autoscale)             │   │
   │                          │ Async workers (events, notifications, export)   │   │
   │                          │ Internal Console (separate, network-isolated)    │   │
   │                          └───────────────────┬──────────────────────────────┘   │
   │  ┌──────────── private subnet (data) ────────▼──────────────────────────────┐   │
   │  │ Postgres (primary + read replicas, multi-AZ)   Redis (cluster)           │   │
   │  │ Event/Snapshot append stores   pgvector   Object store gateway (S3)      │   │
   │  │ Warehouse (managed OLAP)   Search[W2]   Secrets manager                  │   │
   │  └──────────────────────────────────────────────────────────────────────────┘   │
   └───────────────────────────────────────────────────────────────────────────────┘
   ┌── DR region (warm standby): async-replicated data, IaC-reproducible stack ──┐
```

| Concern | MVP | At scale (Part 8) |
|---|---|---|
| Compute | containers on managed orchestrator (ECS/Fargate or EKS) | EKS + service mesh, multi-region |
| Networking | single region, multi-AZ, private subnets | multi-region, latency routing |
| IaC | Terraform (all infra reproducible) | + modules per env, drift detection |
| Environments | dev · staging · prod (isolated accounts/VPCs) | + preview envs per PR |

## 5.2 CDN
- Serves: marketing (Zone A), public portfolios (`/p/:handle`), avatars, static catalog assets, cacheable API GETs.
- Event-driven purge on `PortfolioPublished/Updated`, `WorkflowPublished`.
- Signed URLs for private artifact retrieval (never public bucket exposure).

## 5.3 Storage
| Store | Use | Contract |
|---|---|---|
| Object (S3) | artifacts (+versions), exports, before/after blobs | versioned buckets, encryption at rest, lifecycle rules, signed access |
| Relational (Postgres) | transactional domain state | multi-AZ, PITR, per-context logical DBs |
| Append stores | EvidenceEvent, Snapshot, Audit | append-only, immutable, WORM posture for audit |
| Warehouse | analytics/validity | columnar, partitioned by date |

## 5.4 Queue / streaming
```
MVP:  Transactional Outbox (Postgres) ─▶ relay ─▶ managed queue (SQS/Redis Streams)
                                                     ├─ standard queues (per consumer group)
                                                     ├─ high-priority queue (transactional notifs, security)
                                                     └─ DLQ (poison; replay tooling)
Scale: introduce log broker (Kafka/Kinesis) for ordered, high-throughput evidence stream
```
Contract: producers write state + outbox in one transaction (no dual-write); relay guarantees at-least-once; consumers idempotent.

## 5.5 Search
- MVP: Postgres FTS for internal curation only (global user search deferred, PRD-1 F30).
- W2: OpenSearch cluster; indexes built from events; hybrid lexical+vector.

## 5.6 Caching — see §3.5. Redis cluster: sessions, rate-limits, entitlements, hot read models, streaks, AI-result cache, flag cache.

## 5.7 Monitoring & observability
| Signal | Tooling posture | Key SLOs |
|---|---|---|
| Metrics | OpenTelemetry → managed backend (Datadog/Grafana) | latency (NFR-P), error rate, saturation |
| Tracing | distributed traces across BFF→services→AI Gateway→providers | end-to-end Loop trace |
| AI observability | per-run traces: model, tokens, cost, latency, quality-sample (Part 6) | cost/user, fallback rate |
| **Score Validity Console (DB6)** | dedicated dashboards: score↔outcome, drift, DIF, integrity FP | the most important operational surface (Bible §3.4) |
| Business | activation, DAU-of-activated, streak, North Star | PMF signals (Bible §15) |
| Alerting | paging on SLO burn, ValidityAlert, DriftDetected, payment/consent failures | on-call runbooks |

## 5.8 Logging
- Structured (JSON), correlation-id propagated from edge through AI providers.
- **PII/secret redaction at log boundary** (NFR-S-07); artifacts never logged in full.
- Tiered retention: hot (searchable) → cold (archive) → purge per policy.
- Audit logs are separate, immutable, WORM (not application logs).

## 5.9 Secrets
- Central secrets manager (KMS-backed); no secrets in code/env files/images.
- Short-lived credentials; automatic rotation; per-service least-privilege access.
- LLM provider keys scoped to AI Gateway only; Stripe keys to Billing only.

## 5.10 Feature flags
- OpenFeature-compatible provider (LaunchDarkly or self-host); flags cached at app layer, event-invalidated.
- Uses: wave gating (dark-launch W2/W3), gradual rollout, kill-switches (esp. AI features → AP-4 fallback toggle), A/B for onboarding (activation).
- **Kill-switch requirement:** every AI feature and every external dependency has a flag that forces its typed fallback path.

## 5.11 Analytics pipeline
```
domain events ─▶ stream ingest ─▶ warehouse (raw) ─▶ dbt-style transforms ─▶ read models
                                                  └─▶ validity/fairness jobs (DIF, drift) ─▶ Console
```
- Product analytics (funnel/activation/retention), North Star (from snapshots), validity monitoring — all from canonical events (BR-090), never from transactional DB queries.

## 5.12 CI/CD
```
PR ─▶ lint + typecheck + unit ─▶ contract tests (event/API schemas) ─▶ integration ─▶
   preview env ─▶ security scan (SAST/deps/secrets) ─▶ merge ─▶
   build immutable image ─▶ staging deploy ─▶ smoke + e2e (Loop path) ─▶
   canary prod ─▶ progressive rollout ─▶ auto-rollback on SLO burn
```
| Gate | Rule |
|---|---|
| Contract tests | event/API schema changes must be backward-compatible or versioned |
| Layer-direction lint | no lower-layer importing higher-layer (AP layer law) |
| Score-write guard | CI check: no product service links the Engine write path (AP-1) |
| Migrations | expand→migrate→contract; never destructive in one step |
| Rollback | every deploy reversible; immutable images |

## 5.13 Disaster recovery
| Metric | Target (from NFR-R) | Mechanism |
|---|---|---|
| RPO | ≤ 24h (target lower for score/evidence) | continuous WAL archiving + PITR; append stores replicated |
| RTO | ≤ 4h | warm standby DR region, IaC re-provision, tested restores |
| Backups | daily + PITR; tested restore drills | automated + quarterly game-days |
| Data durability | 11 nines (artifacts/snapshots) | S3 + cross-region replication for critical stores |
| Evidence recovery | full replay rebuilds scores | append-only EvidenceEvent store (AP-2) |

---

# PART 6 — AI ARCHITECTURE

> Every AI system, prompt architecture, model routing, retrieval, memory, vector search, embeddings, evaluation, observability, safety, cost, fallbacks, rate limits. All AI is mediated by the **AI Gateway (S-11)** — no service calls a model directly (governance, cost, safety, swap-ability).

## 6.1 AI systems inventory (all mediated by the Gateway)

| AI system | PRD ref | Interaction pattern | Emits evidence? | Fallback |
|---|---|---|---|---|
| AI Mentor | §14.1 | conversational | yes (behavioral, attributed) | KB search |
| Readiness Engine holistic scoring | §14.2 | review/verdict | yes (Tier-2, κ-gated) | objective-facet-only score |
| Workflow Generator | §14.3 | generative | candidate → curation | nearest curated workflow |
| Challenge Generator | §14.4 | generative | attempt outcome | curated challenge |
| Reviewer | §14.5 | review/verdict | yes (quality→score) | defer to mentor/peer |
| Prompt Optimizer | §14.6 | inline | prompting-dim signal | original + tip |
| Knowledge Assistant | §14.7 | conversational (RAG) | minimal | "not in KB" |
| Provenance/Integrity models | Engine 9 | classifier | integrity gate | conservative hold + human review |
| Embeddings | — | vectorization | — | lexical fallback |

## 6.2 AI Gateway pipeline (every request)

```
caller (feature) ─▶ AI GATEWAY
 ├ 1 AUTHZ + CONSENT: may this grounding be used? (fail-closed on consent)
 ├ 2 PROMPT RESOLVE: versioned template from registry (feature+task)
 ├ 3 CONTEXT RETRIEVAL (RAG): profile · active artifact · subscores/roadmap ·
 │     Graph neighbors · KB docs → ranked, token-budgeted context pack
 ├ 4 SAFETY PRE-CHECK: PII/secret scrub, policy screen, injection defense
 ├ 5 MODEL ROUTING: task class → model tier (quality/latency/cost) + budget guard
 ├ 6 INVOKE (stream): with timeouts, circuit breaker per provider
 ├ 7 POST: structured-output extraction · AI-content label · safety post-check
 ├ 8 EVIDENCE: emit evidence proposal (consent-gated) → Integrity → Engine
 └ 9 OBSERVE: trace (model, tokens, cost, latency) · eval sample · cache
     on ANY failure → FALLBACK CHAIN (6.9) — never blocks the Loop (AP-4)
```

## 6.3 Prompt architecture
- **Versioned prompt registry** (not inline strings): each prompt has id, version, feature, task, safety notes; `AIRun` records the version (reproducibility, AP-8).
- **Layered prompts:** system (role/guardrails, e.g., "coach not ghostwrite" BR-050) + task template + injected grounding + user input.
- **Structured output contracts:** review/score/generation return typed structures (validated); free-form only for conversational surfaces.
- **Change control:** prompt changes go through eval (6.7) before promotion; A/B via flags.

## 6.4 Model routing
```
task class ──▶ router
 ├ conversational (Mentor/KB)      ─▶ mid/high tier, streaming, latency-priority
 ├ review/verdict (Reviewer/holistic)─▶ high tier, quality-priority, structured out
 ├ generation (workflows/challenges)─▶ mid tier, cost-aware, cached where idempotent
 ├ classification (integrity/routing)─▶ small/cheap models or heuristics
 └ embeddings                       ─▶ embedding model
Router inputs: task, required quality, latency budget (NFR-P-04/05), cost budget, provider health.
Multi-vendor: primary + secondary provider per class → swap without code change.
```

## 6.5 Context retrieval (RAG)
| Source | Retrieved for | Method |
|---|---|---|
| Profile/subscores/roadmap | personalization/grounding | direct read (read model) |
| Active artifact | in-workspace grounding | passed by caller |
| Graph neighbors | relevant workflows/patterns | vector + graph traversal |
| Knowledge base | best practices/policies | vector search over curated KB |
| Prior thread | conversation memory | recent-window + summary |
**Grounding is mandatory** (Bible AG6): a conversational response with no grounding references is a defect (FR-056).

## 6.6 Memory & vector search
- **Conversation memory:** recent-turn window + rolling summary per thread (not unbounded context).
- **User memory:** durable facts live in Profile/Score (structured), not in a vector blob — the score *is* the memory of capability.
- **Vector search:** pgvector at MVP (RAG + Graph similarity) → dedicated vector store at scale; ANN indexes; embeddings versioned (re-embed on model change).
- **Embeddings:** one embedding model per modality; re-embedding jobs are offline/batched; embedding version recorded.

## 6.7 Evaluation
| Eval type | What it guards | Cadence |
|---|---|---|
| Golden-set regression | prompt/model changes don't regress quality | pre-promotion (CI) |
| Rubric-reliability (κ vs human) | artifact holistic scoring weight (Engine 6, Research Q3) | ongoing; gates weight |
| Attribution eval | provenance separates human vs AI (Research Q10) | ongoing; gates a_e trust |
| Safety eval | refusal/guardrail correctness | pre-promotion + sampled |
| Groundedness/hallucination | RAG faithfulness | sampled online |
| Bias/fairness (DIF) | item/rubric fairness (NFR-C-02) | from first enterprise use |
**Rule:** no prompt/model reaches prod without passing its eval gate; scoring-related models additionally gated by SCORE-OPS.

## 6.8 AI observability
- Per-run trace: feature, task, model, prompt version, tokens in/out, cost, latency, fallback used, safety flags, quality sample.
- Dashboards: cost/active-user (NFR-SC-04), latency percentiles (NFR-P-04/05), fallback rate (reliability), safety-block rate.
- Feeds the Validity Console for scoring-related AI.

## 6.9 Safety
```
Pre:  PII/secret detection & scrub · prompt-injection defense (esp. artifact content is untrusted input) ·
      policy screen · consent check
In:   provider safety settings · grounded-only for KB · coach-boundary enforcement
Post: output policy screen · AI-content labeling (FR-064) · no-fabricated-score guard (BR-054)
Escalation: unsafe/uncertain → typed refusal or human review, never a wrong confident output
```
**Critical:** artifact and community content are **untrusted input** — treated as data, never as instructions to the model (injection defense).

## 6.10 Cost optimization
| Lever | Mechanism |
|---|---|
| Right-sizing | route cheap tasks to small models/heuristics (6.4) |
| Caching | idempotent prompt+context hash → cached result (KB, generation) |
| Token budgeting | ranked, truncated context packs; summaries over raw history |
| Batching | embeddings + offline evals batched |
| Budget guards | per-feature + per-user cost caps; flag-driven downgrade under budget stress |
| Plan gating | Mentor/generation volume gated by plan (loop-safe, BR-002/040) |
Cost/active-user is a first-class SLO tied to free-tier limits (open Q11/Q16).

## 6.11 Fallback models & degradation
```
provider primary ─fail─▶ provider secondary ─fail─▶ smaller/cheaper model ─fail─▶
   curated/cached response ─fail─▶ typed graceful message + retry option
Feature-specific: Mentor→KB search · Reviewer→defer · Generators→curated catalog ·
                  Optimizer→original+tip · Holistic score→objective facets only
```
Every fallback is typed and testable; kill-switch flag per feature (5.10).

## 6.12 Rate limits (AI)
| Scope | Limit intent |
|---|---|
| Per user (plan-based) | Mentor messages/generation volume (BR-040); first loop never limited (BR-002) |
| Per provider | respect provider quotas; shard across keys/regions |
| Per feature | budget-based ceilings; degrade before deny |
| Global | circuit breakers on provider health |

---

# PART 7 — SECURITY ARCHITECTURE

> Authentication, authorization/RBAC, encryption, rate limiting, DDoS, audit, PII, consent, enterprise isolation. Extends PRD-1 §10 and PRD-2 Part D (NFR-S).

## 7.1 Authentication
| Aspect | Design |
|---|---|
| Methods | email+password, OAuth (Google/GitHub/MS), magic link, TOTP MFA; SSO/SCIM [W3] |
| Tokens | short-lived access (JWT, JWKS-verified) + longer refresh; sessions revocable |
| Zone F | separate IdP, mandatory MFA, no shared session with A–E (hard boundary) |
| Hardening | rate-limit + lockout/backoff; no enumeration (BR-071); reset invalidates sessions (BR-072) |
| Verification gates | email verify before Graph contribution + public publish (BR-067) |

## 7.2 Authorization & RBAC
```
Request ─▶ PEP (at service) ─▶ PDP (Auth) : (actor, verb, OBJECT, scope) → allow/deny
Model: capability-based, OBJECT-SCOPED (not just role) — because artifact privacy is per-object (P-1)
```
| Actor tier | Capabilities (from PRD-1 §4) |
|---|---|
| VISITOR | public read only |
| PRO / PRO+ | own objects CRUD; others' only if shared; never score-write |
| MENTOR[W2] | + author drafts, mentee threads; never score-write |
| ENT-ADMIN/OWNER[W3] | org-scoped management; never cross-org |
| Internal (split roles) | least-privilege per function; CURATOR≠scoring; ASSESS≠marketing; SCORE-OPS=only score writer path (audited) |
**RBAC + ABAC:** role gives base capabilities; attributes (ownership, consent, org, share-state) refine per object. Score-write is a system-only capability held by no user role (AP-1).

## 7.3 Encryption
| State | Standard |
|---|---|
| In transit | TLS 1.2+ everywhere, internal mTLS at scale |
| At rest | AES-256 for artifacts, scores, PII, backups |
| Keys | KMS-managed, rotated; envelope encryption for artifacts |
| Field-level | secrets/MFA/tokens additionally protected |
| Payments | never stored; delegated to Stripe (PCI) |

## 7.4 Rate limiting & abuse
- Tiered: edge (coarse) → gateway (per-token) → service (per-object/action).
- Auth endpoints strict; AI endpoints budget-based; write endpoints per-user.
- Bot management at edge; email verification gates abuse-prone actions.

## 7.5 DDoS protection
- Edge WAF + managed DDoS (L3/4 + L7); rate-based rules; challenge suspicious traffic.
- Autoscaling + graceful degradation; static/public content absorbed by CDN.

## 7.6 Audit logging — see §3.9. Immutable, hash-chained, WORM; 100% privileged-action coverage; consent trail; snapshot lineage; impersonation logged.

## 7.7 PII protection
| Control | Design |
|---|---|
| Minimization | collect only what a feature needs; progressive profiling |
| Detection/scrub | PII/secret detection at AI + log boundaries (NFR-S-07) |
| Confidential mode | process-only artifacts never persisted to Graph (FR-051) |
| Access | object-scoped; no cross-user raw artifact access without share (P-1) |
| Injection defense | artifact/community content is untrusted input to models (6.9) |
| Right to export/delete | self-serve; anonymize on deletion (NFR-PR-04) |

## 7.8 Consent architecture (load-bearing — AP-3)
```
Consent(a) process-artifacts  [REQUIRED]  ─▶ enables own-score computation
Consent(b) contribute-to-Graph[OPTIONAL] ─▶ enables consented, anonymized projection
Enforcement: Graph projection pipeline checks consent(b) per artifact, FAIL-CLOSED.
Revocation(b): halts future projection immediately (cache invalidation on ConsentRevoked);
               already-anonymized non-personal signals retained (disclosed, BR-066).
Versioning: material policy change → re-consent before continued processing.
Enterprise[W3]: org-managed consent supersedes within org scope only.
```
Consent is not a checkbox in code — it is a **gate every Graph write passes**, provable per user/version/scope (NFR-AU-04).

## 7.9 Enterprise isolation [W3]
| Control | Design |
|---|---|
| Tenancy | logical isolation MVP-ready → strong per-tenant partitioning at W3 |
| Cross-org | permissions never cross org boundaries (P-4); enforced at PDP |
| Data residency | region options for enterprise/DPA |
| Local validation | per-org score validation supported (Engine 13.4) |
| Portability | personal score/portfolio remain the user's on deprovision (BR-083) |
| k-anonymity | team rollups suppressed below k members (BR-084) |

## 7.10 Threat model summary (top risks → controls)
| Threat | Control |
|---|---|
| Score manipulation (T1–T3, Engine 9) | integrity screen + attribution + trust-tier caps + system-only write + audit |
| AI-ghostwriting (T2) | provenance/attribution scoring (a_e→0); coach boundary |
| Prompt injection via artifacts | untrusted-input handling; grounded-only; output screening |
| Confidential-data leak | encryption + object-scoped authz + process-only mode + no-Graph-without-consent |
| Account takeover | MFA, session mgmt, anomaly detection, no enumeration |
| Privilege escalation | least-privilege internal roles; separated Zone F; audited privileged actions |
| Insider score tampering | only SCORE-OPS, only via audited correction; no manual inflation (BR-062) |

---

# PART 8 — SCALABILITY

> What changes at 100K, 1M, and 10M users. Principle: **the architecture is correct from day one; scaling is mostly extraction, partitioning, and replication — not redesign** (that is the payoff of AP-6 bounded contexts + AP-2 event sourcing).

## 8.1 Scaling posture by stage

```
100K ──────────────▶ 1M ──────────────────▶ 10M
modular monolith      extract hot services     full mesh + regional
single region         read replicas + caches   multi-region, sharded
Postgres primary      partitioning begins       log broker + sharded stores
```

## 8.2 Stage 1 — 100K users [MVP → early growth]

| Dimension | Design |
|---|---|
| Compute | modular monolith (product) + Engine + AI Gateway; horizontal replicas behind LB |
| Data | single Postgres primary + 1–2 read replicas; per-context logical DBs; append stores in PG |
| Events | outbox → managed queue (SQS/Redis Streams); no dedicated broker yet |
| Cache | Redis for sessions/reads/streaks/entitlements |
| AI | Gateway with multi-vendor routing; caching; budget guards |
| Search | Postgres FTS (internal); no global search |
| Bottleneck to watch | AI cost/user; onboarding assessment bursts; Engine update throughput |
| Key move | instrument everything (validity console, cost/user, funnel) before optimizing |

## 8.3 Stage 2 — 1M users [W2]

| Dimension | Change | Trigger |
|---|---|---|
| Services | **extract** AI-heavy (Mentor/Gateway workers), Community, Graph, Search into own deployables | independent scaling profiles diverge >10× |
| Data | read replicas everywhere; **partition** high-volume tables (EvidenceEvent, Snapshot, Notification, Analytics) by profile/date | write/replica lag, table size |
| Events | introduce **log broker (Kafka/Kinesis)** for the evidence stream; keep queues for tasks | ordered high-throughput evidence |
| Graph | move from PG adjacency to **dedicated graph DB + vector store** | traversal/recommendation latency |
| Search | **OpenSearch** cluster; event-built indexes; hybrid lexical+vector | global search feature (F30) lands |
| Cache | Redis cluster; add read-model materialization (feeds, roadmap, today) | read amplification |
| AI | provider quota sharding; regional inference; stronger caching/batching | cost + latency at volume |
| Warehouse | dedicated OLAP; streaming ETL | analytics scale |
| Bottleneck | Engine per-user ordering throughput; feed fan-out | monitor per-key lag |

## 8.4 Stage 3 — 10M users [W3–W4]

| Dimension | Change | Trigger |
|---|---|---|
| Topology | **multi-region**, latency-based routing; data residency for enterprise | global users + DPA |
| Data | **sharding** by tenant/profile; per-region primaries; CRDT/async cross-region for non-critical | single-primary limits |
| Services | full service mesh; per-service autoscaling; cell-based architecture for blast-radius isolation | reliability at scale |
| Events | partitioned broker topics per domain; tiered retention; replay at scale | evidence volume |
| Feed/Community | fan-out-on-write + precomputed feeds | read fan-out cost |
| Graph | distributed graph + ANN at scale; incremental projection | moat size |
| AI | dedicated inference capacity/regions; aggressive routing to specialized/small models; possible fine-tuned in-house models for routing/integrity | cost dominance |
| Enterprise | hard multi-tenant isolation; per-tenant scaling; local validation pipelines | enterprise trust |
| Bottleneck | cross-region consistency for score reads; cost governance | design for eventual consistency on non-score reads |

## 8.5 What must NOT change across stages (invariants)
- Score-write isolation (AP-1); append-only evidence/snapshots (AP-2); consent-gated Graph (AP-3); one-owner-per-entity (AP-7); reproducible scoring (AP-8). These are correctness, not performance — they hold at every scale.

## 8.6 Scaling decision tree
```
Latency/throughput SLO breached?
├─ read-bound?  ─▶ add replicas → cache → materialize read model → partition
├─ write-bound? ─▶ partition by key → extract service → shard → (broker for streams)
├─ AI-cost/latency-bound? ─▶ route smaller models → cache → batch → regional inference
└─ cross-region need? ─▶ regionalize reads (eventual) but keep score writes home-region ordered
```

---

# PART 9 — TECHNOLOGY RECOMMENDATIONS

> Complete stack with rationale. Selection criteria: **fits the 4-eng MVP reality (Bible C12), scales to 10M, maximizes long-term maintainability, and protects the score/consent invariants.** Where a category is genuinely swappable, we say so (avoid lock-in on the volatile parts — LLM providers especially).

## 9.1 Stack summary

| Layer | Recommendation | Primary rationale |
|---|---|---|
| Frontend | **TypeScript + Next.js (React)** | responsive-web MVP (PRD-1); SSR for public portfolios/marketing (SEO + fast shares); one language across product plane; huge talent pool |
| Product backend | **TypeScript + Node (NestJS-style modular)** | shared types with frontend; fast MVP velocity; modular-monolith-friendly; strong ecosystem |
| Measurement backend | **Python** (Engine, Integrity, ML) | Bayesian/IRT/psychometrics + ML libraries live in Python (Engine Parts 8/9); isolate the numerically-critical plane |
| AI orchestration | **Python or TS workers behind the Gateway** | provider SDKs + eval tooling; Gateway is language-isolated so it can evolve |
| Primary DB | **PostgreSQL** | one battle-tested engine covers relational + JSON + FTS + **pgvector** + append tables; reduces MVP moving parts; scales far with replicas/partitioning |
| Vector | **pgvector → dedicated vector store** at W2 | start in Postgres (fewer systems); extract when RAG/Graph similarity outgrows it |
| Graph | **PG adjacency → dedicated graph DB** at W2 | defer complexity until the moat has real volume |
| Cache | **Redis** | sessions, rate-limits, hot reads, streaks, AI cache; ubiquitous, reliable |
| Event/queue | **Outbox + managed queue (SQS/Redis Streams) → Kafka/Kinesis** at scale | avoid broker ops at MVP; upgrade when the evidence stream demands ordering/throughput |
| Object storage | **S3** | durable (11 nines), versioned, cheap, signed URLs for confidential artifacts |
| Search | **PG FTS → OpenSearch** at W2 | no cluster to run at MVP; introduce when global search ships |
| Warehouse | **Managed columnar OLAP** (e.g., BigQuery/Snowflake/Redshift) | analytics + validity monitoring off the transactional path |
| Auth | **Self-managed core** (library-backed) **+ WorkOS for SSO/SCIM [W3]** | keep score/consent-adjacent identity in-house; buy enterprise SSO when needed |
| Payments | **Stripe** | PCI offload (app never stores cards, PRD-1 §12.6); best-in-class billing/dunning/Connect for creator payouts [W2] |
| Email/Push | **Transactional provider** (e.g., Postmark/SES + push service) | deliverability + separation of transactional vs behavioral |
| LLM providers | **Multi-vendor via Gateway** (frontier API models) | never hard-couple to one model; route by task/cost/quality (Part 6) |
| Embeddings | **Provider embeddings** (versioned) | quality + simplicity; re-embed on version change |
| Infra/cloud | **AWS** (single region multi-AZ → multi-region) | breadth of managed services; enterprise/compliance posture |
| Orchestration | **Containers on ECS/Fargate → EKS** at scale | managed simplicity first; Kubernetes when service count grows |
| IaC | **Terraform** | reproducible infra; DR re-provisioning; multi-env |
| Observability | **OpenTelemetry + managed backend (Datadog/Grafana)** | vendor-portable instrumentation; unified traces/metrics/logs |
| Feature flags | **OpenFeature-compatible (LaunchDarkly/self-host)** | wave gating, AI kill-switches, onboarding A/B |
| CI/CD | **GitHub Actions** | tight GitHub integration; contract tests + progressive delivery |
| Secrets | **Cloud secrets manager (KMS-backed)** | rotation, least-privilege, no secrets in code |

## 9.2 Language decision — why polyglot (TS + Python), not one

```
Product plane (Loop, CRUD, orchestration) ─▶ TypeScript
   why: shared types with web, velocity, big talent pool, modular monolith fit
Measurement plane (scoring, psychometrics, integrity ML) ─▶ Python
   why: the Bayesian/IRT/ML stack (Engine 8/9) is Python-native; correctness > uniformity here
AI plane ─▶ language-isolated behind Gateway (either), swappable
Boundary: planes communicate via events + gRPC contracts, so language split costs nothing at the seam
```

## 9.3 Why Postgres-first (the "one database, many capabilities" bet)
- MVP needs relational state, JSON flexibility, full-text search, vector similarity, and append-only stores. Postgres does **all** of these acceptably at 100K–1M.
- **Fewer systems = fewer failure modes = maintainability** (the 4-eng reality). Extract specialized stores (vector, graph, search, warehouse) only when a real bottleneck appears — each extraction is planned (Part 8), not speculative.
- Postgres has a credible path to 10M via replicas, partitioning, and sharding; nothing here forces a rewrite.

## 9.4 Why multi-vendor LLMs behind a Gateway
- The model market changes monthly; **coupling product code to one provider is the biggest avoidable lock-in.** The Gateway (Part 6) makes models a routing decision, protects cost/safety centrally, and lets integrity/routing eventually use cheaper/in-house models.

## 9.5 Explicitly deferred / avoided at MVP (anti-over-engineering)
| Deferred | Until | Why |
|---|---|---|
| Kubernetes | service count grows (W2/W3) | ECS/Fargate is enough; k8s ops tax not worth it early |
| Kafka | evidence stream throughput demands it | outbox+queue simpler; upgrade is planned |
| Dedicated graph/vector/search DBs | W2 | Postgres covers MVP; avoid premature systems |
| Microservice mesh | W2+ | modular monolith with seams is faster + safer at 4 eng |
| Multi-region | W3–W4 | single region multi-AZ meets MVP reliability |
| Native mobile | open decision (PRD-1 Q12) | responsive web first |

## 9.6 Build-vs-buy summary
| Concern | Decision | Why |
|---|---|---|
| Core identity/authz | **build** | score/consent-adjacent; object-scoped authz is bespoke (P-1) |
| Enterprise SSO/SCIM | **buy (WorkOS)** [W3] | commodity, not differentiating |
| Payments | **buy (Stripe)** | PCI + billing complexity |
| Email/push | **buy** | deliverability is a specialty |
| LLM inference | **buy (multi-vendor)** | frontier capability; keep swappable |
| Readiness Engine | **build** | the entire moat and differentiation (Bible §3.4) |
| Skill/Workflow Graph | **build** | the moat substrate (Bible P7) |
| Observability | **buy backend, own instrumentation (OTel)** | portability without ops burden |

---

## Appendix A — Traceability to the locked knowledge base

| Architecture element | Upstream source |
|---|---|
| Score-write isolation, single writer | Bible §3.4/P8; PRD-2 FR-010/NFR-S-03 |
| Append-only evidence + immutable snapshots | Engine 8.9; PRD-1 §15.3; PRD-2 FR-034 |
| Reliability/attribution-weighted Bayesian update | Engine 8.2; PRD-2 FR-029/030 |
| Integrity layer (g_e, a_e, trust tiers) | Engine Part 9; PRD-2 FR-028/031 |
| Consent-gated Graph projection | PRD-1 §11.4/P-3; PRD-2 FR-083 |
| Modular monolith → services (4 eng reality) | Bible §16/C12; PRD-1 §18.4 |
| Layer law (lower ≠ depend on higher) | Bible §10.3 law 1; PRD-1 §1 |
| One owner per entity | PRD-1 §6/BR-090 |
| AI never blocks the Loop / typed fallbacks | PRD-1 §14.0; PRD-2 NFR-R-02/BR-055 |
| Zone F separate auth boundary | PRD-1 §10.2 |
| Latency budgets, NFR targets | PRD-2 Part D |
| North Star = 90-day transformation-weighted Δ | Engine 8.9; PRD-2 FR-037 |
| Service ↔ module mapping | PRD-2 Part B (M-01…M-18) |
| Event set derived from state machines | PRD-1 §9; PRD-2 Parts A/E |

## Appendix B — Open questions this architecture reserves for (does not resolve)

| Open Q (PRD-1 §20 / Research) | Architectural reservation |
|---|---|
| Q6/Q7 Confidential data & anonymization sufficiency | process-only mode + fail-closed Graph gate + halt-on-insufficiency hook (EC-095) |
| Q9 Model/grounding architecture specifics | Gateway abstracts provider/RAG choice; decision slots in without redesign |
| Q11/Q16 AI cost & free/paid limits | cost/user SLO + plan-based rate limits are parameterized, not hard-coded |
| Q12 Mobile native vs web | responsive web; BFF/API ready for a native client later |
| Q18 India-first pricing/currency | Billing region/currency hook reserved |
| Q19/Q20 Trusted cert & standard/API | Certification[W2] + validity program feed reserved; no launch claim |

---

### End of Engineering Architecture v1.0

**What this document established:** the permanent engineering blueprint — the three-plane system architecture and modular-monolith-to-services decision; 21 bounded-context services with full contracts (purpose, API/DB ownership, events, dependencies, failure handling, scaling); the conceptual data architecture (entity groups, ownership, read/write models, indexing, caching, search, versioning, soft-delete, audit, event store, snapshot strategy); the complete domain-event catalog with reliability/retry contracts; the infrastructure topology (cloud, CDN, storage, queue, search, cache, observability, secrets, flags, CI/CD, DR); the AI platform (Gateway pipeline, routing, RAG, memory, eval, safety, cost, fallbacks); the security architecture (authn/authz, RBAC/ABAC, encryption, consent gate, enterprise isolation, threat model); the scaling path to 10M; and the full technology stack with rationale — all strictly downstream of, and consistent with, the Product Bible, Readiness Engine (Research + Design), and PRD Parts 1 & 2.

**Nothing here overrides an upstream document. No implementation code, API definitions, or database schemas are included — those are separate downstream documents this blueprint governs.**

**Invariants that hold at every scale:** score-write isolation · append-only evidence & snapshots · consent-gated Graph · one owner per entity · reproducible scoring.

*This is the Engineering Bible for AI Foundry v1.0. Extend it; do not rewrite it.*
