# AI Foundry — Data Architecture Bible

### Version 1.0 · The permanent blueprint for how all data exists, evolves, relates, and flows

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Market Research, Competitive Analysis, Product Strategy, **Product Bible**, **Readiness Engine Research & Design**, **PRD Part 1 & 2**, **Engineering Architecture v1.0**, **Brand Design System v1.0**, **UX Bible v1.0**, **Frontend Architecture Bible v1.0**, **Backend Engineering Bible v1.0**, **AI Architecture Bible v1.0**. On conflict, the upstream document wins.
>
> **What this is:** the single source of truth for every database, graph, search engine, analytics system, event store, and AI knowledge layer — the domain data model, relationships, the Skill & Workflow Graph, event sourcing, storage, data flow, search, analytics, security, scalability, quality, and the future data roadmap.
>
> **What this is not (by instruction):** no SQL, no schemas/DDL, no Prisma, no implementation, no APIs, no backend code. This is permanent *data architecture* — how data exists and relates, not how it is coded. ER diagrams here are conceptual (entities + cardinality), never physical schemas.
>
> **The three data truths that define this company:**
> 1. **The data is the moat** — the accumulated, consented Skill & Workflow Graph + evidence corpus is the compounding, un-copyable asset (Bible P7).
> 2. **Capability is event-sourced** — evidence is append-only; the score is a projection; history is immutable and replayable (Arch AP-2; Engine §8.9).
> 3. **Consent gates the moat** — no identifiable data enters the Graph without consent; the gate is fail-closed (Arch AP-3).
>
> **Inherited invariants:** one owner per entity (AP-7) · append-only evidence & snapshots (AP-2) · reproducible scoring (AP-8) · consent-gated Graph (AP-3) · the Engine is the only writer of scores (AP-1).
>
> **Citations:** `Arch §x`, `BE §x` (Backend Bible), `Engine §x`, `AI §x` (AI Bible), `PRD-1/2 §x`, `Bible §x` (Product Bible).

---

## 0. Data Non-Negotiables (the constitution)

These sit above all 13 parts. When parts conflict, these decide.

| # | Rule | Source |
|---|---|---|
| DA-1 | **One owner per entity.** Each entity is written by exactly one domain; others read via API/events. | Arch AP-7 |
| DA-2 | **Evidence & snapshots are append-only, immutable, replayable.** History is never mutated. | Arch AP-2; Engine §8.9 |
| DA-3 | **The score is a projection, never a source of truth you edit.** Only the Engine derives it, reproducibly. | Arch AP-1/AP-8 |
| DA-4 | **Consent gates the Graph, fail-closed.** No identifiable data projects without active consent. | Arch AP-3 |
| DA-5 | **Confidential by default.** Artifacts are private; process-only unless explicitly shared. | Bible C14 |
| DA-6 | **Immutability where truth matters; mutability where state changes.** Classify every entity. | this doc §1.3 |
| DA-7 | **Every fact is lineage-traceable.** Score DNA, audit, and event lineage make data explainable. | Engine §8.9; BE §3.9 |
| DA-8 | **Privacy & minimization by design.** Collect the least; anonymize on deletion; retain only what's justified. | Arch §7; PRD-1 §11 |
| DA-9 | **Contracts, not shared tables.** Cross-domain data moves as versioned events/queries only. | Arch AP-7; BE §7.4 |
| DA-10 | **Reproducibility & auditability are structural.** Any state is reconstructable from immutable logs. | Arch AP-8; BE §16.3 |

---

# PART 1 — DATA PHILOSOPHY

## 1.1 Data as the product moat
```
Every OTHER asset is copyable (UI, models, features). The DATA is not:
  ACCUMULATED CONSENTED EVIDENCE ─▶ the Skill & Workflow GRAPH ─▶ better measurement + recommendations
                                          ▲                                        │
                                          └──────────── compounding flywheel ───────┘
More users → more consented evidence → a richer Graph → better readiness + roadmaps → more value → more users.
The moat is the Graph + the evidence corpus + the validity that only accumulates with real work. (Bible P7)
```

## 1.2 Source of truth (per data class)
| Data class | Source of truth | Everyone else |
|---|---|---|
| Identity/Profile/Consent | Users/Identity domain | reads via API/events |
| Capability (score/level) | **Readiness Engine** (derived, single writer) | reads only (never writes) |
| Evidence | Readiness Engine append store | reads |
| Artifacts | Work domain (metadata) + S3 (blobs) | reference by id |
| Money | Stripe (Billing mirrors) | reads mirror |
| The Graph | Graph domain (from consented projections) | queries |
| Analytics | canonical event stream → warehouse (never transactional DBs) | reads read-models |
> **Law (DA-1):** one owner writes each fact; there is never a second writer or a shared table.

## 1.3 Immutable vs mutable (classify everything)

```
IMMUTABLE (append-only, never edited)         MUTABLE (current-state; history via events)
 • EvidenceEvent          • AuditLog           • Profile · Settings · ReadinessScore(current)
 • ReadinessSnapshot      • ConsentRecord(ver)  • Roadmap · Subscription · Pod · Portfolio config
 • DomainEventLog         • Artifact VERSION    • ChallengeAttempt(state) · Streak
REFERENCE (versioned, slowly-changing)
 • Dimension · Level · ModelVersion · Taxonomy · Rubric · ItemBank · Prompt · RoleWeightVector
```
| Class | Rule |
|---|---|
| Immutable | append-only; corrections are new records; the past is never rewritten (DA-2/DA-7) |
| Mutable | current state is editable, but every meaningful change emits an event (reconstructable history) |
| Reference | versioned; entities that used a version pin it (fair scoring/review over time, DA-10) |

## 1.4 Data ownership (domain = owner)
Each entity group is owned by exactly one domain (Backend §3; Arch §3.1). Ownership means: sole writer, schema authority, lifecycle authority. Cross-domain access is **by contract** (event/query), never by reaching into another owner's store (DA-1/DA-9).

## 1.5 Data lifecycle (the universal arc)
```
CREATE (validated) ─▶ ACTIVE (read/updated; events emitted) ─▶ ARCHIVE (soft, recoverable)
   ─▶ DELETE (soft → grace → hard/anonymize) ─▶ (immutable logs retained anonymized where required)
Evidence/Snapshots/Audit never delete — they anonymize/detach on account deletion (lineage preserved).
```

## 1.6 Privacy-first & consent-first design
| Principle | Design |
|---|---|
| Privacy-first | minimize collection; private-by-default artifacts; PII scrubbed at boundaries; anonymize on deletion |
| Consent-first | consent(a) required to process; consent(b) optional for Graph; **every Graph write checks consent, fail-closed** (DA-4) |
| Confidential-first | confidential/NDA work is process-only; never in Graph/public without explicit re-consent (DA-5) |
| Portable | the user's score/portfolio/data are exportable and theirs (even under enterprise, W3) |

## 1.7 Data governance principles
```
• One owner per fact (DA-1)                • Append-only truth for evidence/score/audit (DA-2)
• Consent gates the Graph, fail-closed (DA-4) • Lineage for every derived fact (DA-7)
• Versioned contracts across domains (DA-9)   • Minimization + retention discipline (DA-8)
• Reproducibility + auditability structural (DA-10)
Governed by: SCORE-OPS (score/evidence validity), Data/Platform (contracts, quality), Security (privacy).
```

---

# PART 2 — DOMAIN DATA MODEL

> Every core entity: **Purpose · Owner · Key relationships · Lifecycle · Versioning · Privacy.** Grouped by domain. Entities are those defined in PRD-1 §15, Backend §3, and Engine — reconciled here into one canonical data model. Where the brief's generic term maps to our specific entity, the mapping is stated.

## 2.1 IDENTITY & PROFILE

### User
- **Purpose:** the person's identity + credentials. **Owner:** Identity.
- **Relationships:** 1–1 Profile; 1–* Session, ConsentRecord, Notification, Subscription; 1–1 ReadinessScore (via Profile).
- **Lifecycle:** UNVERIFIED→REGISTERED→ACTIVATED→ACTIVE→(SUSPENDED)→DELETION_REQUESTED→DELETED.
- **Versioning:** mutable; token-version field; changes event-logged.
- **Privacy:** credentials hashed; PII minimized; anonymized on deletion.

### Profile
- **Purpose:** professional identity (profession, experience, tools, goals, handle). **Owner:** Users.
- **Relationships:** 1–1 User; feeds Readiness (prior), Roadmap, Portfolio.
- **Lifecycle:** created at onboarding; progressively enriched. **Versioning:** mutable; profession change = heavy, event-logged, triggers re-baseline. **Privacy:** public subset (handle/display) vs private (goals); PII controlled.

### ConsentRecord
- **Purpose:** the append-only record of what the user consented to (a: process; b: Graph). **Owner:** Users.
- **Relationships:** *–1 User. **Lifecycle:** append-only; new record per grant/revoke/version. **Versioning:** **versioned; immutable** (DA-2). **Privacy:** the legal spine; provable per user/version/scope.

### Session / AuthMethod / MfaSecret
- **Purpose:** auth state. **Owner:** Identity. **Lifecycle:** created/revoked; refresh rotated. **Privacy:** secrets field-encrypted; never logged.

> **"Workspace" (brief term):** AI Foundry has no separate Workspace entity — the *workspace* is the **ChallengeAttempt runtime** (§2.4). Enterprise "workspace" = **Organization** (§2.13).

## 2.2 ASSESSMENT

### Assessment
- **Purpose:** an adaptive measurement session (baseline/reassessment). **Owner:** Assessment.
- **Relationships:** *–1 Profile; 1–* AssessmentResponse; produces EvidenceEvents (→ Engine).
- **Lifecycle:** IN_PROGRESS→COMPLETED / ABANDONED / EXPIRED (resumable). **Versioning:** pins ItemBank version used. **Privacy:** responses private; never expose answer keys.

### AssessmentResponse
- **Purpose:** a single item response + timing (behavioral signal). **Owner:** Assessment. **Lifecycle:** append within a session. **Privacy:** private; feeds Integrity + Engine.

### AssessmentItem (ItemBank) — REFERENCE
- **Purpose:** the calibrated item pool (difficulty/discrimination). **Owner:** Admin/Ops. **Versioning:** versioned; published sets immutable; exposure-controlled. **Privacy:** internal; answers never exposed.

## 2.3 READINESS, EVIDENCE & CAPABILITY (the crown jewels)

### EvidenceEvent — IMMUTABLE
- **Purpose:** the canonical, append-only atom of capability signal (from assessment, artifact review, behavior, peer/mentor[W2], tool[W2]). **Owner:** Readiness Engine.
- **Relationships:** *–1 Profile; *–1 Dimension; screened by Integrity; projected (consented) to Graph.
- **Lifecycle:** **append-only, never mutated** (DA-2). **Versioning:** carries source, reliability, attribution, model version. **Privacy:** the ground truth; anonymized-but-retained on deletion (disclosed).

### ReadinessScore (current) + Subscore — DERIVED (Capability)
- **Purpose:** the user's *current* capability state (composite + 8 subscores + CI + level). **This is the brief's "Capability" and "Readiness."** **Owner:** Readiness Engine (single writer, DA-3).
- **Relationships:** 1–1 Profile; 1–* Subscore (one per Dimension); backed by Snapshots.
- **Lifecycle:** mutable *current view*, updated only by the Engine from evidence. **Versioning:** every change writes a Snapshot. **Privacy:** the user's; provisional labeled; never manually edited.

### ReadinessSnapshot — IMMUTABLE
- **Purpose:** the append-only history of capability (composite, subscores, CI, level, model version, cause, evidence lineage = **Score DNA**). **Owner:** Readiness Engine.
- **Relationships:** *–1 Profile; references cause EvidenceEvent(s). **Lifecycle:** append-only; North Star computed from the series. **Versioning:** stamped with model/param version (DA-10). **Privacy:** immutable; anonymized on deletion.

### Dimension / Level / RoleWeightVector / ModelVersion — REFERENCE
- **Purpose:** the measurement framework (the 8 dimensions, 5 levels, per-role weights, model versions). **Owner:** Readiness Engine. **Versioning:** versioned; snapshots pin versions. **Privacy:** internal reference.

> **"Skill" (brief term):** a *sub-capability* — represented as **Graph nodes** (skills/sub-skills under Dimensions, §4). The measurable rollups are **Subscores** (per Dimension). This keeps one honest capability model, not two.

## 2.4 WORK (Workflows, Challenges, Projects, Artifacts, Transformations)

### Workflow / WorkflowChallenge — REFERENCE (definitions)
- **Purpose:** the catalog definitions + BYOW; taxonomy-tagged. **Owner:** Workflow Catalog.
- **Relationships:** *–* Dimension (tags); *–1 Taxonomy; attempts pin a version. **Versioning:** versioned defs. **Privacy:** public catalog (curated) / BYOW private until quality-gated.

### ChallengeAttempt (the "Workspace" runtime)
- **Purpose:** one user's attempt to transform real work. **Owner:** Work.
- **Relationships:** *–1 Profile; *–1 WorkflowChallenge; 1–1 Artifact (with versions); 1–* Review; produces WorkflowTransformation + EvidenceEvents.
- **Lifecycle:** NOT_STARTED→IN_PROGRESS→SUBMITTED→REVIEWED→COMPLETED / ABANDONED. **Versioning:** pins challenge + rubric version. **Privacy:** private by default.

### Project
- **Purpose:** multi-session deep transformation. **Owner:** Work. **Relationships:** *–1 Profile; 1–* Artifact, Review; computes uplift. **Lifecycle:** ACTIVE→COMPLETED/ABANDONED. **Privacy:** private.

### Artifact (+ Version) — VERSIONS IMMUTABLE
- **Purpose:** the atom of proof — the user's real work (the brief's "Artifact"). **Owner:** Work (metadata) + S3 (blobs).
- **Relationships:** *–1 Profile; 1–* Version (immutable); *–* Portfolio (curated); source of Evidence.
- **Lifecycle:** DRAFT→SUBMITTED→FINALIZED→(ARCHIVED/DELETED). Each **version immutable** (before/after proof). **Versioning:** every edit = new version; portfolio pins a version. **Privacy:** **confidential by default** (DA-5); process-only unless shared/consented.

### WorkflowTransformation
- **Purpose:** the measured before→after improvement + depth (drives North Star). **Owner:** Work.
- **Relationships:** *–1 Profile; references before/after Artifact versions; feeds Engine + Graph (consented). **Lifecycle:** append-friendly record. **Privacy:** metrics private; Graph projection consent-gated.

### Evidence (proposal, pre-Engine)
- **Purpose:** a capability signal proposed from work (before integrity/Engine). **Owner:** Work/AI. Becomes an EvidenceEvent only after integrity screening. **Privacy:** private.

## 2.5 LEARNING (Habit)

### Mission (the brief's "Learning Session")
- **Purpose:** one daily sub-15-min unit. **Owner:** Learning. **Relationships:** *–1 Profile; references a Challenge. **Lifecycle:** ASSIGNED→COMPLETED/EXPIRED. **Privacy:** private.

### Streak
- **Purpose:** daily consistency (current/longest/last-active). **Owner:** Learning. **Lifecycle:** mutable; timezone-anchored. **Privacy:** private.

## 2.6 ROADMAP

### Roadmap / RoadmapItem (the brief's "Task")
- **Purpose:** the ordered, transparent plan; items are next-best actions. **Owner:** Roadmap.
- **Relationships:** 1–1 Profile; 1–* RoadmapItem (→ Challenge/Project); rationale + expected Δ. **Lifecycle:** regenerated on score change; items ASSIGNED→COMPLETED/SKIPPED. **Privacy:** private.

### Recommendation
- **Purpose:** Graph-derived next-best suggestions feeding the roadmap. **Owner:** Graph. **Privacy:** derived from consented signals.
ENDOFPART
echo "Front matter + Part 1 + Part 2 (start) appended. Lines:"; wc -l /home/claude/AI_Foundry_Data_Architecture_Bible.md
## 2.7 MENTOR, CONVERSATION & MEMORY

### MentorThread / MentorMessage (the brief's "Conversation")
- **Purpose:** grounded coaching dialogue. **Owner:** Mentor. **Relationships:** *–1 Profile; message references grounding sources; emits behavioral Evidence. **Lifecycle:** thread active; messages append; summarized over time. **Privacy:** private; PII-scrubbed; deletable.

### Memory (the brief's "Memory")
- **Purpose:** scoped context recall. **Key architectural fact:** the **durable memory of capability IS the ReadinessScore/Snapshots** (structured, honest) — not a vector blob (AI §6). Conversation/project memory are summaries; career memory[Future] is consented.
- **Owner:** split — Learning memory = Readiness Engine; Conversation = Mentor; Project = Work; Career[Future] = Users (consented).
- **Lifecycle:** working (ephemeral) · conversation (summarized, deletable) · learning (append-only) · project (scoped) · career (consented). **Privacy:** consent-scoped; never cross-user (DA-4/AI §6.4).

## 2.8 KNOWLEDGE & AI

### KnowledgeBase (KB) — REFERENCE
- **Purpose:** curated best-practices/methods/rubrics for grounding (RAG). **Owner:** Curation (Admin/Ops). **Relationships:** embedded → Vector store; cited by AI. **Versioning:** versioned; stale flagged. **Privacy:** trusted internal content; not user data.

### AI Agent / Prompt / AIRun / Embedding — (the brief's "AI Agent")
- **Purpose:** the AI runtime data: prompt registry (versioned), run logs (traces/cost/quality), embeddings. **Owner:** AI Gateway.
- **Relationships:** AIRun references prompt version + model version + grounding; produces AIEvidenceProposed. **Versioning:** prompts + embeddings versioned (reproducibility, DA-10). **Privacy:** runs logged (PII-scrubbed); embeddings of consented content only.

> **"AI Agent" as data:** agents are *roles*, not stored entities (AI §3). Their durable data is Prompt (registry), AIRun (log), Embedding, EvalResult.

## 2.9 COMMUNITY

### Pod / PodMembership / PodPost / PodFeedback (the brief's "Community")
- **Purpose:** artifact-anchored pods + posts + feedback. **Owner:** Community.
- **Relationships:** Pod 1–* Membership (*–1 Profile); PodPost *–1 Artifact (**anchored**); PodFeedback *–1 Post. **Lifecycle:** posts active/FLAGGED/hidden. **Privacy:** sharing permissioned; confidential re-consent (DA-5).

## 2.10 PORTFOLIO, PROOF & CERTIFICATION

### Portfolio
- **Purpose:** curated proof + readiness display → public identity. **Owner:** Portfolio.
- **Relationships:** 1–1 Profile; *–* Artifact (curated, pinned versions); references ReadinessScore (display). **Lifecycle:** private→published (verify-gated)→(unpublished on delete/suspend). **Versioning:** mutable config; pins artifact versions. **Privacy:** private by default; public only when published; provisional labeled.

### Certification [W2]
- **Purpose:** evidence-backed, validity-gated credential (the brief's "Certification"). **Owner:** Certification. **Relationships:** *–1 Profile; references evidence + snapshot; verifiable URL. **Lifecycle:** issued (validity-gated)→(revoked on fairness finding). **Versioning:** immutable once issued; revocation is a new state. **Privacy:** public verification, minimal PII.

### Achievement / Level / Milestone (the brief's "Achievement")
- **Purpose:** capability milestones. **Mapping:** AI Foundry avoids vanity achievements (Bible) — "achievements" are **Level changes, streaks, and verified transformations**, all *earned from evidence*, not badges granted. **Owner:** Readiness Engine (levels) / Learning (streaks). **Privacy:** private unless surfaced in portfolio.

## 2.11 MONETIZATION

### Subscription / Entitlement / InvoiceMirror
- **Purpose:** plan + entitlements (gates) + invoice mirror. **Owner:** Billing (Stripe = money source of truth). **Relationships:** *–1 User; entitlements resolve gates. **Lifecycle:** plan FSM (FREE↔PAID↔PAST_DUE↔CANCELED↔EXPIRED). **Privacy:** **no card data stored** (Stripe); minimal billing PII.

## 2.12 NOTIFICATION

### Notification / NotificationPreference / DeliveryLog
- **Purpose:** actionable, deep-linked messages + prefs + delivery record. **Owner:** Notification. **Relationships:** *–1 User; references source event. **Lifecycle:** created→sent→read; capped. **Privacy:** private; transactional vs behavioral separated.

## 2.13 GRAPH, ANALYTICS, ADMIN, ENTERPRISE, EVENTS

### GraphNode / GraphEdge (the Skill & Workflow Graph — see Part 4)
- **Purpose:** the moat substrate (skills/dimensions/workflows/outcomes + edges). **Owner:** Graph. **Relationships:** built from **consented, anonymized** projections. **Privacy:** anonymized; consent-gated, fail-closed (DA-4).

### Warehouse read models / MetricDefinition (Analytics)
- **Purpose:** funnel/cohort/validity read models + versioned metric defs. **Owner:** Analytics. **Source:** the event stream only (never transactional DBs, DA-1). **Privacy:** aggregated; k-anonymity for org [W3].

### AuditLog — IMMUTABLE
- **Purpose:** tamper-evident record of privileged actions (score corrections, impersonation, deletions, config, consent, role grants). **Owner:** Admin/Ops. **Lifecycle:** **append-only, WORM, hash-chained** (DA-2/DA-7). **Privacy:** internal; long retention.

### Organization / Membership / Team [W3] (the brief's "Organization")
- **Purpose:** enterprise structure. **Owner:** Enterprise. **Relationships:** Org 1–* Membership (*–1 User) → Team; org-scoped consent. **Lifecycle:** provision→deprovision (personal data portable). **Privacy:** tenant-isolated; k-anonymous rollups; never cross-org.

### Event (Domain/Integration/Audit/Analytics) — IMMUTABLE (the brief's "Event")
- **Purpose:** the append-only event log = the connective tissue + replay substrate (Part 5). **Owner:** producing domain (via outbox). **Lifecycle:** append-only. **Versioning:** schema-versioned (Published Language). **Privacy:** payloads minimized; PII-careful.

## 2.14 Entity → owner → mutability quick map

| Entity | Owner domain | Mutability |
|---|---|---|
| User, Session, ConsentRecord | Identity/Users | mutable / append(consent) |
| Profile, Settings | Users | mutable |
| Assessment, Response | Assessment | mutable(session)/append |
| **EvidenceEvent, Snapshot** | **Readiness Engine** | **immutable** |
| ReadinessScore, Subscore | Readiness Engine | derived (mutable view) |
| Dimension, Level, ModelVersion | Readiness Engine | reference(versioned) |
| Workflow, Challenge, ItemBank | Catalog / Admin | reference(versioned) |
| ChallengeAttempt, Project, Artifact, Transformation | Work | mutable / version-immutable |
| Mission, Streak | Learning | mutable |
| Roadmap, RoadmapItem, Recommendation | Roadmap / Graph | mutable |
| MentorThread, Message | Mentor | mutable/append |
| Prompt, AIRun, Embedding | AI Gateway | reference / append |
| Pod, Post, Feedback | Community | mutable |
| Portfolio | Portfolio | mutable(config) |
| Certification | Certification | immutable-once-issued |
| Subscription, Entitlement | Billing | mutable |
| Notification | Notification | mutable |
| GraphNode, GraphEdge | Graph | mutable(consented) |
| **AuditLog** | Admin/Ops | **immutable** |
| Organization, Membership | Enterprise | mutable |
| **Event log** | producer | **immutable** |

---

# PART 3 — RELATIONSHIP ARCHITECTURE

> The relationship graph across the model. Cross-domain relationships are **by reference (id) + contract**, never by shared foreign keys across owners (DA-1/DA-9).

## 3.1 Core ER map (conceptual, cardinality only)

```
User 1─1 Profile 1─1 ReadinessScore 1─* Subscore *─1 Dimension
Profile 1─* ReadinessSnapshot(append)          ← Score DNA / North Star basis
Profile 1─* Assessment 1─* AssessmentResponse
Profile 1─* ChallengeAttempt *─1 WorkflowChallenge *─1 Workflow
ChallengeAttempt 1─1 Artifact 1─* ArtifactVersion(immutable)
ChallengeAttempt 1─* Review        WorkflowTransformation *─1 Profile (refs before/after versions)
Profile 1─* Project 1─* Artifact   Profile 1─1 Roadmap 1─* RoadmapItem →(Challenge|Project)
Profile 1─* MentorThread 1─* MentorMessage
Profile 1─* PodMembership *─1 Pod 1─* PodPost 1─* PodFeedback   (PodPost *─1 Artifact)
Profile 1─1 Portfolio *─* Artifact(curated, pinned version)
User 1─* ConsentRecord   User 1─* Subscription   User 1─* Notification
Profile ──(consented, anonymized)──▶ GraphNode/GraphEdge
[W3] Organization 1─* Membership *─1 User ; Organization 1─* Team
ALL domains ──emit──▶ Event log(append) ──▶ Analytics read models
```

## 3.2 Relationship type catalog

| Type | Examples | Notes |
|---|---|---|
| **One-to-one** | User–Profile, Profile–ReadinessScore, Profile–Roadmap | strict single ownership |
| **One-to-many** | Profile–Snapshot, Attempt–Review, Pod–Post, Roadmap–Item | the dominant pattern |
| **Many-to-many** | Portfolio–Artifact (curated), Workflow–Dimension (tags), Membership (User–Org) | via association records |
| **Hierarchies** | Organization→Team→Member; Dimension→Skill(Graph); Taxonomy tree | tree/adjacency |
| **Inheritance** | Event → {Domain, Integration, Audit, Analytics} event; EvidenceEvent by source-type | conceptual specialization, not table inheritance |
| **Aggregation** | Roadmap aggregates RoadmapItems; Project aggregates Artifacts | whole references parts (parts can exist independently) |
| **Composition** | ChallengeAttempt composes ArtifactVersions; Snapshot composes evidence lineage | parts die with the whole |
| **Cross-domain reference** | Portfolio→Artifact id; RoadmapItem→Challenge id; Post→Artifact id | **id + read model**, never shared FK (DA-9) |

## 3.3 Cross-domain references (how domains relate without coupling)
```
Domain A needs Domain B's data:
  ✓ store B's ID + read via B's query API / a materialized read model
  ✓ react to B's events to keep a local projection fresh
  ✗ NEVER a foreign key into B's tables / NEVER a direct DB read (DA-1)
Example: Portfolio stores artifact_ids; reads previews via Work's read model; reacts to ArtifactFinalized.
```

## 3.4 Identity resolution
| Concern | Rule |
|---|---|
| Canonical id | every entity has a stable, globally-unique id (owner-issued) |
| User identity | one User per verified identity; OAuth collisions → explicit link (never silent merge) |
| Cross-domain join | by id via read models/events; no cross-owner JOINs |
| Deduplication | natural-key dedup (e.g., identical artifact hash, duplicate submissions) |
| Enterprise [W3] | a person may have personal + org membership; personal identity remains canonical + portable |

## 3.5 Relationship integrity (without cross-domain FKs)
```
Within a domain: standard referential integrity (owned data).
Across domains: EVENTUAL integrity via events + reconciliation:
  • orphan detection (referenced id no longer exists) → soft-handle (e.g., portfolio hides a deleted artifact)
  • deletion cascades propagate via events (AccountDeleted → each owner cleans up)
  • sagas + compensation for multi-domain consistency (BE §14.4)
Immutability helps: append-only logs never dangle; snapshots reference immutable evidence ids.
```

## 3.6 Relationship laws
1. One writer per entity; cross-domain via id + contract, never shared FKs.
2. Composition dies with its whole; aggregation references independent parts.
3. Cross-domain integrity is eventual (events + reconciliation + sagas).
4. Identity is canonical, stable, and portable (esp. under enterprise).
5. The Graph is a *projection* of relationships, consent-gated — not the operational store.

---

# PART 4 — GRAPH DATA ARCHITECTURE

> The **Skill & Workflow Graph** is the moat substrate (Bible P7; AI §4.5). It is a *projection* built from consented, anonymized signals — never the operational store, never identifiable without consent (DA-4).

## 4.1 What the Graph is (and isn't)
```
IS:   a consented, anonymized knowledge structure of how professionals + AI do real work —
      which skills, which workflows, which transformations, and what correlates with readiness gains.
ISN'T: a store of identifiable user data · a second source of truth for scores · an operational DB.
Purpose: power recommendations, sequencing, benchmarking, and better measurement over time.
```

## 4.2 Node types

| Node | Represents | Example |
|---|---|---|
| **Dimension** | one of the 8 readiness dimensions | "AI-assisted analysis" |
| **Skill** | a sub-capability under a dimension | "prompt decomposition" |
| **Workflow** | a real work process | "PRD review with AI" |
| **Challenge** | a curated practice unit | "redesign your standup notes" |
| **Artifact-pattern** | an anonymized pattern of work (not a user's artifact) | "structured review rubric usage" |
| **Outcome** | a measured result | "review time −34%" |
| **Tool** | an AI tool/technique | "chain-of-thought prompting" |
| **Role** | profession context | PM / DEV / MKT |
| **Cohort** | anonymized population segment | "senior PMs" (k-anonymous) |

## 4.3 Edge types (relationships + weights)

| Edge | From → To | Meaning | Weight = |
|---|---|---|---|
| `DEVELOPS` | Workflow/Challenge → Skill/Dimension | practicing this builds that | strength of capability lift |
| `REQUIRES` | Skill → Skill (prereq) | sequencing/prerequisite | dependency strength |
| `IMPROVES` | Transformation-pattern → Outcome | this change yields that result | measured effect size |
| `CORRELATES_WITH` | Skill ↔ Outcome | association with readiness gain | correlation strength |
| `ADOPTED_BY` | Workflow → Role/Cohort | who uses this workflow | adoption count (anonymized) |
| `PART_OF` | Skill → Dimension | taxonomy composition | — |
| `SIMILAR_TO` | Node ↔ Node (embedding) | semantic similarity | cosine similarity |
| `PROGRESSES_TO` | Level/Skill → next | learning progression | transition likelihood |

## 4.4 Relationship weights (how edges earn strength)
```
weight = f( evidence volume, measured effect size, confidence, recency, consent scope )
 • strengthened by: more consented observations, larger verified transformations, recent activity
 • decayed by: staleness (temporal decay), low confidence, sparse evidence
 • never from a single user or a single event (triangulation, like the score) — anti-gaming
Weights carry uncertainty; recommendations expose confidence (explainability, §4.9).
```

## 4.5 Inference (what the Graph derives)
| Inference | From | Used for |
|---|---|---|
| Prerequisite ordering | REQUIRES edges | roadmap sequencing |
| High-leverage next step | DEVELOPS × current gaps × effect size | next-best recommendation |
| Workflow efficacy | IMPROVES/CORRELATES aggregated | which workflows actually work |
| Population benchmarks | anonymized cohort rollups | context (k-anonymous) |
| Emerging patterns | new high-adoption/high-effect nodes | curation signals, trend detection |

## 4.6 Traversal strategies
```
Recommendation:   start at user's weakest/least-certain Dimension → DEVELOPS edges (ranked by effect×fit)
Sequencing:       topological over REQUIRES (respect prerequisites)
Similarity:       ANN over embeddings (SIMILAR_TO) for "workflows like this"
Efficacy:         aggregate IMPROVES/CORRELATES for a workflow across consented population
Bounded:          traversals are depth/breadth-bounded + cached (performance, Part 11)
```

## 4.7 Recommendation logic (Graph → Roadmap)
```
inputs: user subscores + CI + goals (from Engine/Profile — NOT stored in Graph)
   ▼
Graph: for weak/least-certain dimensions → candidate Workflows/Challenges via DEVELOPS,
       ranked by (expected effect × fit × prerequisite-readiness × recency), prerequisite-ordered
   ▼
output: ranked Recommendations + rationale + expected Δ → Roadmap domain (AI §, Engine §12)
Rule: the Graph recommends; the Engine owns the score; Roadmap owns the plan. Separation preserved.
```

## 4.8 Consent boundaries (the hard line)
```
PROJECTION IN:  only consent(b) signals → anonymized → Graph (fail-closed on any doubt, DA-4)
IDENTITY OUT:   the Graph holds NO identifiable user data; nodes are patterns/cohorts, not people
REVOCATION:     future projection halts immediately; already-anonymized non-personal aggregates remain (disclosed)
K-ANONYMITY:    cohort nodes/edges suppressed below k members
CONFIDENTIAL:   process-only artifacts NEVER project (DA-5)
```

## 4.9 Explainability (why the Graph recommended X)
Every Graph-derived recommendation is **explainable**: which dimension it targets, which edge/effect justified it, expected Δ, and confidence — surfaced to the user ("Why this?") and auditable (AI §; Engine §12.3). No black-box recommendations.

## 4.10 Graph evolution (MVP → scale)
```
MVP:  adjacency + pgvector in Postgres (seed Graph; batch projection)
W2:   dedicated graph DB + vector store; incremental projection; richer inference
W3+:  population-scale benchmarking; enterprise-local subgraphs (isolated)
Vision: the living map of how the world does AI-augmented work (Part 13)
```

## 4.11 Graph laws
1. The Graph is a consented, anonymized projection — never a source of truth for scores.
2. No identifiable data without consent; fail-closed; k-anonymous cohorts.
3. Edge weights come from triangulated evidence, never a single source (anti-gaming).
4. Every recommendation is explainable + confidence-bearing.
5. The Graph recommends; the Engine scores; Roadmap plans — separation preserved.

---

# PART 5 — EVENT ARCHITECTURE

> Capability is event-sourced; the broader system is event-driven. This part defines the data view of events (the catalog is Arch §4; engineering is BE §7). Events are **immutable, append-only, replayable** (DA-2).

## 5.1 Event-sourcing philosophy
```
The EvidenceEvent + Snapshot stores ARE the source of truth for capability:
  evidence (facts) → [Engine reduces] → snapshots (derived state) → current score (view)
Replaying evidence rebuilds every score deterministically (reproducibility, DA-3/DA-10).
Elsewhere (product state) we are event-DRIVEN (state + outbox events), not fully event-sourced —
  event-sourcing is reserved where audit/replay/reproducibility are load-bearing (score, audit).
```

## 5.2 Event classes

| Class | Purpose | Store | Retention |
|---|---|---|---|
| **Domain events** | something happened in a domain (rich, internal) | domain outbox → log | operational |
| **Integration events** | stable, versioned cross-domain contracts (Published Language) | bus/log | operational |
| **Evidence events** | capability signals (the sourced truth) | append-only EvidenceEvent store | long / anonymized on deletion |
| **Audit events** | privileged actions (WORM, hash-chained) | AuditLog | long (compliance) |
| **Analytics events** | product telemetry (funnel/behavior) | stream → warehouse | tiered |

## 5.3 Event data shape (conceptual, not schema)
```
{ event_id, type, version, key(profile_id), timestamp, producer, payload(minimized), lineage/cause }
- event_id: idempotency + dedup     - version: schema evolution (Published Language)
- key: partition/order per user      - lineage: cause chain (for score DNA / audit)
PII in payloads is minimized; sensitive bodies live in owned stores, referenced by id.
```

## 5.4 Replay
```
Recovery / audit / model re-run:
  read EvidenceEvent store (append-only, ordered per user) → re-reduce → identical snapshots
Use cases: disaster recovery, new model version backtest, dispute/appeal (Score DNA), analytics rebuild.
Replay is a first-class capability, not an emergency hack (DA-10).
```

## 5.5 Snapshots
```
Snapshot = materialized capability state at time t (composite, subscores, CI, level, model_version, lineage).
- append-only, immutable; North Star computed from the series (Engine §8.9)
- also a replay optimization: rebuild from last snapshot + subsequent evidence (not from zero)
```

## 5.6 Idempotency, ordering, consistency (data view)
| Property | Rule |
|---|---|
| Idempotency | dedup by event_id at every consumer/projection (DA-2 safe under at-least-once) |
| Ordering | per-`profile_id` partition ordering; **ScoreUpdated strictly ordered** (no stale overwrite) |
| Consistency | strong within an aggregate; eventual across domains (events + reconciliation) |
| Exactly-once effect | achieved via at-least-once delivery + idempotent projection (not broker magic) |

## 5.7 Event → read-model projection (CQRS)
```
event log ─▶ projectors ─▶ READ MODELS (denormalized, purpose-built):
  readiness display · roadmap · today-doc · public portfolio · analytics cubes · search docs
Read models are rebuildable projections (throwaway); the event/owned stores are truth.
```

## 5.8 Event laws
1. Evidence/audit events are append-only, immutable, replayable.
2. Every event is idempotent (event_id) and ordered per user.
3. Scores/read-models are projections; the log + owned stores are truth.
4. Payloads are minimized; sensitive data referenced by id, not embedded.
5. Replay is a designed capability (recovery, audit, backtest), not a workaround.

---

# PART 6 — STORAGE ARCHITECTURE

> Why each storage technology exists, what lives there, and the extraction path. Consistent with Arch §9 / BE §2 (Postgres-first → extract specialized stores on measured need).

## 6.1 Storage map

```
                          ┌──────────────── OWNED TRANSACTIONAL (per domain) ────────────────┐
   RELATIONAL (Postgres)  │ current state: User/Profile/Attempt/Roadmap/Pod/Subscription…    │
                          │ + JSONB (flexible) + FTS (MVP search) + pgvector (MVP RAG)        │
                          └───────────────────────────────┬──────────────────────────────────┘
   APPEND STORES (Postgres→dedicated) │ EvidenceEvent · ReadinessSnapshot · AuditLog · Event log (immutable)
   OBJECT (S3)                        │ Artifact blobs + versions · exports · generated files
   CACHE (Redis)                      │ sessions · readiness display · roadmap · streak · flags · AI cache
   VECTOR (pgvector→dedicated [W2])   │ embeddings for RAG + Graph similarity
   GRAPH (PG adjacency→graph DB [W2]) │ Skill & Workflow Graph
   SEARCH (PG FTS→OpenSearch [W2])    │ catalog/artifact/pod search indexes (projections)
   WAREHOUSE (columnar OLAP)          │ analytics/validity read models (from events)
   COLD (S3 Glacier-class)            │ archives, old exports, aged logs
```

## 6.2 Why each store exists

| Store | Why it exists | What lives there | Extract when |
|---|---|---|---|
| **Relational (Postgres)** | transactions, integrity, relationships; one engine covers MVP (relational+JSON+FTS+vector+append) — fewest systems for a small team | current-state entities | — (the backbone) |
| **Append stores** | immutable truth + replay + audit (DA-2/DA-10) | evidence, snapshots, audit, event log | dedicated log/store at high volume |
| **Object (S3)** | cheap, durable (11 nines), versioned, signed-URL access for confidential blobs | artifact bodies, exports | — |
| **Cache (Redis)** | sub-15-min Loop needs instant reads (P7) | hot read models, sessions, rate-limits | cluster at scale |
| **Vector** | semantic retrieval (RAG) + Graph similarity | embeddings | ANN volume outgrows pgvector (W2) |
| **Graph DB** | efficient traversal of the moat substrate | nodes/edges | traversal latency at volume (W2) |
| **Search index** | fast full-text/faceted/hybrid search | denormalized search docs | global search ships (W2) |
| **Warehouse** | analytics off the transactional path (DA-1) | cubes, funnels, validity | dedicated OLAP as analytics grow |
| **Cold** | cheap long-term retention/compliance | archives | — |

## 6.3 Storage decision tree (where does a new dataset live?)
```
Is it the immutable truth of capability/audit? ─▶ APPEND store (event/snapshot/audit)
Is it a large binary/artifact? ────────────────▶ OBJECT (S3) + metadata in relational
Is it transactional current state w/ relationships? ─▶ RELATIONAL (owned by one domain)
Is it a semantic-similarity need? ──────────────▶ VECTOR
Is it network/traversal (skills/workflows)? ────▶ GRAPH (consented projection)
Is it text/faceted discovery? ──────────────────▶ SEARCH index (projection)
Is it aggregate analytics? ─────────────────────▶ WAREHOUSE (from events)
Is it hot + ephemeral read? ────────────────────▶ CACHE
Rule: specialized stores hold PROJECTIONS/derivatives; the owned + append stores hold TRUTH.
```

## 6.4 Backups & retention
| Concern | Design |
|---|---|
| Backups | daily + PITR (WAL archiving); append stores replicated; tested restore drills (game-days) |
| Durability | S3 11-nines; cross-region replication for critical (evidence/snapshots/audit) |
| Retention | typed per data class: evidence/audit long; analytics tiered; exports expire; PII minimized |
| Deletion | soft→grace→hard/anonymize; immutable logs anonymized-but-retained where required (DA-8) |
| Cold tiering | age-based lifecycle to cold storage; retrievable per compliance |

## 6.5 Storage laws
1. Postgres is the backbone; specialized stores are added on measured need, holding projections.
2. Truth lives in owned + append stores; caches/search/vector/warehouse are rebuildable.
3. Blobs in object storage; metadata in relational; never large bytes in the DB.
4. Immutable stores replicated + backed up + restore-tested.
5. Retention is typed and enforced; deletion anonymizes immutable logs.

---

# PART 7 — DATA FLOW ARCHITECTURE

> How data moves through its life. Every flow respects ownership (DA-1), consent (DA-4), and immutability (DA-2).

## 7.1 The canonical write flow (real work → readiness)
```
CREATE (user brings artifact) ─▶ VALIDATE (type/size/schema; confidential flag)
 ─▶ TRANSFORM (user + AI, provenance captured) ─▶ store Artifact version (immutable) in S3 + metadata
 ─▶ Evidence proposal ─▶ INTEGRITY screen (g_e) ─▶ EvidenceEvent (append, truth)
 ─▶ Engine reduces ─▶ Snapshot (append) + Score (projection) ─▶ ScoreUpdated event
 ─▶ SYNC projections: readiness display, roadmap, portfolio-eligible, analytics
 ─▶ (consent b) PROJECT anonymized signal ─▶ Graph
```

## 7.2 Flow stages (universal)

| Stage | What happens | Guarantees |
|---|---|---|
| **Creation** | entity created by its owner; id issued | validated; owner-only write |
| **Validation** | edge (shape) + domain (invariants) | defense in depth (BE §5.5) |
| **Transformation** | enrichment, provenance, derivation | attribution captured; AI-labeled |
| **Synchronization** | events → read models/projections (CQRS) | eventual, idempotent (DA-2) |
| **AI enrichment** | embeddings, reviews, evidence proposals | consented; Gateway-mediated; never writes score |
| **Archival** | soft-archive aged/inactive data | recoverable window |
| **Deletion** | soft→grace→hard/anonymize | cascades via events; logs anonymized |
| **Recovery** | replay evidence / restore backups | deterministic rebuild (DA-10) |

## 7.3 Streaming vs batch
| Mode | Used for |
|---|---|
| **Streaming (real-time)** | evidence ingestion, score updates, notifications, Mentor tokens, analytics event spine |
| **Batch** | embeddings (re-embed), Graph projection, analytics ETL, decay recompute, weekly reports, cold tiering |
Rule: user-perceptible capability updates stream; heavy/derivable work batches (cost + latency).

## 7.4 AI enrichment flow (data view)
```
consented content ─▶ AI Gateway ─▶ {embedding → vector store} · {review → evidence proposal} · {summary → memory}
 - embeddings: only consented content; versioned; batch
 - evidence proposals: → Integrity → Engine (never a score, AX-1)
 - memory summaries: scoped, consent-governed
```

## 7.5 Deletion & recovery flow
```
DELETE:  request ─▶ DELETION_REQUESTED (grace, reversible) ─▶ hard delete/anonymize identifiable data
         ─▶ cascade via AccountDeleted event to every owner ─▶ immutable logs anonymized (lineage kept)
         ─▶ Graph: future projection halts; anonymized aggregates remain (disclosed)
RECOVER: within grace → restore; disaster → PITR restore + evidence replay → deterministic state
```

## 7.6 Data flow laws
1. Owners create; projections sync via events; analytics/Graph never read owned DBs directly.
2. Validate at edge and in the domain; capture provenance during transformation.
3. Stream user-perceptible updates; batch heavy/derivable work.
4. AI enrichment is consented, Gateway-mediated, and never writes scores.
5. Deletion cascades and anonymizes; recovery is deterministic replay/restore.

---

# PART 8 — SEARCH ARCHITECTURE

> Search reads **projections built from events**, never owner DBs (DA-1). Phased: Postgres FTS (MVP, internal) → OpenSearch + vector hybrid (W2, global). Extends Arch §3.6 / BE §10.

## 8.1 Search types & phasing
| Type | Use | Engine | Wave |
|---|---|---|---|
| Full-text | catalog, artifacts (permissioned), pods | PG FTS → OpenSearch | MVP internal → W2 |
| Semantic (vector) | KB retrieval (RAG), workflow similarity | pgvector → dedicated | MVP (RAG) |
| Hybrid | blend lexical + semantic for relevance | OpenSearch + vector | W2 |
| Faceted | catalog by profession/dimension/level/depth | index facets | MVP |
| Personalized | ranked by profile/goals/readiness | re-rank layer | W2 |

## 8.2 Indexing pipeline
```
domain event (WorkflowPublished, ArtifactFinalized[+consent], PodPostCreated…)
  ─▶ indexer projector ─▶ build search doc { text, facets, VISIBILITY/CONSENT tags, embedding }
  ─▶ write to search store
Permission-aware: every doc carries visibility tags; queries filter by requester scope (never leak private work).
Rebuildable: indexes are projections (throwaway), reconstructable from events.
```

## 8.3 Ranking & personalization
```
score = relevance(lexical + semantic) × recency × quality(curation/adoption) × personal-fit(profile/goals)
Personalization scoped to the requester; NEVER surfaces another user's private/confidential artifact.
Recommendations (roadmap/next-best) come from the GRAPH, not the text index (separation, §4.7).
```

## 8.4 Freshness & indexing strategy
| Concern | Design |
|---|---|
| Freshness | event-driven near-real-time indexing; catalog/KB fast; heavy re-embed batched |
| Consistency | index is eventually consistent; owned store is truth |
| Autocomplete [W2] | prefix/edge-ngram index |
| Rebuild | full rebuild from events on schema/relevance change |

## 8.5 Search laws
1. Search indexes are permission-tagged projections; results respect requester scope.
2. Recommendations come from the Graph, not the search index.
3. Vector search powers RAG grounding, consent-gated.
4. Indexes are rebuildable from events; owned stores are truth.
5. Phase in OpenSearch/hybrid only when global search ships (avoid premature systems).

---

# PART 9 — ANALYTICS ARCHITECTURE

> Analytics reads the **canonical event stream only** (DA-1; BR-090) — never transactional DBs. It powers product, learning, readiness-validity, and business insight — with honesty over vanity (Bible Gate 4).

## 9.1 Analytics data flow
```
domain/analytics events ─▶ stream ingest ─▶ WAREHOUSE (raw) ─▶ transforms (dbt-style) ─▶ READ MODELS
                                                              └─▶ validity/fairness jobs (DIF, drift) ─▶ Validity Console
Dashboards render ONLY from warehouse read models — never by querying owned DBs (single source of truth).
```

## 9.2 Analytics layers

| Layer | Question | Examples |
|---|---|---|
| **Operational** | is the system healthy? | latency, error rate, queue lag, DLQ, uptime |
| **Product** | is the Loop working? | funnel, **activation**, DAU-of-activated, retention, streaks |
| **Learning** | are people improving? | challenge completion, transformation depth, roadmap adherence |
| **Readiness / validity** ★ | is the score honest + valid? | **score↔outcome, drift, DIF, integrity FP** (Validity Console) |
| **Business** | is the company healthy? | conversion, LTV, churn, plan mix, AI cost/user |
| **Executive** | the north stars | **North Star Δreadiness**, activation, retention, moat growth (Graph size/quality) |

## 9.3 The North Star (data definition)
```
North Star = Δreadiness over 90 days, weighted by verified WorkflowTransformations × depth
Computed FROM the append-only Snapshot series (not the live score) — honest, reproducible (Engine §8.9).
The single metric that means "we made someone measurably more capable."
```

## 9.4 Learning & readiness analytics (the differentiated layer)
| Metric | Meaning |
|---|---|
| Uplift per dimension | where users grow most/least |
| Transformation depth | shallow vs deep real-work change (North Star weight) |
| Workflow efficacy | which workflows actually raise readiness (Graph-informed) |
| Confidence health | share of provisional vs established scores |
| Validity signals | score↔outcome correlation, DIF, drift (the trust of the moat) |

## 9.5 Data lineage
```
Every metric traces to its events; every score traces to its evidence (Score DNA); every dashboard
declares its source read model + metric-definition version. No number without a provenance. (DA-7)
```

## 9.6 KPIs (the canonical set)
| KPI | Layer | Guardrail |
|---|---|---|
| Activation rate | product | the #1 MVP metric (Bible §15.2) |
| North Star Δreadiness | executive | honesty (from snapshots) |
| DAU-of-activated, retention | product | not raw DAU (vanity) |
| Score validity (↔outcome, DIF) | readiness | the moat's trust |
| Conversion / churn / AI cost-per-user | business | sustainability |
| Graph size × quality | executive | moat growth |
Rule: every KPI maps to real value (Gate 4); no vanity metrics; definitions versioned (DA-9).

## 9.7 Analytics laws
1. Analytics reads events/warehouse only — never owned transactional DBs.
2. The North Star is computed from immutable snapshots (honest, reproducible).
3. Every metric is lineage-traceable with a versioned definition.
4. The Validity Console is a first-class analytics surface (the moat's trust).
5. No vanity metrics; every KPI maps to real value.

---

# PART 10 — DATA SECURITY

> Data-layer security (extends Arch §7 / BE §11). Least privilege, encryption, consent, isolation — by construction.

## 10.1 Encryption
| State | Design |
|---|---|
| In transit | TLS 1.2+; internal mTLS at scale |
| At rest | AES-256 (KMS) for all stores; envelope encryption for artifacts |
| Field-level | secrets, MFA, tokens additionally encrypted |
| Keys | KMS-managed, rotated; per-service scoping |
| Payments | no card data stored (Stripe) |

## 10.2 Access control & least privilege
```
Data access = authenticated + authorized (PDP) + object-scoped (owner/consent/share/org).
Services access ONLY their owned stores; cross-domain via contracts (DA-1).
No human or service has standing access to raw user artifacts beyond need; access is logged.
```

## 10.3 Row-level security & tenant isolation
| Concern | Design |
|---|---|
| Row-level | queries are scoped by owner/consent/org at the data-access layer (a user sees only their rows) |
| Tenant isolation [W3] | per-org logical isolation → strong partitioning; **never cross-org** (enforced at data + PDP) |
| Confidential | private-by-default artifacts; process-only mode (DA-5) |
| Public surfaces | only explicitly published data (portfolio) is world-readable |

## 10.4 PII handling & masking
| Control | Design |
|---|---|
| Minimization | collect the least; progressive profiling |
| Detection/scrub | PII/secret detection at AI + log boundaries; EXIF strip on images |
| Masking | PII masked in analytics/warehouse; internal tools see least-needed |
| Anonymization | Graph + analytics use anonymized/aggregated data; deletion anonymizes logs |

## 10.5 Consent management (the data spine)
```
ConsentRecord (append-only, versioned) is the authority for what data may be processed/projected.
Every Graph write + analytics-identifiable use checks consent, FAIL-CLOSED (DA-4).
Revocation halts future use immediately; material policy change → re-consent.
Provable per user/version/scope (audit trail).
```

## 10.6 Compliance & auditability
| Area | Posture |
|---|---|
| GDPR / DPDP | export, delete, consent, DPA [W3], residency options [W3] |
| Retention | typed per class; auto-purge/anonymize; audit retained long |
| Auditability | immutable, hash-chained AuditLog; consent trail; Score DNA lineage (DA-7/DA-10) |
| Fairness | DIF/adverse-impact on scoring data (Validity Console) |

## 10.7 Data security laws
1. Encrypt everywhere; scope keys and access per service (least privilege).
2. Row-level + tenant isolation; never cross-org; confidential by default.
3. Consent is the append-only authority; Graph/identifiable use is fail-closed.
4. PII minimized, masked, anonymized; deletion honored end-to-end.
5. Every privileged data action is audited and lineage-traceable.

---

# PART 11 — SCALABILITY

> The data layer scales by partitioning, replication, and extraction — not redesign (invariants hold at every scale). Extends Arch Part 8 / BE §15.

## 11.1 Scaling levers by stage

| Stage | Relational | Append/Event | Cache | Graph/Vector/Search | Analytics |
|---|---|---|---|---|---|
| **1K–100K** | primary + read replicas; pooling; begin partitioning hot tables | append tables in PG; outbox→queue | Redis | pgvector / PG adjacency / PG FTS | warehouse ETL |
| **1M** | partition big tables (by profile/date); dedicated OLAP | **Kafka** evidence stream; partitioned event log | Redis Cluster + read-model materialization | dedicated vector + graph + OpenSearch | streaming ETL |
| **10M** | **shard** by tenant/profile; per-region primaries | partitioned broker topics; tiered retention; replay at scale | multi-region cache | distributed graph/ANN | regional warehouses |

## 11.2 Partitioning & sharding
```
Partition (within a store):   large/append tables by profile_id and/or time (evidence, snapshots, events, notifications)
Shard (across stores):        by tenant (enterprise) / profile at 10M; per-region primaries
Key choice: profile_id is the natural partition key (per-user ordering already required for scores)
Append stores partition cleanly by time → cheap pruning/tiering.
```

## 11.3 Replication & read/write separation
| Concern | Design |
|---|---|
| Replication | primary + read replicas; async cross-region for non-critical |
| Read/write split | writes → primary; reads → replicas/read-models/cache |
| Score reads | served from cache/read-model; **writes stay home-region, strictly ordered per user** |
| Lag handling | read-your-writes for critical paths (route to primary when needed) |

## 11.4 Data locality & regional deployment [W3+]
```
Enterprise/DPA may require region residency:
  route a tenant's data to a region; keep SCORE writes home-region + ordered;
  regionalize reads (eventual) for non-critical; audit residency.
```

## 11.5 Multi-tenancy [W3]
| Concern | Design |
|---|---|
| Isolation | logical (shared) → strong partitioning per tenant; never cross-org (DA + PDP) |
| Portability | personal data remains the user's on deprovision |
| k-anonymity | org rollups suppressed below k |
| Noisy-neighbor | per-tenant quotas/limits |

## 11.6 High availability & disaster recovery
| Metric | Target (NFR-R) | Mechanism |
|---|---|---|
| Availability | ≥99.9% core | multi-AZ; replicas; failover |
| RPO | ≤24h (tighter for score/evidence) | WAL/PITR; replicated append stores |
| RTO | ≤4h | warm standby; IaC; tested restores |
| Score recovery | full | **replay EvidenceEvent store** (DA-10) |
| Durability | 11 nines (critical) | S3 + cross-region replication |

## 11.7 Cost at scale (data)
Tiered storage (hot→cold); partition pruning; archive/expire; sample high-volume analytics; the append stores are cheap to tier by time. AI/embedding cost governed at the Gateway (AI §9.4).

## 11.8 Scalability invariants (never change)
One owner per entity · append-only evidence/snapshots/audit · consent-gated Graph · reproducible scoring · per-user score ordering. Correctness, not performance — true at 1K and 10M.

## 11.9 Scaling decision tree
```
Data pressure?
├─ read-bound?  → replicas → cache → materialize read model → partition
├─ write-bound? → partition by profile/time → dedicated append store → shard by tenant
├─ traversal-bound (Graph)? → dedicated graph DB + ANN
├─ search-bound? → OpenSearch + hybrid
└─ analytics-bound? → dedicated OLAP / streaming ETL / regional warehouses
Always: keep TRUTH in owned+append stores; scale PROJECTIONS freely.
```

---

# PART 12 — DATA QUALITY

> Trustworthy data is the product (the score, the moat). Quality is enforced at boundaries, monitored continuously, and governed by contracts.

## 12.1 Validation & constraints
| Layer | Enforces |
|---|---|
| Edge (DTO) | shape, types, required, size/format (reject early) |
| Domain (invariants) | always-true business rules in entities/VOs (defense in depth) |
| Store (owned) | referential integrity within a domain; uniqueness (handle, email); check constraints |
| Cross-domain | reconciliation (no cross-owner FKs) — eventual integrity via events |
Rule: the domain never trusts the edge; invariants re-checked in the model (BE §5.5).

## 12.2 Consistency & completeness
| Property | Approach |
|---|---|
| Consistency | strong within aggregate; eventual across domains (events + reconciliation) |
| Completeness | required fields enforced; missing evidence → **wider CI, never imputed** (Engine §8.7) |
| Correctness | scores reproducible from evidence; validity monitored (Console) |
| Timeliness | freshness SLAs per data class (readiness live; Graph batched) |

## 12.3 Deduplication
```
Users:      one per verified identity; OAuth collision → explicit link (no silent merge)
Artifacts:  content-hash dedup; duplicate submissions don't double-count evidence
Events:     event_id idempotency at every consumer (DA-2)
Graph:      node/edge merge by canonical key; weights aggregate, not duplicate
```

## 12.4 Observability & monitoring (data)
| Signal | Watch |
|---|---|
| Freshness | projection lag, replica lag, indexing lag |
| Volume | anomalies in event/evidence rates (spikes/drops) |
| Integrity | orphan references, failed reconciliations, DLQ depth |
| Validity | score↔outcome drift, DIF, integrity FP (Console) |
| Completeness | null-rate, missing-evidence-rate per dimension |
| Lineage | every derived value traceable (DA-7) |

## 12.5 Data contracts (the cross-domain guarantee)
```
Producers publish VERSIONED contracts (event/query schemas = Published Language, DA-9):
  • additive-only changes; breaking = new version + dual-publish during migration
  • CI blocks incompatible changes; consumers are tolerant (ignore unknown, default missing)
  • a contract is a PROMISE about shape + meaning + guarantees, owned by the producer
```

## 12.6 Schema evolution & versioning
| Thing | Evolution rule |
|---|---|
| Event/query contracts | additive + versioned; dual-publish on breaking (DA-9) |
| Readiness model/params | versioned; every snapshot pins version (reproducibility) |
| Reference data (Dimension/Level/Rubric/ItemBank/Taxonomy/Prompt) | versioned; consumers pin the version used |
| Owned entity shape | expand→migrate→contract; never destructive-in-one-step |
| Embeddings | versioned; re-embed on model change |
Rule: nothing that others depend on changes silently; the past stays interpretable (DA-10).

## 12.7 Data quality laws
1. Validate at edge and in the domain; enforce integrity in owned stores.
2. Missing data widens uncertainty; it is never imputed or faked.
3. Deduplicate users/artifacts/events by canonical/idempotency keys.
4. Cross-domain data moves via versioned, additive contracts.
5. Every derived value is lineage-traceable and reproducible.

---

# PART 13 — FUTURE DATA ROADMAP

> Where the data platform goes — under the same invariants (DA-1…DA-10). Everything below is **Future** unless tagged.

## 13.1 Trajectory
```
NOW ─────────────▶ W2 ──────────────▶ W3 ──────────────▶ W4+ ──────────────▶ VISION
owned + append +   dedicated graph/    enterprise data     federated + real-    the living global
Postgres-first     vector/search;       mesh; regional;     time intelligence;   map of AI-augmented
seed Graph         richer Graph         multi-tenant         digital twins        work (the moat)
```

## 13.2 Roadmap items

| Item | Wave | What | Guardrail |
|---|---|---|---|
| **Knowledge Graph evolution** | W2→ | dedicated graph DB; richer inference; population efficacy | consent-gated, anonymized, k-anonymous |
| **Enterprise data mesh** | W3 | domain-owned data products per org; self-serve org analytics | tenant isolation; never cross-org; portability |
| **Federated data** | W3+ | query across regions/tenants without centralizing raw data | residency + consent preserved |
| **Real-time intelligence** | W3+ | streaming readiness/graph updates; live benchmarks | ordered per user; cost-governed |
| **Digital twins** | Future | a consented "capability twin" of a professional (their readiness model over time) | user-owned; portable; consent-first |
| **Autonomous data systems** | W4+ | self-healing pipelines, auto-quality remediation, auto-partitioning | human-overridable; audited |
| **Cross-platform synchronization** | Future | the user's readiness/portfolio portable across their tools/work life | user-owned; consent-scoped (→ Personal AI OS, AI §11) |

## 13.3 The data north star
```
A living, consented, anonymized map of HOW THE WORLD DOES AI-AUGMENTED WORK —
the richest dataset on human+AI capability, owned-with-consent, that makes every measurement,
recommendation, and coaching moment better as it grows. This is the compounding moat. (Bible P7)
```

## 13.4 What will NOT change (even in the federated, autonomous future)
```
✓ One owner per fact (DA-1)                 ✓ Append-only truth for evidence/score/audit (DA-2)
✓ Score is a reproducible projection (DA-3)  ✓ Consent gates the Graph, fail-closed (DA-4)
✓ Confidential by default (DA-5)             ✓ Lineage for every derived fact (DA-7)
✓ Privacy + minimization by design (DA-8)    ✓ Contracts, not shared tables (DA-9)
✓ Reproducibility + auditability structural (DA-10)
Scale and sophistication grow; the constitution does not bend.
```

## 13.5 Roadmap laws
1. Every future data system inherits all ten data non-negotiables.
2. The Graph grows only from consented, anonymized signals — always.
3. Federation/regionalization preserve residency, consent, and per-user ordering.
4. Autonomy in data ops is bounded, audited, and human-overridable.
5. The user owns their capability data — portable, consent-scoped, forever.

---

## Appendix A — Data decision quick reference
```
New data?  → classify: IMMUTABLE (evidence/snapshot/audit/event) | MUTABLE (current state) | REFERENCE (versioned)
Where?     → truth in owned + append stores; projections in cache/search/vector/graph/warehouse
Who owns?  → exactly one domain (sole writer); others read via contract (event/query)
Sensitive? → private by default; consent-gated for Graph (fail-closed); PII minimized/masked/anonymized
Derived?   → must be lineage-traceable + reproducible (Score DNA / audit / event replay)
Cross-domain? → id + versioned contract, never a shared FK or direct DB read
```

## Appendix B — Traceability to the knowledge base
| Data decision | Source |
|---|---|
| Data as moat; the Graph as compounding asset | Bible P7 |
| One owner per entity; contracts not shared tables | Arch AP-7; BE §7.4 |
| Append-only evidence + immutable snapshots + replay | Arch AP-2; Engine §8.9 |
| Score is a reproducible projection; single writer | Arch AP-1/AP-8; Engine |
| Consent-gated, anonymized, fail-closed Graph | Arch AP-3; PRD-1 §11.4 |
| Confidential-by-default artifacts; process-only | Bible C14; PRD-2 FR-051 |
| Entity set, ownership, mutability | PRD-1 §15; BE §3; Arch §3.1 |
| Storage map + Postgres-first + extraction path | Arch §3/§9; BE §2 |
| Event classes, idempotency, ordering, CQRS | Arch §4; BE §7 |
| Search from projections; permission-tagged | Arch §3.6; BE §10 |
| Analytics from events only; North Star from snapshots | Arch §3.3; BE §3.16; Engine §8.9 |
| Security: encryption, RLS, tenant isolation, consent | Arch §7; BE §11 |
| Scalability: partition/shard/replicate; replay recovery | Arch Part 8; BE §15 |
| Data contracts + schema evolution | BE §7.4/§17; DA-9 |
| Structured capability memory = score/snapshots | AI §6; Engine §8.9 |
| Graph/data future → Personal AI OS | AI §11; Bible §1 |

---

### End of Data Architecture Bible v1.0

**What this document established:** the permanent blueprint for all data — a data philosophy where the consented Graph and evidence corpus are the compounding moat; the complete domain data model (every entity's purpose, owner, relationships, lifecycle, versioning, privacy) with a clear immutable/mutable/reference classification; the full relationship architecture (cross-domain by id + contract, never shared FKs); the Skill & Workflow Graph (node/edge types, weighting, inference, traversal, recommendation, consent boundaries, explainability); the event architecture (event-sourced capability, replay, snapshots, idempotency, CQRS projections); the storage map with per-technology rationale and extraction paths; data-flow, search, and analytics architectures reading only from events/projections; data security (encryption, RLS, tenant isolation, consent as the append-only authority); a 1K→10M scalability path anchored on replay-based recovery; a data-quality regime of validation, deduplication, contracts, and schema evolution; and a future roadmap toward a federated, consented, living map of AI-augmented work — all strictly consistent with the Product Bible, Readiness Engine, PRD Parts 1–2, and the Engineering, Brand, UX, Frontend, Backend, and AI Architecture Bibles.

**No SQL, schemas, Prisma, implementation, APIs, or code — this is permanent data architecture.**

**The invariants that never bend:** one owner per fact · evidence, snapshots, and audit are append-only and replayable · the score is a reproducible projection with a single writer · consent gates the Graph, fail-closed · confidential by default · every derived fact is lineage-traceable · cross-domain data moves by versioned contract · the user owns their capability data.

*This is the Data Architecture Bible for AI Foundry v1.0. Extend it; do not dilute it.*
