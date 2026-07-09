# AI Foundry — Backend Engineering Bible

### Version 1.0 · The permanent backend engineering handbook

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Market Research, Competitive Analysis, Product Strategy, **Product Bible**, **Readiness Engine Research & Design**, **PRD Part 1 & 2**, **Engineering Architecture v1.0**, **Brand Design System v1.0**, **UX Bible v1.0**, **Frontend Architecture Bible v1.0**. On conflict, the upstream document wins and this document is corrected.
>
> **What this is:** the complete backend engineering specification — philosophy, stack, domain-driven design, project structure, the business-logic layer, auth, events, queues, storage, search, security, caching, observability, reliability, scalability, testing, standards, and decision records. Written to serve for a decade: designed for a billion-dollar company, kept practical for the MVP.
>
> **What this is not (by instruction):** no implementation code, no API endpoint definitions, no database schema, no SQL, no Dockerfiles. Each of those is a separate downstream document this Bible governs. Here we specify *shape, boundaries, contracts, patterns, and rationale*.
>
> **Inherited hard invariants (from Engineering Architecture — non-negotiable at every scale):**
> - **Score-write isolation** — the Readiness Engine is the *only* writer of scores (AP-1).
> - **Append-only evidence & immutable snapshots** — capability is event-sourced (AP-2).
> - **Consent gates the Graph** — no product write reaches the Graph directly (AP-3).
> - **One owner per entity** — no shared databases across contexts (AP-7).
> - **Reproducible scoring** — deterministic given inputs + model version (AP-8).
> - **AI never blocks the Loop** — every AI dependency has a typed fallback (AP-4).
>
> **Citations:** `Arch §x` (Engineering Architecture), `Bible §x` (Product Bible), `Engine §x`, `PRD-1/2 §x`, `UX §x`, `FE §x` (Frontend Bible).

---

## 0. Backend Non-Negotiables (the constitution)

These sit above all 18 parts. When parts conflict, these decide.

| # | Rule | Source |
|---|---|---|
| BE-1 | **The score is sacred.** Only the Engine writes it; every write is integrity-screened, attribution-aware, audited, reproducible. | Bible P8; Arch AP-1/AP-8 |
| BE-2 | **Evidence is append-only truth.** Nothing mutates history; scores are always rebuildable by replay. | Arch AP-2; Engine 8.9 |
| BE-3 | **Consent is a gate, fail-closed.** Every Graph projection checks consent; uncertainty = no projection. | Arch AP-3; PRD-1 §11.4 |
| BE-4 | **One owner per entity; talk via contracts.** No cross-context DB reads; events + APIs only. | Arch AP-7 |
| BE-5 | **Idempotent by default.** At-least-once delivery + dedup everywhere; retries never double-effect. | Arch §1.5 |
| BE-6 | **Fail gracefully.** Timeouts, circuit breakers, fallbacks; degrade, never cascade. | Arch AP-4 |
| BE-7 | **Secure & private by construction.** Least privilege, encryption, PII minimization, untrusted-input handling. | Arch §7 |
| BE-8 | **Observable by default.** Every request traced, every critical path metered, every privileged action audited. | Arch §5.7 |
| BE-9 | **Backward compatible.** Contracts version; expand→migrate→contract; no breaking silent change. | Arch §5.12 |
| BE-10 | **Simplicity before cleverness.** Ship the modular monolith with seams; extract on measured need. | Arch AP-6; Bible C12 |

---

# PART 1 — BACKEND PHILOSOPHY

> Nine principles, each with the *why*. They are the reasoning behind every downstream decision.

## 1.1 The principles

| # | Principle | What it means | **Why it exists** |
|---|---|---|---|
| P1 | **Simplicity before cleverness** | fewest moving parts that meet the need; boring tech wins | a 4-engineer MVP (Bible C12) dies on operational complexity; every added system is a failure mode + a hire we don't have |
| P2 | **Modular-first (bounded contexts)** | hard seams now (own schema, own API, events across) even inside one deployable | lets us ship a monolith fast *and* extract services later without a rewrite (Arch §1.2); protects the 10-year horizon |
| P3 | **Domain-driven** | the code models the business (readiness, evidence, the Loop), not the framework | the domain is novel and is the moat; a DDD model keeps the score logic correct, legible, and evolvable |
| P4 | **Event-driven** | capability flows as append-only events; contexts coordinate via the bus | the Engine *is* an evidence pipeline (Engine 2.3); events decouple contexts and give us replay, audit, and async scale |
| P5 | **Security & privacy first** | least privilege, encryption, consent gates, untrusted-input handling by default | we hold confidential professional work (Bible C14) and a score people are judged by; a breach or a leaked artifact is existential |
| P6 | **AI-first, AI-governed** | AI is a core capability *behind a governed gateway*, never called ad hoc | AI is central to the product but volatile + risky; centralizing it (Arch §6) controls cost, safety, and swap-ability |
| P7 | **Fail gracefully** | typed fallbacks, circuit breakers, timeouts, degradation | the Loop must never hang on a slow model or a flaky dependency (AP-4); resilience is a product feature, not an afterthought |
| P8 | **Observable by default** | tracing, metrics, audit, and the Validity Console are built in, not bolted on | you cannot operate or trust a scoring system you can't see (Bible §3.4); observability is how we keep the score honest at scale |
| P9 | **Backward compatibility** | versioned contracts, additive change, safe migrations | a 10-year system with enterprise contracts (W3) cannot break consumers; compatibility discipline is what makes long life possible |

## 1.2 The philosophy in one diagram

```
        SIMPLICITY ──────────────┐
             │ enables            │ keeps operable
             ▼                    ▼
   MODULAR ─▶ DOMAIN-DRIVEN ─▶ EVENT-DRIVEN ─▶ (append-only truth)
             │                    │
             │ protected by       │ observed by
             ▼                    ▼
   SECURITY/PRIVACY ─▶ FAIL-GRACEFULLY ─▶ OBSERVABLE ─▶ BACKWARD-COMPATIBLE
             │                                              │
             └──────────── AI-GOVERNED (the gateway) ───────┘
   Result: a system that is correct now, trustworthy under load, and evolvable for a decade.
```

## 1.3 Tensions & how we resolve them
| Tension | Resolution |
|---|---|
| Simplicity vs future scale | modular monolith **with seams**: simple to run now, extractable later (P1+P2) |
| Velocity vs correctness (the score) | move fast everywhere **except** the Engine, which is deliberate, tested, audited (BE-1) |
| Decoupling (events) vs consistency | transactional outbox + idempotency: eventual consistency where safe, strong where required (money, auth) |
| AI capability vs cost/safety | one governed gateway with routing, budgets, fallbacks (P6) |
| Privacy vs the moat (Graph) | consent-gated, anonymized projection; the Graph never sees identifiable data without consent (P5+BE-3) |

---

# PART 2 — BACKEND TECHNOLOGY STACK

> Every choice justified with **why · alternatives · trade-offs · scaling limits · migration path.** Consistent with Arch §9 (polyglot TS+Python, Postgres-first, outbox→queue→broker). No new stack invented here — this is the backend-specific elaboration.

## 2.1 Stack at a glance

| Concern | Choice | Plane |
|---|---|---|
| Language (product) | **TypeScript (strict)** | product |
| Language (measurement/AI) | **Python** | measurement / AI |
| Runtime | **Node.js (LTS)** / **CPython** | product / measurement |
| API framework (product) | **NestJS** (modular, DI) | product |
| API framework (measurement/AI) | **FastAPI** | measurement / AI |
| Internal transport | **gRPC** (service↔service) + REST/JSON at BFF edge | all |
| ORM / data access | **Prisma** (product) · **SQLAlchemy** (Python) | per plane |
| Primary DB | **PostgreSQL** | all |
| Cache | **Redis** | all |
| Queue / stream | **Transactional Outbox → managed queue (SQS/Redis Streams) → Kafka** at scale | all |
| Object storage | **S3** | all |
| Search | **Postgres FTS → OpenSearch** [W2] | product |
| Vector DB | **pgvector → dedicated vector store** [W2] | AI / Graph |
| Auth | **self-managed core** + **WorkOS** (SSO/SCIM) [W3] | identity |
| Email / push | transactional provider (Postmark/SES + push) | notification |
| Logging | structured JSON → aggregation | all |
| Monitoring/metrics | **OpenTelemetry → Datadog/Grafana** | all |
| Tracing | **OpenTelemetry** distributed traces | all |
| CI/CD | **GitHub Actions** | all |
| Infra / cloud | **AWS**, containers **ECS/Fargate → EKS** | all |
| IaC | **Terraform** | all |
| Secrets | cloud secrets manager (KMS-backed) | all |
| Config | env + typed config module + feature flags (OpenFeature) | all |
| Testing | **Vitest/Jest** (TS) · **pytest** (Py) · Playwright (e2e) · k6 (load) | all |
| Docs | OpenAPI (generated) · AsyncAPI (events) · ADRs · this Bible | all |

## 2.2 Deep rationale (per technology)

### Language & runtime
| | Detail |
|---|---|
| **Choice** | TypeScript/Node (product plane) + Python (measurement & AI) |
| **Why** | TS shares types with the frontend and moves fast for CRUD/orchestration; Python owns the Bayesian/IRT/ML scoring stack that is Python-native (Engine 8/9). Correctness of the score > language uniformity. |
| **Alternatives** | Go (great perf, weaker ML ecosystem, slower product velocity); all-Python (poor FE type-sharing, slower product DX); all-TS (immature psychometrics/ML libs) |
| **Trade-offs** | two languages = two toolchains; mitigated because the split is at a clean plane boundary (events + gRPC), so it costs nothing at the seam |
| **Scaling limits** | Node single-thread CPU limits → offload heavy compute to Python/workers; Python GIL → scale by process/worker pools |
| **Migration path** | hot Node paths → Go if profiling demands; Python scoring → compiled/vectorized libs or Rust extensions if needed |

### API frameworks
| | Detail |
|---|---|
| **Choice** | NestJS (product) + FastAPI (measurement/AI) |
| **Why** | NestJS gives DI, modules, guards, interceptors, pipes — a DDD/modular-monolith fit with clear seams (P2/P3). FastAPI is fast, typed (Pydantic), async, ideal for ML/AI endpoints. |
| **Alternatives** | Express/Fastify (less structure for DDD at scale); Django/Flask (heavier / less async than FastAPI) |
| **Trade-offs** | NestJS has a learning curve + some abstraction overhead — worth it for structure over a decade |
| **Scaling limits** | framework is not the bottleneck; DB/queue/AI are (Part 15) |
| **Migration path** | modules extract to standalone Nest/FastAPI services with minimal change (Arch §1.2) |

### Internal transport
| | Detail |
|---|---|
| **Choice** | gRPC internal + REST/JSON at the BFF edge |
| **Why** | gRPC = typed, fast, contract-first service comms; REST/JSON at the edge for the frontend/BFF (FE §2). |
| **Alternatives** | REST everywhere (looser contracts, more overhead); GraphQL federation (powerful but heavy governance for a small team) |
| **Trade-offs** | gRPC tooling/learning cost; acceptable for internal-only use |
| **Migration path** | schema-registry-driven; can add GraphQL BFF later if client needs converge |

### ORM / data access
| | Detail |
|---|---|
| **Choice** | Prisma (product) + SQLAlchemy (Python) |
| **Why** | Prisma = excellent DX, type-safe, migration tooling; SQLAlchemy = mature, powerful for the measurement plane. |
| **Alternatives** | Drizzle (lighter, SQL-first — strong alternative; revisit if Prisma perf/あcontrol limits appear); TypeORM (heavier, decorator-fatigue); raw SQL (max control, more toil) |
| **Trade-offs** | Prisma abstracts SQL (occasional escape-hatch to raw for hot queries); acceptable |
| **Scaling limits** | ORM N+1 & connection limits → repository discipline, pooling (PgBouncer), read replicas (Part 15) |
| **Migration path** | repositories hide the ORM (P: dependency inversion) → swap Prisma→Drizzle/raw behind the interface without domain change |

### PostgreSQL (the "one database, many capabilities" bet)
| | Detail |
|---|---|
| **Choice** | Postgres as the primary store (relational + JSONB + FTS + pgvector + append tables) |
| **Why** | one battle-tested engine covers MVP needs → fewer systems → fewer failures for a tiny team (P1). Credible path to 10M via replicas/partitioning/sharding. |
| **Alternatives** | polyglot-from-day-1 (premature complexity); MySQL (weaker JSON/extensions); NoSQL primary (loses transactions/relational integrity the domain needs) |
| **Trade-offs** | some specialized workloads (search, vector, graph, OLAP) eventually outgrow PG → planned extraction (Part 15) |
| **Scaling limits** | single-primary write ceiling; huge append tables → partition; specialized stores extracted W2+ |
| **Migration path** | replicas → partitioning → logical sharding by tenant/profile; extract search/vector/graph/warehouse when a real bottleneck appears (never speculatively) |

### Cache — Redis
Why: ubiquitous, reliable; sessions, rate-limits, hot reads, streaks, AI-result cache, flag cache. Alternatives: Memcached (fewer features). Scaling: Redis Cluster; careful key design. Migration: managed Redis → clustered/multi-region.

### Queue/stream — Outbox → managed queue → Kafka
Why: avoid broker ops at MVP; outbox guarantees no dual-write; upgrade to Kafka/Kinesis when the evidence stream needs ordering/throughput. Alternatives: Kafka-from-day-1 (ops tax too high early); RabbitMQ (fine, but SQS/Redis simpler managed). Migration: consumer-group abstraction lets us swap transport (Part 8/15).

### Object storage — S3
Why: 11-nines durability, versioning, signed URLs for confidential artifacts, lifecycle rules, cheap. Alternatives: self-managed (no). Migration: cross-region replication; CDN in front (Part 9).

### Search — Postgres FTS → OpenSearch [W2]
Why: no cluster to run at MVP; introduce OpenSearch when global search ships. Alternatives: Algolia (great DX, cost at scale, less control); Elastic. Migration: indexes built from events, so swapping engines is a projection change (Part 10).

### Vector DB — pgvector → dedicated [W2]
Why: start in Postgres (one system) for RAG + Graph similarity; extract when ANN volume outgrows it. Alternatives: Pinecone/Weaviate/Milvus (extra system early). Migration: embedding store behind an interface (Part 10).

### Auth — self-managed core + WorkOS (SSO/SCIM) [W3]
Why: identity is score/consent-adjacent and object-scoped authz is bespoke (build); enterprise SSO/SCIM is commodity (buy later). Alternatives: Auth0/Clerk full (less control over the trust-critical core). Migration: SSO added as an IdP behind the same session model (Part 6).

### Email/push, Logging, Monitoring, Tracing, CI/CD, Infra, IaC, Secrets, Config, Testing, Docs
Per Arch §5/§9: transactional provider; structured logs; OpenTelemetry → Datadog/Grafana; GitHub Actions; AWS ECS/Fargate→EKS; Terraform; KMS-backed secrets; typed config + OpenFeature flags; Vitest/pytest/Playwright/k6; OpenAPI+AsyncAPI+ADRs. Each chosen for managed-simplicity-now, vendor-portability, and a clear scale path (details in Parts 11–16).

## 2.3 Global "why not" summary
| Tempting | Why we didn't (at MVP) |
|---|---|
| Kubernetes | ECS/Fargate is enough; k8s ops tax not worth 4 engineers (extract W2/W3) |
| Kafka day-1 | outbox+queue simpler; upgrade is planned, not a rewrite |
| Microservices day-1 | modular monolith with seams is faster + safer (Arch §1.2) |
| Dedicated search/vector/graph DBs | Postgres covers MVP; avoid premature systems |
| Multi-region | single-region multi-AZ meets MVP reliability |

---

# PART 3 — DOMAIN-DRIVEN DESIGN

> The system is modeled as **bounded contexts** (domains). Each maps to a service (Arch §1.4, S-01…S-21) and owns its entities exclusively (BE-4). Domains are grouped by plane. Each domain: **Purpose · Responsibilities · Owned entities · Business rules · Dependencies · Public interface · Future evolution.** Public interface = the domain's contract surface (commands/queries/events), *not* endpoint definitions.

## 3.1 Domain map (context boundaries)

```
IDENTITY PLANE        WORK PLANE                MEASUREMENT PLANE       AI PLANE
┌──────────┐          ┌──────────────┐          ┌──────────────┐        ┌──────────┐
│ Identity │          │ WorkflowCat. │          │ Readiness    │        │ AIGateway│
│ Users/   │          │ Challenge/   │          │ Integrity    │        │ (Mentor, │
│ Profiles │          │ WorkSession  │          │ Graph        │        │ Reviewer,│
│ Consent  │          │ Learning     │          │ Analytics    │        │ Gen, KB) │
└──────────┘          │ Artifact     │          └──────────────┘        └──────────┘
                      │ Roadmap      │
SOCIAL/PROOF          └──────────────┘          CROSS-CUTTING           ENTERPRISE
┌──────────┐                                    ┌──────────┐            ┌──────────┐
│ Community │          MONETIZATION              │ Notif.   │            │ Org/Team │
│ Portfolio │          ┌──────────┐              │ Admin/Ops│            │ Gov [W3] │
│ Cert [W2] │          │ Billing  │              └──────────┘            └──────────┘
│ Creator[W2│          └──────────┘
└──────────┘
Context-mapping: Customer/Supplier (Work→Readiness), Conformist (all→Identity for authz),
Anti-corruption layer (AI Gateway wraps external LLMs), Published Language (event schemas).
```

## 3.2 IDENTITY domain (S-01/S-02)

| Facet | Spec |
|---|---|
| **Purpose** | Establish who the user is and enforce the trust boundary. |
| **Responsibilities** | credentials, sessions, tokens, MFA, OAuth, magic link, object-scoped authorization decisions (PDP), Zone F separation. |
| **Owned entities** | User (credentials), AuthMethod, Session, MfaSecret, VerificationToken. |
| **Business rules** | rate-limit/lockout; no enumeration; reset invalidates sessions; email-verify gates Graph + publish; Zone F separate IdP + MFA. |
| **Dependencies** | Users/Profiles (bootstrap), Notification (verify/reset), Billing (entitlement claims). |
| **Public interface** | commands: Register, VerifyEmail, Login, Refresh, EnableMfa, ResetPassword; queries: IntrospectToken, Authorize(actor,verb,object); events: `UserRegistered`, `EmailVerified`, `PasswordReset`, `UserSuspended`. |
| **Future evolution** | passkeys; enterprise SSO/SCIM [W3]; device trust; anomaly detection. |

## 3.3 USERS / PROFILES / CONSENT domain (S-02)

| Facet | Spec |
|---|---|
| **Purpose** | Own the professional identity and the **consent boundary** that gates the Graph. |
| **Responsibilities** | profile CRUD, settings, handle uniqueness, consent capture/versioning, export/delete orchestration. |
| **Owned entities** | Profile, Handle, Settings, NotificationPreference, ConsentRecord (append-only). |
| **Business rules** | consent(a) required to proceed; (b) optional; profession change = confirmed re-baseline; consent versioned, re-consent on material change; **fail-closed Graph gate**. |
| **Dependencies** | Identity, Readiness (re-baseline trigger), Graph (consent state), Notification. |
| **Public interface** | commands: UpdateProfile, ChangeProfession, GrantConsent, RevokeConsent, RequestExport, RequestDeletion; events: `ProfileCreated`, `ProfessionChanged`, `ConsentGranted`, `ConsentRevoked`, `AccountDeleted`. |
| **Future evolution** | per-tool consent [W2]; enterprise-managed settings [W3]. |

## 3.4 ASSESSMENT domain (S-03)

| Facet | Spec |
|---|---|
| **Purpose** | Deliver adaptive assessment — the Tier-1 evidence backbone. |
| **Responsibilities** | serve CAT items on least-certain dimensions, exposure control + leak sweeps, capture responses+time, hand evidence to Integrity→Engine. |
| **Owned entities** | Assessment, AssessmentResponse. (Item bank owned by Admin/Ops; Assessment reads a published version.) |
| **Business rules** | baseline mandatory to activate; pausable/resumable; exposure control; answers never exposed; integrity flags → human review. |
| **Dependencies** | Readiness (least-certain dimension + evidence sink), Integrity, Admin/Ops (item bank). |
| **Public interface** | commands: StartAssessment, AnswerItem, CompleteAssessment; events: `AssessmentStarted/Completed/Abandoned/Expired`. |
| **Future evolution** | full CAT; artifact-first assessment; integration-signal baseline [W2]. |

## 3.5 READINESS domain (S-04) ★ crown jewel

| Facet | Spec |
|---|---|
| **Purpose** | The single source of truth for capability. |
| **Responsibilities** | evidence ingestion → integrity gate → reliability/attribution-weighted Bayesian update → composite + confidence-gated level → **immutable snapshot** + Score DNA + audit → North Star → consented Graph projection. |
| **Owned entities** | ReadinessScore (current), Subscore, ReadinessSnapshot (append-only), EvidenceEvent (append-only), Dimension/Level/ModelVersion (reference). |
| **Business rules** | **only writer of scores** (BE-1); no manual inflation (SCORE-OPS correction only, audited); Tier-3 alone can't cross a level; provisional vs established by CI; snapshots immutable; missing data widens CI (never imputed). |
| **Dependencies** | Integrity (gate), Graph (projection), Analytics (validity), AI Gateway (holistic scoring), Admin/Ops (SCORE-OPS). |
| **Public interface** | commands (internal only): IngestEvidence, RecomputeScore, CorrectScore(SCORE-OPS); queries: GetScore, GetScoreDNA, GetHistory; events: `ScoreUpdated`, `SnapshotCreated`, `LevelChanged`, `ScoreCorrected`. **No external write API.** |
| **Future evolution** | heavier posterior models; criterion-validity linking; team rollups [W3]. |

## 3.6 INTEGRITY domain (S-05)

| Facet | Spec |
|---|---|
| **Purpose** | Screen every evidence event for gaming/ghostwriting before it can move a score. |
| **Responsibilities** | suspicion scoring, provenance/attribution (a_e), leak/aberrance detection, route flags to human review, emit gate g_e. |
| **Owned entities** | SuspicionSignal, IntegrityVerdict, ReviewItem. |
| **Business rules** | flags → human review, never auto-penalty; uncertainty → quarantine (no silent score); low attribution → minimal move. |
| **Dependencies** | AI Gateway (models), Admin/Ops (queue), Readiness (verdict sink). |
| **Public interface** | commands: ScreenEvidence; events: `IntegrityVerdict`, `IntegrityFlagged`, `IntegrityCleared`. |
| **Future evolution** | richer provenance models; automated triage. |

## 3.7 WORKFLOW-CATALOG & WORK domains (S-06/S-07)

| Facet | Catalog (S-06) | Work Session (S-07) |
|---|---|---|
| **Purpose** | own workflow/challenge definitions + taxonomy + BYOW | the runtime where real work happens |
| **Responsibilities** | publish curated challenges, facets, BYOW quality-gate, versioned defs | attempt/project lifecycle, artifact versioning, provenance capture, orchestrate Mentor/Reviewer, produce transformations, enforce plan gates |
| **Owned entities** | Workflow, WorkflowChallenge, Taxonomy | ChallengeAttempt, Project, Artifact (meta), WorkflowTransformation, Evidence (proposal) |
| **Business rules** | BYOW clears quality bar before score/Graph; defs versioned | depth-weighted North Star; provenance captured; plan gates loop-safe; confidential = process-only |
| **Dependencies** | Admin/Ops, AI Gateway (generator), Graph | Catalog, AI Gateway, Integrity, Readiness, Portfolio, S3 |
| **Public interface** | events: `WorkflowPublished`, `ByowQualityGated` | commands: StartAttempt, SubmitArtifact, CompleteChallenge, StartProject; events: `ChallengeAttemptCompleted`, `ArtifactFinalized`, `WorkflowTransformationRecorded`, `ProjectCompleted` |
| **Future evolution** | in-tool integrations [W2]; live simulation [W3] | collaborative/assigned projects |

## 3.8 LEARNING (Habit) domain (S-08)
Purpose: drive the daily sub-15-min habit. Entities: Mission, Streak. Rules: first loop never limited; timezone-anchored streak day; one nudge. Interface: commands AssignMission/CompleteMission; events `MissionAssigned/Completed`, `StreakContinued/Lapsed`, `DailyActive`. Deps: Roadmap, Challenge, AI Gateway, Notification. Evolution: smart timing; adaptive difficulty.

## 3.9 ROADMAP domain (S-09)
Purpose: score+uncertainty+goals → ordered transparent plan. Entities: Roadmap, RoadmapItem, Recommendation. Rules: uncertainty-driven + goal-weighted; regen cadence-gated for Pro; transparency required. Interface: commands GenerateRoadmap/CompleteItem/SkipItem; events `RoadmapGenerated`, `RoadmapItemCompleted`. Deps: Readiness, Graph (recommend), Catalog, AI Gateway. Evolution: parallel tracks; mentor-authored [W2]; assigned [W3].

## 3.10 AI-GATEWAY domain (S-11) — anti-corruption layer for all AI
Purpose: single governed doorway to models (Mentor/Reviewer/Generators/Optimizer/KB/holistic scoring/embeddings). Entities: Prompt (registry), AIRun, Embedding, EvalResult. Rules: never writes a score; consent-checked grounding; safety pre/post; AI-content labeling; typed fallbacks. Interface: commands per task (Review, Generate, Optimize, Answer, Embed, ScoreHolistic); events `ReviewCompleted`, `AIEvidenceProposed`, `AISafetyBlocked`, `AIFallbackTriggered`. Deps: external LLMs (wrapped), Graph/KB, Integrity, Consent. Evolution: fine-tuned routing/integrity models; regional inference.

## 3.11 MENTOR domain (S-10)
Purpose: grounded coach, the daily driver. Entities: MentorThread, MentorMessage. Rules: coach-not-ghostwrite; in-domain; grounded; caps by plan. Interface: commands OpenThread/SendMessage; events `MentorMessageSent`, `MentorSignalEmitted`. Deps: AI Gateway, Work, Readiness (attribution), Graph/KB, Integrity. Evolution: proactive nudges; deeper tool grounding [W2].

## 3.12 COMMUNITY domain (S-12)
Purpose: artifact-anchored pods. Entities: Pod, PodMembership, PodPost, PodFeedback. Rules: posts artifact-anchored; share requires permission; confidential re-consent; light moderation. Interface: commands JoinPod/ShareArtifact/PostFeedback; events `ArtifactShared`, `PodPostCreated`, `PostFlagged`. Deps: Artifact, Consent, Admin/Ops, Graph, Notification. Evolution: reputation [W2]; AI moderation at scale.

## 3.13 PORTFOLIO domain (S-13)
Purpose: proof surface + professional identity. Entities: Portfolio. Rules: private by default; unique handle; verify-before-publish; provisional labeled; deactivate on delete/suspend. Interface: commands CuratePortfolio/Publish; events `PortfolioPublished/Updated/Unpublished`. Deps: Artifact, Readiness, Identity, Consent. Evolution: custom domains; verified badges; AI portfolio reviewer [W2].

## 3.14 CERTIFICATION domain [W2] (S-19)
Purpose: evidence-backed, validity-gated credentials. Entities: Certification. Rules: no cert without evidence + criterion validity; never at launch; revocable on fairness finding. Interface: commands IssueCert/RevokeCert; events `CertificationIssued/Revoked`. Deps: Readiness, Validity program, Portfolio. Evolution: external accreditation; employer verification API.

## 3.15 CREATOR domain [W2] (S-20)
Purpose: supply side — authoring, mentoring, reputation, payouts. Entities: CreatorProfile, Payout. Rules: authored content passes quality gate; mentors can't alter scores. Interface: commands AuthorWorkflow/SubmitMentorReview; events `WorkflowAuthored`, `ReputationUpdated`. Deps: Catalog, Curation, Readiness (attribution), Billing (Connect). Evolution: marketplace [W3].

## 3.16 ANALYTICS domain (S-17)
Purpose: sense-making from canonical stores only; funnel/activation/retention + **Score Validity Console**. Entities: Warehouse read models, MetricDefinition. Rules: dashboards render only from Graph/canonical stores; no off-system metrics; honest gaps (never fabricated). Interface: queries GetMetrics; events `ValidityAlert`, `DriftDetected`. Deps: all (events), Readiness (snapshots), Graph. Evolution: predictive pacing; enterprise ROI [W3].

## 3.17 GRAPH domain (S-16)
Purpose: the moat substrate + recommendations. Entities: GraphNode, GraphEdge, Recommendation. Rules: **consent-gated, fail-closed** ingestion; anonymized; halt on anonymization insufficiency. Interface: queries Recommend/Neighbors; events `GraphProjected`, `WorkflowAdopted`, `RecommendationGenerated`. Deps: Consent (gate), Readiness, AI Gateway (embeddings), Analytics. Evolution: dedicated graph+vector at scale.

## 3.18 NOTIFICATION domain (S-14)
Purpose: drive the habit; never engagement-farm. Entities: Notification, NotificationPreference, DeliveryLog. Rules: every notification actionable/deep-linked; hard daily cap; transactional non-optout; single reactivation nudge. Interface: commands SendNotification; events `NotificationSent/Read`. Deps: providers, all producers, Analytics (guardrail). Evolution: smart send-time; digests.

## 3.19 BILLING domain (S-15)
Purpose: plans/entitlements without locking the first loop. Entities: Subscription, Entitlement, InvoiceMirror. Rules: first loop free; plan gates; grandfather in-flight; **card data never stored** (Stripe). Interface: commands ChangePlan/Cancel; queries GetEntitlements; events `SubscriptionChanged`, `EntitlementUpdated`, `PaymentSucceeded/Failed`. Deps: Stripe, Identity (claims), gated domains, Notification. Evolution: regional pricing; enterprise seats [W3].

## 3.20 ADMIN / OPS domain (S-18) — Zone F
Purpose: run the internal boundary. Entities: ItemBank (source of truth), CurationDraft, ModerationQueue, AuditLog (immutable). Rules: split roles; MFA + audit on privileged actions; SCORE-OPS corrections audited; impersonation time-boxed/logged, no score/billing write. Interface: commands PublishItemBank/ApproveCuration/CorrectScore/Impersonate; events `ItemBankPublished`, `ModerationActionTaken`, `ScoreCorrectionRequested`. Deps: all (oversight), separate IdP+MFA. Evolution: automated integrity triage; richer moderation.

## 3.21 ENTERPRISE domain [W3] (S-21)
Purpose: org readiness, benchmarking, governance — after individual proof. Entities: Organization, Membership, Team. Rules: org consent supersedes within scope only; personal data portable on deprovision; k-anonymous rollups; never cross org boundaries. Interface: commands ProvisionMember/ComputeRollup; events `OrgCreated`, `MemberProvisioned/Deprovisioned`. Deps: Identity (SSO/SCIM), Consent, Readiness, Graph. Evolution: local validation; multi-org benchmarks [W4].

## 3.22 Domain dependency rules
```
- Every domain owns its data; cross-domain data via events (async) or gRPC queries (sync read).
- Lower planes never depend on higher (layer law): Work may read Identity; Identity never reads Work.
- The AI Gateway is an anti-corruption layer: domains depend on IT, never on external LLMs directly.
- Only Readiness writes scores; only Graph writes graph; only Admin/Ops holds privileged commands.
- Published Language = versioned event/gRPC schemas in a shared registry (BE-9).
```

---

# PART 4 — BACKEND PROJECT STRUCTURE

> Modular monolith (product plane, NestJS) + separately-deployed Readiness Engine & AI Gateway (Python/FastAPI) + Zone F console — each with the same layered anatomy. Structure encodes the bounded-context seams (P2) so extraction is mechanical.

## 4.1 Monorepo top level

```
ai-foundry-backend/
├─ apps/
│  ├─ product-api/          # NestJS modular monolith (Identity, Users, Assessment, Work,
│  │                        #   Roadmap, Mentor, Community, Portfolio, Billing, Notification, Admin)
│  ├─ readiness-engine/     # Python/FastAPI — scoring + evidence pipeline (isolated)
│  ├─ ai-gateway/           # Python/FastAPI — model routing, RAG, safety, eval
│  ├─ graph-service/        # Python — graph substrate + recommendations (extract W2)
│  ├─ analytics-service/    # Python — warehouse ETL + validity console feeds
│  └─ console-api/          # NestJS — Zone F internal (separate deploy + auth)
├─ libs/                    # shared libraries (see 4.4)
│  ├─ contracts/            # event + gRPC schemas (Published Language) — source of truth
│  ├─ shared-kernel/        # cross-domain value objects (Money, Score, Level, Dimension, Ids)
│  ├─ platform/             # logging, tracing, config, outbox, idempotency, errors
│  ├─ auth-lib/             # token verify, PDP client, guards
│  └─ testing/              # test utilities, fixtures, factories
├─ infra/                   # Terraform (separate document governs details)
├─ tools/                   # codegen (contracts→types), scripts
└─ turbo.json / workspace config
```
> Rule: `apps/*` never import each other's internals; they communicate via `libs/contracts` (events/gRPC) only (BE-4).

## 4.2 Module (bounded context) anatomy — the repeatable unit (NestJS)

```
apps/product-api/src/modules/<context>/          e.g. modules/work/
├─ interface/                 # inbound adapters (NON-HTTP-detail here; controllers thin)
│  ├─ controllers/            # HTTP/gRPC controllers → call application use-cases
│  ├─ consumers/              # event consumers (subscribe to the bus)
│  └─ dto/                    # request/response DTOs (validated)
├─ application/               # USE CASES (application services) — orchestrate domain
│  ├─ use-cases/              # one class per use case (StartAttempt, SubmitArtifact…)
│  ├─ ports/                  # interfaces the app needs (repositories, gateways) = inversion
│  └─ policies/               # authorization/business policies
├─ domain/                    # the model (framework-free, pure)
│  ├─ entities/               # aggregate roots + entities
│  ├─ value-objects/          # immutable VOs
│  ├─ services/               # domain services (multi-entity logic)
│  ├─ events/                 # domain events
│  ├─ specifications/         # business rule specifications
│  └─ errors/                 # domain errors
├─ infrastructure/            # outbound adapters (implement application ports)
│  ├─ repositories/           # ORM-backed repositories (implement domain repo ports)
│  ├─ gateways/               # clients to other contexts (gRPC), S3, providers
│  └─ mappers/                # entity ↔ persistence ↔ DTO mapping
└─ module.ts                  # DI wiring; the ONLY public surface (exports use-cases)
```

## 4.3 The layering (Clean/Hexagonal, dependency points inward)

```
        interface (controllers, consumers, DTOs)
                 │ calls
        application (use-cases, ports, policies)
                 │ uses (via ports = interfaces)
        domain (entities, VOs, domain services, specs)   ◀── depends on NOTHING
                 ▲ implemented by
        infrastructure (repositories, gateways, mappers)
Dependency rule: domain ← application ← interface ; infrastructure implements application ports.
Nothing in domain imports a framework, ORM, or another context. (Dependency inversion.)
```

## 4.4 Shared libraries (`libs/`)
| Lib | Contents | Rule |
|---|---|---|
| `contracts` | event schemas (AsyncAPI), gRPC protos, versioned | the Published Language; changes are additive/versioned (BE-9) |
| `shared-kernel` | universal VOs: Money, ReadinessScore, Level, Dimension, EntityId, DateRange | tiny, stable, dependency-free; shared by consensus only |
| `platform` | logger, tracer, config loader, **outbox**, **idempotency**, error base, result type | every service uses these; consistency of cross-cutting concerns |
| `auth-lib` | token introspection client, PDP client, Nest guards | one auth integration, not N |
| `testing` | fixtures, factories, fakes for ports | fast, consistent tests |

## 4.5 Cross-cutting placement
| Concern | Where |
|---|---|
| Controllers | `interface/controllers` — **thin**: validate DTO → call use-case → map result |
| Services | split: **application services** (use-cases, orchestration) vs **domain services** (pure rules) |
| Repositories | port in `domain`/`application`, implementation in `infrastructure` |
| Entities / VOs | `domain/entities`, `domain/value-objects` |
| DTOs | `interface/dto` (never leak into domain) |
| Validators | DTO-level (class-validator/Zod) + domain invariants (in entities) |
| Middleware | Nest middleware in `platform` / app bootstrap (logging, correlation-id) |
| Guards | `auth-lib` + module policies (authz) |
| Events | domain events in `domain/events`; publication via outbox in `infrastructure` |
| Workers / Jobs | separate worker processes consuming queues (Part 8); live under `apps/*` or a `workers/` app |
| Configuration | `platform/config` (typed) + OpenFeature flags |

## 4.6 Why this structure scales
```
✓ Extraction is mechanical: a module already has its own domain/app/infra + contracts → lift to a service (Arch §1.2)
✓ Framework-independence: domain is pure → survives framework/ORM changes (BE-10, dependency inversion)
✓ Testability: use-cases test against port fakes; domain tests need no infra
✓ Boundaries enforced: modules export only via module.ts; contracts are the only cross-app dependency
✓ Consistency: shared platform lib makes logging/tracing/outbox/idempotency uniform everywhere
✓ Onboarding: every context looks identical → engineers move between domains fast
```

---

# PART 5 — BUSINESS LOGIC LAYER

> The tactical DDD patterns and how business logic is expressed. Goal: the domain model is where truth lives; everything else is plumbing.

## 5.1 Building blocks (definitions + where they live)

| Pattern | Role | Lives in | Example (AI Foundry) |
|---|---|---|---|
| **Use Case** (application service) | orchestrates a single business operation; transaction boundary | `application/use-cases` | `SubmitArtifactForReview`, `CompleteChallenge`, `GenerateRoadmap` |
| **Domain Service** | logic spanning multiple entities, no natural home on one | `domain/services` | `AttributionEvaluator`, `LevelPromotionPolicy` |
| **Aggregate (root)** | consistency boundary; the only entry to its entities; enforces invariants | `domain/entities` | `ChallengeAttempt` (root over Artifact versions + Evidence), `Assessment`, `Roadmap`, `Portfolio` |
| **Entity** | identity + lifecycle | `domain/entities` | `Artifact`, `RoadmapItem` |
| **Value Object** | immutable, equality by value, self-validating | `domain/value-objects` | `ReadinessScore(mean, ci)`, `Level`, `Dimension`, `Handle`, `ConsentScope` |
| **Factory** | complex creation with invariants | `domain` | `SnapshotFactory`, `RoadmapFactory` |
| **Specification** | encapsulated business rule, composable/testable | `domain/specifications` | `IsEligibleForCertification`, `IsByowQualityPass`, `CanPublishPortfolio` |
| **Policy** | authorization/decision rule | `application/policies` | `PlanGatePolicy`, `ConsentPolicy`, `ScoreWritePolicy` (deny-all for non-Engine) |
| **Repository** | collection-like persistence abstraction (port) | port: `domain`; impl: `infrastructure` | `AttemptRepository`, `SnapshotRepository (append-only)` |
| **Domain Event** | something happened that others care about | `domain/events` → outbox | `ChallengeAttemptCompleted`, `ScoreUpdated` |

## 5.2 Aggregate design rules
```
1. One aggregate = one consistency + transaction boundary. Modify one aggregate per transaction.
2. Reference other aggregates by ID, never by object (keeps boundaries clean, BE-4).
3. Invariants are enforced inside the aggregate root; you cannot reach its internals directly.
4. Cross-aggregate consistency is EVENTUAL, via domain events (not distributed transactions).
5. Keep aggregates small (the attempt + its artifact versions, not the whole user's history).
```
| Key aggregates | Root | Invariants it protects |
|---|---|---|
| ChallengeAttempt | attempt | artifact versioning, provenance capture, one-in-progress rule, plan-gate |
| Assessment | assessment | item-response integrity, resumability, completion rules |
| ReadinessSnapshot series | snapshot (append-only) | immutability, model-version stamping, lineage |
| Roadmap | roadmap | ordering, item-status transitions |
| Portfolio | portfolio | visibility rules, verify-before-publish, confidential exclusion |
| Subscription | subscription | plan FSM, entitlement consistency |

## 5.3 Use-case anatomy (the standard shape — conceptual, not code)
```
UseCase.execute(input):
  1. authorize (Policy)                         ← can this actor do this to this object?
  2. load aggregate(s) via Repository (port)
  3. validate input + preconditions (Specification, VO construction)
  4. invoke domain behavior (aggregate/domain service) → produces domain events
  5. persist within ONE transaction (aggregate + OUTBOX row, atomically)
  6. return Result (success | typed domain error)
  (events are published by the outbox relay AFTER commit — never dual-write)
```

## 5.4 Transactions & consistency
| Concern | Rule |
|---|---|
| Boundary | one transaction = one aggregate change + its outbox event(s) |
| Cross-context | **no distributed transactions**; use events + idempotent consumers (eventual consistency) |
| Strong consistency required | auth, billing entitlement, consent state → synchronous + transactional |
| Sagas / process managers | multi-step flows (e.g., onboarding activation, account deletion) coordinated by a **process manager** reacting to events, with **compensation** on failure (Part 14) |
| Outbox | domain event persisted in same tx as state; relay publishes at-least-once (BE-5) |

## 5.5 Validation (three layers)
```
1. Edge/DTO validation (interface)   → shape, types, required (class-validator/Zod) — reject early
2. Application validation (use-case) → cross-field, existence, authorization (policies/specs)
3. Domain invariants (entities/VOs)  → always-true business rules, enforced on construction/mutation
Rule: the domain NEVER trusts the edge; invariants are re-checked in the model (defense in depth).
```

## 5.6 Error handling (domain-level)
| Layer | Error style |
|---|---|
| Domain | typed domain errors (e.g., `ConsentRequired`, `PlanLimitReached`, `IntegrityQuarantined`) — not exceptions for control flow where a Result fits |
| Application | maps domain errors → application result codes |
| Interface | maps result codes → transport errors (HTTP/gRPC status), user-safe messages; full detail to logs/tracing |
| Never | leak stack traces or internal detail to clients (BE-7); never swallow errors silently |

## 5.7 Business events (domain → integration)
```
domain event (in-aggregate, e.g., AttemptCompleted)
  → committed to outbox in the same transaction
  → relay maps to INTEGRATION event (versioned Published Language, libs/contracts)
  → bus → consumers (other contexts)
Distinction: domain events are internal/rich; integration events are stable/versioned contracts.
```

## 5.8 Dependency inversion (the linchpin)
```
application defines PORTS (interfaces): needs a "SnapshotRepository", an "AiReviewGateway"
infrastructure provides ADAPTERS: Prisma repo, gRPC AI-Gateway client
DI container wires adapter → port at composition root (module.ts)
Result: domain + application never know about Prisma, gRPC, S3, or LLM providers.
        Swap infrastructure freely; test against fakes; the score logic stays pure. (BE-1)
```

## 5.9 Business-logic laws
1. Truth lives in the domain model; controllers and repositories are plumbing.
2. One aggregate per transaction; cross-aggregate = events.
3. Rules are Specifications/Policies (named, tested), not scattered `if`s.
4. The domain re-validates everything (never trusts the edge).
5. Ports + adapters: the domain depends on interfaces, never concretions.
6. Every state change that others care about emits a versioned event via the outbox.

---

# PART 6 — AUTHENTICATION & AUTHORIZATION

> Backend view of Identity (Arch §7; FE §8 is the client view). The client holds no authority (BE-1/FE-3); services enforce.

## 6.1 Token strategy (JWT + refresh)
| Aspect | Design |
|---|---|
| Access token | short-lived JWT (minutes), signed (asymmetric, JWKS-verifiable by services offline) |
| Refresh token | longer-lived, **opaque, rotated on use**, stored server-side (revocable), bound to session/device |
| Claims | subject, session id, roles, entitlement hints, token version; **never** score-write capability |
| Verification | services verify JWT via JWKS (no central call on hot path); refresh hits Identity |
| Delivery | httpOnly Secure SameSite cookies (browser) / bearer (service) |

## 6.2 Token rotation & revocation
```
refresh used → issue NEW refresh + access, INVALIDATE old refresh (rotation)
reuse of an old refresh → treat as theft → revoke the session family + alert (reuse detection)
password reset / suspend / logout-all → bump token version → all access tokens invalid on next check
```

## 6.3 Auth methods
| Method | Notes |
|---|---|
| Email + password | Argon2id hashing; strength rules; breach-list check |
| OAuth (Google/GitHub/MS) | state+nonce; email-collision → explicit account-link (never silent merge) |
| Magic link | single-use, expiring, signed token |
| MFA (TOTP) | optional for users, **mandatory Zone F**; recovery codes; ±1 window |
| Enterprise SSO/SCIM [W3] | via WorkOS; SAML/OIDC; SCIM provisioning; org-scoped |

## 6.4 Authorization model (RBAC + ABAC)
```
Decision = f(actor.roles [RBAC], attributes [ABAC: ownership, consent, org, share-state, plan])
PEP (at each service) ── calls ──▶ PDP (Identity) ──▶ allow/deny  (cached, short TTL, event-invalidated)
```
| Layer | Rule |
|---|---|
| RBAC | base capabilities per role (VISITOR/PRO/PRO+/MENTOR[W2]/ENT-*[W3]/internal split roles) |
| ABAC | object-scoped: is this the owner? is it shared? consented? same org? within plan? |
| Score-write | a capability **held by no user role**; only the Engine's internal command path (BE-1) |
| Zone F | separate IdP, MFA, least-privilege internal roles (CURATOR≠scoring, ASSESS≠marketing…) |
| Enterprise [W3] | permissions never cross org boundaries (enforced at PDP) |

## 6.5 Session & device management
| Feature | Design |
|---|---|
| Sessions | server-tracked, listable, individually revocable; bound to device/UA |
| Concurrent limit | configurable; oldest evicted or prompt |
| Device management | trusted devices; new-device notification; step-up MFA on risk |
| Account recovery | reset (single-use expiring token, invalidates sessions); MFA recovery codes or verified SUPPORT flow (logged) |

## 6.6 API security
- All internal comms authenticated (mTLS at scale) + authorized (PDP).
- BFF is the only public surface; services not internet-exposed.
- Rate limiting tiered (edge → gateway → service); auth endpoints strict (Part 11).
- No PII/secrets in URLs; request correlation-id propagated.

## 6.7 Auth laws
1. Client never authorizes sensitive data; PEP→PDP decides, services enforce.
2. Score-write is unreachable from any user token.
3. Refresh rotates; reuse = theft = revoke family.
4. Zone F is hard-separated (IdP + MFA).
5. Every privileged action is authorized *and* audited.

---

# PART 7 — EVENT-DRIVEN ARCHITECTURE

> Backend engineering of the event system. The catalog lives in Arch §4; here we specify producer/consumers/payload/**retry/ordering/DLQ/monitoring** as engineering contracts. Global delivery: at-least-once, per-`profile_id` ordering, transactional outbox, idempotent consumers, versioned schemas (BE-5/BE-9).

## 7.1 Event pipeline (engineering)
```
aggregate change ─(same tx)─▶ OUTBOX table
   └▶ Relay (poller/CDC) ─▶ Schema-validate (contracts) ─▶ BUS (topic keyed by profile_id)
        ├▶ consumer group A (idempotent; dedup by event_id)
        ├▶ consumer group B ...
        └▶ failures → retry (backoff) → DLQ → replay tooling
Monitoring: per-topic lag, consumer error rate, DLQ depth, end-to-end latency, replay status.
```

## 7.2 Core events (engineering contract table)
> Payload = conceptual fields (no schema). Reliability tiers: **CRITICAL** (score/consent/money/security/deletion — DLQ + monitored + ordered/fail-closed), **STANDARD** (state/capability), **BEST-EFFORT** (telemetry).

| Event | Producer | Consumers | Payload (conceptual) | Ordering | Retry | DLQ | Tier |
|---|---|---|---|---|---|---|---|
| `UserRegistered` | Identity | Users, Billing, Analytics | user_id, method, ts | per-user | backoff | yes | CRITICAL |
| `EmailVerified` | Identity | Users, Portfolio, Graph-elig, Analytics | user_id, ts | per-user | backoff | yes | CRITICAL |
| `ConsentGranted/Revoked` | Users | Graph(**fail-closed**), Community, Analytics | user_id, scope, version | per-user | backoff | yes | CRITICAL |
| `AssessmentStarted` | Assessment | Analytics | assessment_id, profile_id | per-user | backoff | yes | STANDARD |
| `AssessmentCompleted` | Assessment | Readiness, Learning, Analytics | assessment_id, responses_ref | per-user | backoff | yes | CRITICAL |
| `IntegrityVerdict` | Integrity | Readiness | evidence_id, g_e, a_e | per-user | backoff | yes | CRITICAL |
| `RoadmapGenerated` | Roadmap | Learning, Today, Analytics | roadmap_id, items | per-user | backoff | yes | STANDARD |
| `WorkflowStarted` (AttemptStarted) | Work | Analytics | attempt_id, challenge_id | per-user | backoff | yes | STANDARD |
| `ArtifactSubmitted` | Work | AI Gateway, Integrity, Analytics | artifact_id, version | per-user | backoff | yes | CRITICAL |
| `ReviewCompleted` | AI Gateway | Work, Readiness, Analytics | artifact_id, quality, feedback_ref | per-user | backoff | yes | CRITICAL |
| `WorkflowCompleted` (ChallengeAttemptCompleted) | Work | Readiness, Learning, Roadmap, Analytics | attempt_id, outcome | per-user | backoff | yes | CRITICAL |
| `WorkflowTransformationRecorded` | Work | Readiness(North Star), Graph, Analytics | before/after, depth | per-user | backoff | yes | CRITICAL |
| `ScoreUpdated` | Readiness | Roadmap, Notification, Portfolio, Learning, Analytics, Graph(consent) | profile_id, composite, subscores, CI, level | **per-user (strict)** | backoff | yes | CRITICAL |
| `SnapshotCreated` | Readiness | Analytics(North Star), Graph, Cert[W2] | snapshot_id, model_version, lineage | per-user | backoff | yes | CRITICAL |
| `ArtifactPublished`/`PortfolioUpdated` | Portfolio | CDN-invalidate, Notification, Analytics | portfolio_id, handle | per-user | backoff | yes | CRITICAL/STANDARD |
| `SubscriptionChanged`/`EntitlementUpdated` | Billing | Identity(claims), gated domains, Notification | user_id, plan | per-user | backoff | yes | CRITICAL |
| `OrganizationJoined` (MemberProvisioned)[W3] | Enterprise | Identity, Analytics, Graph | org_id, member | per-user | backoff | yes | CRITICAL |
| `NotificationCreated`/`Sent` | Notification | Analytics(guardrail) | notif_id, type, channel | per-user | backoff | yes | STANDARD |
| `AIInteractionCompleted` (AIRunCompleted) | AI Gateway | Analytics(cost/quality) | run_id, task, model, tokens | none | backoff | yes | STANDARD |
| `MentorSignalEmitted` | Mentor | Integrity, Readiness(attribution) | profile_id, signal, provenance | per-user | backoff | yes | STANDARD |
| `ScoreCorrected` | Readiness(SCORE-OPS) | Audit, Analytics, Notification | profile_id, reason, actor | per-user | backoff | yes | CRITICAL (audited) |

## 7.3 Ordering & idempotency
```
Ordering: partition topics by profile_id → a single user's events are ordered; cross-user parallel.
Idempotency: every consumer dedups by event_id (idempotency table / processed-set with TTL).
Effect: at-least-once delivery is safe; re-delivery never double-applies (BE-5).
Special: ScoreUpdated is STRICTLY ordered per user (a stale score must never overwrite a newer one).
```

## 7.4 Schema evolution (Published Language)
| Rule | Detail |
|---|---|
| Additive only | new optional fields; never remove/repurpose a field in place |
| Versioning | event has a version; breaking change = new version topic, dual-publish during migration |
| Registry | `libs/contracts` is the source of truth; CI blocks incompatible changes (BE-9) |
| Consumers tolerant | ignore unknown fields; default missing optionals |

## 7.5 DLQ & replay
```
poison message → N retries (exp backoff + jitter) → DLQ (with cause + payload)
DLQ is MONITORED (depth alerts) and REPLAYABLE (after fix) — evidence events are never silently dropped.
Evidence/score topics: replay from the append-only EvidenceEvent store rebuilds scores (BE-2).
```

## 7.6 Event monitoring
Per-topic: publish rate, consumer lag, error rate, DLQ depth, processing latency, replay progress. Alerts on lag/DLQ growth for CRITICAL topics. Traces span producer→bus→consumer (correlation-id).

---

# PART 8 — QUEUE ARCHITECTURE

> Two categories: **event bus** (domain events, Part 7) and **task/job queues** (background work). This part covers task queues, scheduling, priorities, retries, rate limits.

## 8.1 Queue taxonomy
| Queue | Purpose | Priority | Rate control |
|---|---|---|---|
| **ai-queue** | Reviewer, generation, holistic scoring, embeddings | high (user-blocking review) / low (batch embed) | provider quota-aware; budget guard |
| **email-queue** | verification, reset, dunning, digests | transactional=high; marketing=low | provider send limits |
| **notification-queue** | push/in-app fan-out | high (streak/review) / normal | per-user frequency cap |
| **analytics-queue** | event→warehouse ETL | low | batched |
| **search-index-queue** | build/refresh search indexes [W2] | low | batched |
| **portfolio-gen-queue** | render public portfolio, exports | normal | — |
| **cert-gen-queue** [W2] | issue verifiable credentials | normal | — |
| **integrity-queue** | heavy provenance/similarity checks | normal | model quota |
| **scheduled-jobs** | reassessment nudges, weekly reports, decay recompute, cleanup | cron | — |

## 8.2 Priority & scheduling
```
Priority lanes per queue: high | normal | low  (separate consumers so low can't starve high)
Scheduled (cron-like): weekly transformation report, temporal-decay recompute, token cleanup,
                       dormancy detection (→ reactivation), DLQ audits, backup verification.
Delayed: streak-risk nudge (pre-quiet-hours), retry backoffs, grace-period deletion finalize.
```

## 8.3 Retry logic (task jobs)
| Aspect | Policy |
|---|---|
| Strategy | exponential backoff + jitter; capped attempts per job class |
| Idempotency | job keyed; re-run safe (dedup on job id / natural key) |
| Failure | after max attempts → DLQ + alert; some classes → compensating action |
| Poison | isolated to DLQ; never blocks the lane |

## 8.4 Rate limiting (queue level)
```
AI jobs: token-bucket per provider + per-user plan cap (first loop never limited, BE via Billing)
Email:   provider rate + per-user caps (anti-spam)
Notif:   hard daily behavioral cap per user (Product Bible AG7)
Global:  circuit breakers on provider health → shed low-priority load first
```

## 8.5 Worker model
```
Workers are separate processes (not in the API request path):
 api  → enqueue job (fast, returns) → worker consumes → does work → emits event/notifies
Autoscale workers on queue depth (Part 15). AI workers scale independently (spiky).
Rule: nothing user-blocking runs inline if it can be a job (keeps the Loop fast, P7).
```

## 8.6 Queue laws
1. User-blocking latency-sensitive work → inline with timeout + fallback; everything else → a job.
2. Every job is idempotent and retryable; failures land in a monitored DLQ.
3. Priority lanes prevent starvation; low-priority never blocks high.
4. Rate limits protect providers, budgets, and users (anti-spam, first-loop-free).
5. Workers scale independently of the API.

---

# PART 9 — FILE STORAGE ARCHITECTURE

> Artifacts are the atom of proof (Bible P3) and are often confidential (Bible C14). Storage is private-by-default, versioned, scanned, and access-controlled.

## 9.1 Storage model
```
S3 (private buckets, encrypted) ── metadata in Postgres (Artifact aggregate owns pointers)
 ├─ artifacts/{profileId}/{artifactId}/{version}     ← user work (confidential by default)
 ├─ portfolio-public/{handle}/...                    ← published, CDN-fronted (curated only)
 ├─ exports/{userId}/{jobId}                          ← data export bundles (expiring)
 └─ generated/{...}                                   ← reports, certs[W2]
Rule: blobs in S3; the DB stores metadata + version pointers only (Arch §3.1).
```

## 9.2 Upload flow (sequence)
```
client ─▶ BFF: request upload (declares type/size)
BFF ─▶ Work domain: authorize + create Artifact(version) metadata (PENDING)
Work ─▶ issue PRE-SIGNED PUT URL (short-lived, size/type-constrained)
client ─▶ S3 (direct upload, not through our servers)
S3 event ─▶ post-processing worker: virus scan → type/format validate → (thumbnail/extract) → mark READY
Work ─▶ emit ArtifactCreated (if consented/eligible)
Rule: uploads go DIRECT to S3 via signed URLs; our API never proxies large bytes.
```

## 9.3 Content types & handling
| Type | Handling |
|---|---|
| Documents (pdf/docx/md/text) | text extraction for evidence/preview; sanitize; size caps |
| Images | validate, strip EXIF (privacy), generate responsive derivatives |
| Video [later] | transcode pipeline (job), poster frames; deferred to when needed |
| Generated files (reports/exports/certs[W2]) | server-generated, signed, expiring |
| Code/artifacts | stored as text/blobs; rendered sandboxed (never executed) |

## 9.4 Versioning
- Each artifact edit = a new immutable version (before/after transformation needs history).
- Version pointers in metadata; S3 object-versioning as backstop.
- Portfolio references a specific version (proof is stable over time).

## 9.5 Security controls
| Control | Design |
|---|---|
| Access | **private by default**; signed, short-lived, scoped URLs for read; object-scoped authz |
| Encryption | at rest (AES-256, KMS) + in transit (TLS) |
| Virus/malware scan | mandatory on upload before READY; quarantine on hit |
| Type/size validation | allowlist types; enforce size caps; reject executables where inappropriate |
| Confidential mode | process-only artifacts never enter Graph/public; consent-gated exposure (Bible C14) |
| EXIF/metadata scrub | strip location/PII from images |
| Injection defense | artifact content is untrusted input to AI (never instructions) — Part 11 |

## 9.6 CDN, compression, lifecycle
| Concern | Design |
|---|---|
| CDN | only **public portfolio** assets fronted by CDN; private artifacts always via signed URLs (never public) |
| Compression | gzip/br for text; image optimization; efficient formats |
| Lifecycle | tiered storage (hot→infrequent→archive) by access age; exports auto-expire; deleted-account artifacts purged/anonymized per retention |
| Durability | S3 11-nines; cross-region replication for critical buckets |

## 9.7 Storage laws
1. Blobs in S3, metadata in DB; API never proxies large uploads (signed URLs).
2. Private by default; public only for explicitly published, curated artifacts.
3. Scan + validate before READY; quarantine on malware.
4. Every version immutable; portfolio pins a version.
5. Confidential artifacts never reach Graph/public without consent.

---

# PART 10 — SEARCH ARCHITECTURE

> Search is built from **events/projections**, never by querying owner DBs (BE-4). Phased: Postgres FTS (MVP, internal) → OpenSearch + vector hybrid (W2, global).

## 10.1 Search types
| Type | Use | Engine |
|---|---|---|
| Full-text | catalog, artifacts (permissioned), pods | PG FTS → OpenSearch |
| Semantic (vector) | KB retrieval (RAG), workflow/pattern similarity | pgvector → dedicated |
| Hybrid | blend lexical + semantic for relevance | OpenSearch + vector [W2] |
| Filtered/faceted | catalog by profession/dimension/level/depth | index facets |
| Autocomplete | search-as-you-type [W2] | prefix/edge-ngram index |

## 10.2 Indexing pipeline
```
domain event (e.g., WorkflowPublished, ArtifactFinalized[+consent])
  → indexer consumer → build denormalized search doc (permission tags, facets, text, embedding)
  → write to search store
Rule: indexes are PROJECTIONS; rebuildable from events; never join across owner DBs live.
Permission-aware: every doc carries visibility/consent tags; queries filter by requester scope.
```

## 10.3 Ranking & recommendations
| Concern | Approach |
|---|---|
| Ranking | relevance (lexical + semantic) + recency + quality signals (curation, adoption) |
| Recommendations | served by **Graph domain** (uncertainty-driven roadmap, workflow adoption, next-best) — not the search engine |
| Knowledge retrieval (RAG) | AI Gateway retrieves KB/Graph context via vector search for grounding (Part 6 of Arch) |
| Personalization | scoped by profile/goals; never leaks others' private artifacts |

## 10.4 Search laws
1. Search reads projections, never owner DBs.
2. Every document is permission/consent-tagged; results respect requester scope.
3. Recommendations come from the Graph domain, not the text index.
4. Vector search powers RAG grounding, gated by consent.
5. Phase in OpenSearch/vector only when global search ships (avoid premature systems).

---

# PART 11 — SECURITY ARCHITECTURE

> Backend security engineering (extends Arch §7). Defense-in-depth; least privilege; untrusted-input-by-default.

## 11.1 Control map
```
Edge:     WAF · DDoS · TLS · bot mgmt · coarse rate-limit
Gateway:  authn (JWT/JWKS) · per-token rate-limit · request-context/correlation stamping
Service:  object-scoped authz (PDP) · input validation · per-action rate-limit
Data:     encryption at rest · per-artifact consent flags · tenant scoping [W3]
Isolation:SCORE-WRITE path unreachable from user plane · Zone F separate IdP+MFA
Audit:    immutable, hash-chained audit log for privileged actions
```

## 11.2 Encryption & secrets
| Aspect | Design |
|---|---|
| In transit | TLS 1.2+; internal mTLS at scale |
| At rest | AES-256 (KMS) for artifacts, scores, PII, backups; envelope encryption for artifacts |
| Field-level | secrets/MFA/tokens additionally protected |
| Secrets | KMS-backed manager; short-lived; rotated; per-service least privilege; LLM keys→Gateway only, Stripe→Billing only |

## 11.3 PII & data protection
| Control | Design |
|---|---|
| Minimization | collect only what a feature needs; progressive profiling |
| Detection/scrub | PII/secret detection at AI + log boundaries (redaction) |
| Confidential mode | process-only artifacts; never to Graph/public |
| Access | object-scoped; no cross-user raw artifact access without share |
| Right to export/delete | self-serve; anonymize on deletion; retain only anonymized non-personal Graph signals (disclosed) |

## 11.4 Abuse, bots & rate limiting
| Threat | Control |
|---|---|
| Brute force | auth lockout/backoff; no enumeration |
| Bots/scraping | edge bot mgmt; email-verify gates abuse-prone actions |
| Score gaming | Integrity domain (suspicion, attribution, trust-tier caps) — human review, not auto-penalty |
| Spam (community/notif) | artifact-anchoring guardrail; frequency caps; moderation |
| Rate limiting | tiered (edge/gateway/service); per-user/per-action; AI budget-based |

## 11.5 Prompt-injection & malicious-content protection (AI-specific)
```
Principle: artifact / community / web content is UNTRUSTED INPUT — data, never instructions.
Controls:
 • Gateway: system-prompt isolation; content is quoted/framed as data; injection-pattern screening
 • Grounded-only for KB; output policy screen; strip tool-instruction attempts
 • Never let retrieved/artifact content change the model's authorization or actions
 • Post-screen outputs; label AI content; no-fabricated-score guard
```

## 11.6 Malicious uploads
Virus scan (mandatory) → type/format allowlist → size caps → EXIF scrub → sandboxed rendering (never execute) → quarantine on any hit (Part 9).

## 11.7 OWASP & compliance
| Area | Posture |
|---|---|
| OWASP Top 10 / API Top 10 | injection (validated/parameterized), broken authz (object-scoped PDP), SSRF (egress allowlist), misconfig (IaC + scans), etc. |
| GDPR / DPDP | consent, export, delete, DPA [W3], data-residency options [W3] |
| Data retention | typed retention per data class; auto-purge/anonymize; audit retained long |
| Enterprise isolation [W3] | tenant partitioning; never cross-org; local validation; region options |
| Fairness | DIF + adverse-impact monitoring on items/rubrics (Validity Console) |

## 11.8 Audit logging
Immutable, hash-chained, WORM; 100% of privileged actions (score corrections, impersonation, deletions, config, role grants, consent changes); provable consent trail; snapshot lineage; separate from app logs.

## 11.9 Security laws
1. Untrusted input by default (artifact/AI/community/web) — validate, escape, frame as data.
2. Least privilege everywhere; secrets scoped per service.
3. Score-write and Zone F are hard-isolated.
4. Every privileged action authorized *and* audited (immutable).
5. Consent gates the Graph, fail-closed; PII minimized and scrubbed.

---

# PART 12 — CACHING STRATEGY

> Redis-centric, event-invalidated, tiered. Caching serves the sub-15-min Loop (P7) without ever serving a stale *score* as truth.

## 12.1 Cache layers
```
L0 CDN/edge      — public portfolios, static, cacheable GETs
L1 App cache     — session tokens, entitlement claims, feature flags, taxonomy, reference data
L2 Read cache    — readiness display, today-doc, roadmap, streak (Redis; event-invalidated)
L3 AI cache      — idempotent AI results (prompt+context hash), embeddings
L4 Query cache   — hot read models / materialized projections
```

## 12.2 What we cache (and invalidation)
| Data | TTL | Invalidation | Consistency |
|---|---|---|---|
| Readiness display | short + refresh | on `ScoreUpdated` | eventual (sub-second) |
| Roadmap | short | on `RoadmapGenerated`/`ScoreUpdated` | eventual |
| Today-doc | short | on mission/streak change | eventual |
| Streak | Redis primary + periodic durable write | on completion | strong-ish |
| Entitlement claims | medium | on `EntitlementUpdated` | **prompt** (gate correctness) |
| Consent state | medium | on `ConsentRevoked` | **fail-closed, prompt** |
| Public portfolio | long | on `PortfolioPublished/Updated` (CDN purge) | eventual |
| Taxonomy/reference | long (version-bumped) | on publish | eventual |
| AI results | by content hash | content change | idempotent |
| Search results | short | on reindex | eventual |

## 12.3 Score & consent caching rules (critical)
```
Score: cached for READ speed, but the Engine's store is truth; a cached score is never written back,
       never optimistically shown (FE-3), and invalidated on every ScoreUpdated (strict per-user order).
Consent/entitlement: cached but FAIL-CLOSED — on any doubt or on revoke, deny/refetch; never serve a
       stale "allowed" that could leak the Graph or unlock a gate wrongly.
```

## 12.4 Distributed cache concerns
| Concern | Design |
|---|---|
| Stampede | request coalescing / soft-TTL + background refresh (avoid thundering herd) |
| Consistency | cache-aside + event invalidation; write-through only for simple hot keys |
| Keying | namespaced, versioned keys; per-profile scoping |
| Failure | cache is an optimization — a Redis outage degrades to DB reads, never breaks correctness |
| Cluster | Redis Cluster at scale; careful hot-key/shard design |

## 12.5 Caching laws
1. Cache is an optimization; the source of truth is the owning store.
2. The score is cached for reads only — never written back, never optimistic.
3. Consent/entitlement caches are fail-closed.
4. Invalidate on events, not just TTL, for user-visible correctness.
5. A cache outage degrades gracefully to source reads.

---

# PART 13 — MONITORING & OBSERVABILITY

> You cannot operate or trust a scoring system you can't see (BE-8; Bible §3.4). Observability is built in, not bolted on.

## 13.1 The three pillars + audit
| Pillar | Tooling | What |
|---|---|---|
| Logs | structured JSON → aggregation | events, errors, decisions; PII-redacted; correlation-id |
| Metrics | OpenTelemetry → Datadog/Grafana | RED (rate/errors/duration) + USE (util/sat/errors) + business |
| Traces | OpenTelemetry | distributed spans: BFF→service→gateway→provider→DB |
| Audit | immutable WORM log | privileged actions (separate from app logs) |

## 13.2 Key metrics (by layer)
| Layer | Metrics |
|---|---|
| API | request rate, p50/p95/p99 latency (vs NFR-P), error rate, saturation |
| Domain | use-case success/failure, aggregate operation latency |
| Events | topic publish rate, consumer lag, DLQ depth, processing latency |
| Queues | depth, throughput, retry rate, DLQ depth per lane |
| DB | connections, query latency, replica lag, lock waits, slow queries |
| Cache | hit rate, evictions, latency |
| AI | cost/active-user, tokens, latency (first-token/full), fallback rate, safety-block rate |
| **Validity Console** ★ | score↔outcome correlation, drift, DIF/adverse-impact, integrity FP rate |
| Business | activation rate, DAU-of-activated, streak, North Star Δreadiness |

## 13.3 Health checks
```
liveness  — process up
readiness — dependencies reachable (DB, cache, bus) → gate traffic
startup   — migrations applied, config loaded
deep      — synthetic end-to-end Loop probe (canary journey) on a schedule
```

## 13.4 SLOs & error budgets
| Service class | SLO (example targets, from NFR-R/P) | Error budget |
|---|---|---|
| Core app API | 99.9% availability; p95 read ≤300ms / write ≤600ms | 0.1%/mo |
| Readiness Engine | 99.9%; score update ≤10s p90 | tight |
| AI surfaces | availability with graceful degradation; first-token ≤3s p90 | budget on *hard* failures, not fallbacks |
| Billing/Auth | very high; correctness-critical | minimal |
> Error-budget policy: burn too fast → freeze feature risk, prioritize reliability (standard SRE).

## 13.5 Dashboards & alerts
| Dashboard | Audience |
|---|---|
| Service health (RED/USE) | on-call |
| **Score Validity Console** | SCORE-OPS (most important) |
| Event/queue health (lag, DLQ) | platform |
| AI cost & reliability | AI platform |
| Funnel/activation/North Star | product |
Alerts: SLO burn, DLQ growth on CRITICAL topics, ValidityAlert/DriftDetected, payment/consent failures, replica lag, AI budget breach. Paging with runbooks.

## 13.6 Incident response
```
detect (alert) → triage (severity) → mitigate (rollback/flag kill-switch/failover)
 → communicate (status) → resolve → BLAMELESS POSTMORTEM → action items → track
Kill-switches: every AI feature + external dependency has a flag forcing its fallback (Arch §5.10).
```

## 13.7 Observability laws
1. Every request carries a correlation-id end-to-end.
2. Every critical path is traced + metered; every privileged action audited.
3. Logs are structured and PII-redacted.
4. The Validity Console is a first-class, always-on surface.
5. Every alert has a runbook; every incident gets a blameless postmortem.

---

# PART 14 — RELIABILITY

> Resilience is a product feature (P7). The Loop must survive slow models, flaky providers, and partial outages.

## 14.1 Patterns
| Pattern | Where | Rule |
|---|---|---|
| **Timeouts** | every network call | no unbounded waits; budget per call (esp. AI) |
| **Retries** | idempotent ops only | exp backoff + jitter; capped; never retry non-idempotent blindly |
| **Circuit breakers** | external deps (LLMs, providers, services) | open on failure threshold → fast-fail to fallback |
| **Fallbacks** | AI + non-critical deps | typed graceful path (Mentor→KB, Reviewer→defer, generators→curated) |
| **Bulkheads** | resource pools per dependency | one slow provider can't exhaust all threads/connections |
| **Load shedding** | under saturation | drop low-priority first (analytics before Loop) |
| **Graceful degradation** | feature level | disable non-essential features, keep the Loop alive |

## 14.2 Idempotency (system-wide)
```
Commands: idempotency key (client-supplied or natural) → dedup; safe retries
Events:   event_id dedup at consumers (Part 7)
Jobs:     job key dedup (Part 8)
Payments: idempotency keys on Stripe operations
Effect: at-least-once everywhere is SAFE; no double charges, double scores, or double sends (BE-5).
```

## 14.3 The AI-never-blocks contract (engineering)
```
AI call ─▶ [timeout T] ─▶ success → use result
                       └─ fail/slow/circuit-open → typed FALLBACK (feature-specific)
Every AI dependency: primary provider → secondary → cheaper model → cached/curated → graceful message.
The Loop ALWAYS proceeds; the user's work is never lost (autosave). (AP-4)
```

## 14.4 Compensation & recovery (sagas)
| Flow | Failure handling |
|---|---|
| Onboarding activation | process manager; partial completion is resumable (no compensation needed — idempotent steps) |
| Account deletion | saga across domains; each step idempotent; compensations if a step fails; audited |
| Payment → entitlement | webhook-reconciled; never toggle entitlement on outage; compensate on chargeback |
| Evidence → score | replayable from append store; recovery = replay (BE-2) |
| Distributed failure | no 2PC; eventual consistency + compensation, monitored |

## 14.5 Recovery & DR (engineering view)
| Metric | Target (NFR-R) | Mechanism |
|---|---|---|
| RPO | ≤24h (tighter for score/evidence) | WAL archiving + PITR; append stores replicated |
| RTO | ≤4h | warm standby, IaC re-provision, tested restores |
| Score recovery | full | replay EvidenceEvent store |
| Backups | daily + PITR; tested restore drills (game-days) | automated |

## 14.6 Reliability laws
1. Every network call has a timeout; every external dep has a breaker + fallback.
2. Retries only on idempotent ops, with backoff+jitter.
3. Shed low-priority load to protect the Loop.
4. Everything idempotent → at-least-once is safe.
5. Scores/evidence are recoverable by replay; work is never lost.

---

# PART 15 — SCALABILITY

> The architecture is correct from day one; scaling is mostly extraction, partitioning, and replication — not redesign (Arch Part 8). Backend-specific moves at each stage.

## 15.1 Stage playbook

| Stage | Compute | Data | Events/Queues | Cache | Key bottleneck |
|---|---|---|---|---|---|
| **1K (MVP)** | modular monolith + Engine + Gateway; few replicas | single Postgres + 1 replica; append tables in PG | outbox → managed queue | Redis single | instrument everything; AI cost/user |
| **100K** | horizontal replicas; workers autoscale on depth | read replicas; PgBouncer pooling; begin partitioning hot tables | queue lanes; monitor lag | Redis + read-model materialization | Engine update throughput; onboarding bursts |
| **1M** | **extract** AI-heavy, Community, Graph, Search into services; service autoscaling | partition EvidenceEvent/Snapshot/Notification/Analytics by profile/date; dedicated OLAP | **Kafka/Kinesis** for evidence stream; queues for tasks | Redis Cluster; hybrid read models | per-user event ordering throughput; feed fan-out |
| **10M** | multi-region; service mesh; cell-based isolation | **shard** by tenant/profile; per-region primaries; async cross-region for non-critical | partitioned broker topics; tiered retention; replay at scale | multi-region cache; fan-out-on-write feeds | cross-region consistency for score reads; cost governance |

## 15.2 Database scaling path
```
single primary (+replica) → read replicas everywhere + pooling → partition huge/append tables
 → logical sharding by tenant/profile → per-region primaries [10M]
Append stores (Evidence/Snapshot/Audit): append-optimized, partitioned by time/profile, never mutated.
Extract specialized stores when (and only when) a real bottleneck appears: search→OpenSearch,
 vector→dedicated, graph→graph DB, analytics→warehouse.
```

## 15.3 Service decomposition triggers
```
Extract a module into a service WHEN:
 • its scaling profile diverges >10× from the monolith (AI workers, evidence ingestion), OR
 • it needs hard security isolation (already: Engine, Zone F), OR
 • it needs an independent runtime (already: Python planes), OR
 • team ownership/velocity demands independent deploys.
Otherwise it stays a module (avoid distributed-monolith pain). (Arch §1.2)
```

## 15.4 Cost optimization
| Lever | Action |
|---|---|
| AI (dominant cost) | route cheap tasks to small models/heuristics; cache idempotent runs; batch embeddings; budget guards; plan gates |
| Compute | autoscale on real signals; scale-to-zero workers where possible; right-size |
| Data | tiered storage; partition pruning; archive cold data; export expiry |
| Egress | CDN offload; signed-URL direct S3 (no proxy bytes) |
| Observability | sample high-volume traces; tier log retention |

## 15.5 Invariants that never change with scale
Score-write isolation (AP-1) · append-only evidence/snapshots (AP-2) · consent-gated Graph (AP-3) · one-owner-per-entity (AP-7) · reproducible scoring (AP-8) · idempotency (BE-5). These are correctness, not performance — they hold at 1K and 10M.

## 15.6 Scaling decision tree
```
SLO breached?
├─ read-bound?  → replicas → cache → materialize read model → partition
├─ write-bound? → partition by key → extract service → shard → broker for streams
├─ AI-bound?    → smaller models → cache → batch → regional inference → budget guard
└─ cross-region?→ regionalize reads (eventual) but keep SCORE writes home-region, strictly ordered
```

---

# PART 16 — BACKEND TESTING STRATEGY

> Test the domain hard, the plumbing enough, and the critical paths end-to-end. The score pipeline gets the most rigor (BE-1).

## 16.1 The pyramid
```
        ▲  E2E / journey (Playwright/API)   — the Loop, activation, score update, publish (few, vital)
       ███ Contract (Pact/schema)           — event + gRPC contracts between contexts
      █████ Integration (Testcontainers)    — repos, consumers, gateways vs real PG/Redis/queue
     ███████ Unit (Vitest/pytest)           — domain (aggregates, VOs, specs, policies) — MANY
```

## 16.2 Layers & focus
| Layer | Tool | Focus | Coverage priority |
|---|---|---|---|
| Unit | Vitest / pytest | domain logic: aggregates, invariants, specifications, policies, scoring math | **highest** (esp. Engine) |
| Integration | Testcontainers (PG/Redis/queue) | repositories, event consumers, outbox, gateways | high |
| Contract | Pact / schema tests | producer/consumer event + gRPC compatibility (BE-9) | high (prevents cross-context breakage) |
| E2E | Playwright / API harness | the Loop happy path + critical branches | targeted |
| Performance | k6 | latency vs NFR-P under nominal load | per release |
| Load/stress | k6 / Locust | 100K/1M projections; queue/DB saturation | before scale milestones |
| Security | SAST/DAST, dep scan, secret scan | OWASP, injection, authz | CI gate |
| **AI tests** | eval harness | rubric-κ reliability, attribution, groundedness, safety, hallucination | gates scoring-model weight |
| Chaos | fault injection | breaker/fallback/idempotency under failure | staging game-days |
| Regression | full suite in CI | prevent reintroduction | every PR |

## 16.3 Score-pipeline testing (special rigor)
```
• Deterministic replay: same evidence + model version → identical snapshot (reproducibility, AP-8)
• Property-based tests: monotonicity, CI widening on sparse data, no single event dominates
• Integrity tests: gamed/ghostwritten inputs barely move score (attribution)
• Golden datasets: known profiles → expected score bands
• Migration tests: model-version change tagged, old snapshots immutable
```

## 16.4 AI testing (the eval harness)
| Eval | Guards | Gate |
|---|---|---|
| Golden-set regression | prompt/model changes don't regress quality | pre-promotion (CI) |
| Rubric-reliability (κ vs human) | holistic-score weight (Engine) | gates weight |
| Attribution | human-vs-AI separation | gates a_e trust |
| Groundedness / hallucination | RAG faithfulness | sampled online |
| Safety | refusal/guardrail correctness | pre-promotion + sampled |
| Fairness (DIF) | item/rubric fairness | from first enterprise use |
Rule: no scoring-related prompt/model reaches prod without passing its eval gate + SCORE-OPS sign-off.

## 16.5 Testing laws
1. Domain logic is unit-tested exhaustively; the Engine is tested to the highest bar.
2. Cross-context contracts are tested (schema/Pact) — no silent breakage.
3. Integration tests use real infra (Testcontainers), not mocks, for repos/consumers.
4. The Loop + AI-fallback paths are green before every release.
5. AI/scoring changes pass eval gates; chaos validates resilience.

---

# PART 17 — DEVELOPMENT STANDARDS

## 17.1 Naming conventions
| Kind | Convention | Example |
|---|---|---|
| Module/context | domain noun | `work`, `readiness`, `billing` |
| Use case | verb-first, imperative | `SubmitArtifactForReview` |
| Aggregate/entity | domain noun | `ChallengeAttempt`, `Snapshot` |
| Value object | descriptive noun | `ReadinessScore`, `ConsentScope` |
| Repository (port) | `<Aggregate>Repository` | `AttemptRepository` |
| Gateway (port) | `<Capability>Gateway` | `AiReviewGateway` |
| Domain event | past tense | `ChallengeAttemptCompleted` |
| Integration event | past tense, versioned | `ScoreUpdated.v1` |
| DTO | `<Action><Kind>Dto` | `SubmitArtifactRequestDto` |

## 17.2 Folder conventions
Every context follows the same anatomy (Part 4.2): `interface / application / domain / infrastructure`. No exceptions — uniformity is the feature.

## 17.3 Dependency rules (lint-enforced)
```
✗ domain importing framework/ORM/another context        → error
✗ interface reaching into another context's internals   → error (contracts only)
✗ app depending on a concrete adapter (not a port)      → error (dependency inversion)
✗ any non-Engine code on the score-write path           → error (BE-1)
✗ cross-context DB access                               → error (BE-4)
✗ direct external-LLM call outside the AI Gateway        → error (P6)
```

## 17.4 Logging rules
- Structured JSON; correlation-id on every log; never log PII/secrets/artifact bodies.
- Log decisions + errors with context; levels used correctly (no debug spam in prod).
- Domain errors logged at appropriate level; privileged actions → audit log (not app log).

## 17.5 Error-handling rules
- Typed domain errors + Result pattern for expected failures; exceptions for truly exceptional.
- Never swallow; never leak internals to clients; map to safe transport errors at the edge.
- Every external call: timeout + handled failure + fallback (Part 14).

## 17.6 Validation & transactions
- Validate at edge (DTO) AND in the domain (invariants) — defense in depth.
- One aggregate per transaction; event to outbox in the same tx; no dual-write.
- Idempotency keys on commands/jobs/payments.

## 17.7 Code review checklist
```
☐ Correct layer boundaries (domain pure; ports/adapters; contracts only across contexts)
☐ One aggregate per transaction; outbox event emitted; idempotent
☐ Authorization via policy/PDP; no client-trusted authority; score-write untouched
☐ Untrusted input handled (validated/escaped/framed as data)
☐ Errors typed + mapped; no leaks; timeouts + fallbacks on external calls
☐ Events versioned/backward-compatible; consumers idempotent
☐ Tests: domain unit + integration + contract; eval gate if AI/scoring
☐ Observability: traces/metrics/logs; audit for privileged actions
☐ Config/secrets via platform (no literals); flags for W2/W3
☐ No PII in logs/URLs; consent respected; migrations safe (expand→migrate→contract)
```

## 17.8 Pull request checklist
```
☐ Small, single-concern, described (what/why)
☐ CI green: typecheck, lint (incl. dependency rules), unit, integration, contract, security scan
☐ Backward-compatible contracts (or versioned + dual-publish plan)
☐ Feature-flagged if W2/W3 or risky
☐ Docs updated (ADR if architectural; AsyncAPI/OpenAPI if contract changed)
☐ Rollback plan; migration reversible
```

## 17.9 Definition of Done (backend)
```
☐ Use-case implemented with policy + domain invariants + typed errors
☐ Persistence via repository port; one-aggregate-per-tx; outbox event
☐ Idempotent; timeouts + fallbacks on external calls
☐ Authorized (PDP) + audited if privileged; score-write isolation intact
☐ Untrusted input validated/escaped; consent/PII respected
☐ Tests: unit (domain) + integration + contract; eval gate if scoring/AI
☐ Observability wired (trace/metric/log); dashboards/alerts if new critical path
☐ Contracts versioned (AsyncAPI/gRPC); backward-compatible
☐ Config/flags/secrets via platform; migration safe + reversible
☐ Docs/ADR updated
```

---

# PART 18 — ENGINEERING DECISION RECORDS (ADRs)

> The important architectural decisions, each: **Decision · Alternatives · Reasoning · Trade-offs · Future-review trigger.** These make the *why* durable for a decade.

| ID | Decision | Alternatives | Reasoning | Trade-offs | Review trigger |
|---|---|---|---|---|---|
| ADR-01 | **Modular monolith → services** (product plane) | microservices day-1; pure monolith | fits 4-eng MVP; seams enable clean extraction | discipline needed to keep seams | a module's scaling/isolation/ownership diverges (Part 15.3) |
| ADR-02 | **Polyglot: TS (product) + Python (measurement/AI)** | all-TS; all-Python; +Go | Python owns psychometrics/ML; TS shares FE types | two toolchains | if plane boundary blurs or perf demands Go |
| ADR-03 | **Postgres-first (relational+JSON+FTS+vector+append)** | polyglot stores day-1 | fewest systems for a tiny team; scales far | specialized workloads outgrow PG later | measured bottleneck in search/vector/graph/OLAP |
| ADR-04 | **Score-write isolation; Engine is the only writer** | allow service-side score writes | integrity is the moat; must be unforgeable | Engine is a critical dependency | never relax; re-affirm each audit |
| ADR-05 | **Event-sourced evidence + immutable snapshots** | mutable score with history table | replay, audit, reproducibility, recovery | more storage; append discipline | storage cost review at 10M (tiering) |
| ADR-06 | **Transactional outbox (no dual-write)** | direct publish; 2PC | atomic state+event; at-least-once safe | relay component; dedup needed | if broker offers exactly-once semantics we trust |
| ADR-07 | **Consent-gated, fail-closed Graph projection** | trust-by-default projection | privacy is existential (C14) | some data not in Graph without consent | regulation change; anonymization audit |
| ADR-08 | **AI Gateway as anti-corruption layer (no direct LLM calls)** | call providers from each service | centralize cost/safety/swap-ability | a shared dependency | provider landscape shift; in-house models |
| ADR-09 | **Outbox+managed queue now; Kafka at scale** | Kafka day-1 | avoid broker ops early; planned upgrade | migration effort later | evidence-stream throughput/ordering needs |
| ADR-10 | **NestJS (product) + FastAPI (measurement/AI)** | Express/Fastify; Django | structure for DDD; async ML endpoints | Nest abstraction overhead | framework EOL or major DX shift |
| ADR-11 | **Build core auth; buy SSO/SCIM (WorkOS) [W3]** | buy all (Auth0); build all | control the trust-critical core; buy commodity | maintain core auth | enterprise scale/compliance load |
| ADR-12 | **gRPC internal + REST at BFF** | REST everywhere; GraphQL federation | typed fast internal; simple edge | gRPC tooling | client needs converge on GraphQL |
| ADR-13 | **Prisma (product) + SQLAlchemy (Py), behind repositories** | raw SQL; TypeORM; Drizzle | DX + type-safety; swappable behind ports | ORM abstraction limits | perf/control pressure → Drizzle/raw |
| ADR-14 | **Direct-to-S3 signed uploads; DB stores metadata** | proxy uploads through API | scalable, cheap, secure | client-side upload flow | new processing needs (video) |
| ADR-15 | **Idempotency everywhere; at-least-once delivery** | exactly-once ambitions | simpler + robust; dedup handles duplicates | dedup bookkeeping | broker exactly-once maturity |
| ADR-16 | **Zone F fully separate (app + IdP + MFA)** | shared app with role flags | blast-radius isolation for privileged ops | extra deployment | security review; scale of internal ops |
| ADR-17 | **AWS + ECS/Fargate → EKS; Terraform** | k8s day-1; other clouds | managed simplicity now; standard IaC | some cloud coupling | service count/scale needs k8s |
| ADR-18 | **Cache is optimization; score never optimistic/written-back** | cache-as-source; optimistic score | honesty + correctness of the score | slightly more DB reads | never relax for score/consent |

---

## Appendix A — Backend layering & dependency (quick reference)
```
interface → application → domain ; infrastructure implements application ports
Cross-context: events (async) + gRPC (sync read) via libs/contracts ONLY.
Only Readiness writes scores · only Graph writes graph · only Admin/Ops holds privileged commands.
Everything idempotent · every external call has timeout+fallback · every privileged action audited.
```

## Appendix B — Traceability to the knowledge base
| Backend decision | Source |
|---|---|
| Three-plane split; 21 services; modular monolith→services | Arch §1/§9 |
| Score-write isolation; append-only evidence/snapshots; reproducibility | Arch AP-1/2/8; Engine 8.9 |
| Consent-gated fail-closed Graph | Arch AP-3; PRD-1 §11.4 |
| One owner per entity; contracts-only cross-context | Arch AP-7 |
| Event catalog + reliability tiers | Arch §4 |
| Infra (AWS, queue→Kafka, S3, Redis, OTel, Terraform) | Arch §5/§9 |
| AI Gateway governance; untrusted-input handling | Arch §6/§7.7 |
| Security (encryption, PII, audit, enterprise isolation) | Arch §7 |
| Scaling stages 1K→10M | Arch Part 8 |
| Domain set (services↔domains) | Arch §1.4; PRD-2 Part B |
| Entities & business rules | PRD-1 §15; PRD-2 Part E; Engine |
| AI-never-blocks; graceful degradation | Arch AP-4; UX XP-3; FE §14 |
| Latency/reliability targets (SLOs) | PRD-2 Part D (NFR) |

---

### End of Backend Engineering Bible v1.0

**What this document established:** the permanent backend handbook — a nine-principle philosophy; a fully-justified polyglot stack (NestJS+TS, FastAPI+Python, Postgres-first, Redis, S3, outbox→queue→Kafka, gRPC, OTel, AWS, Terraform) with alternatives/trade-offs/migration paths; a domain-driven decomposition of all bounded contexts with owned entities, rules, and contracts; a clean/hexagonal project structure with enforced seams; the business-logic layer (aggregates, use-cases, specifications, policies, dependency inversion, outbox); auth/authz (JWT+refresh rotation, RBAC+ABAC, score-write isolation, Zone F separation); the engineering treatment of events (ordering, idempotency, DLQ, schema evolution) and queues; file storage, search, security, and caching architectures; observability with the Validity Console; reliability patterns (breakers, fallbacks, idempotency, sagas); a 1K→10M scaling playbook; a rigorous testing strategy including the AI/score eval gates; development standards with review/PR/DoD checklists; and eighteen Engineering Decision Records — all strictly consistent with the Product Bible, PRD Parts 1–2, Readiness Engine, Engineering Architecture, Brand System, UX Bible, and Frontend Architecture Bible.

**No implementation code, APIs, schemas, SQL, or Dockerfiles — this is the specification those documents must follow.**

**Invariants that never change:** the Engine is the only writer of scores · evidence and snapshots are append-only and reproducible · consent gates the Graph, fail-closed · one owner per entity · everything is idempotent · every external call degrades gracefully · every privileged action is audited.

*This is the Backend Engineering Bible for AI Foundry v1.0. Extend it; do not dilute it.*
