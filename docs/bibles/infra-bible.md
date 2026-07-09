# AI Foundry — Infrastructure & DevOps Bible

### Version 1.0 · The permanent blueprint for how AI Foundry is deployed, operated, scaled, and kept alive — from MVP to tens of millions of users

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Market Research, Competitive Analysis, Product Strategy, **Product Bible**, **Readiness Engine Research & Design**, **PRD Part 1 & 2**, **Engineering Architecture Bible v1.0**, **Brand Design System v1.0**, **UX Bible v1.0**, **Frontend Architecture Bible v1.0**, **Backend Engineering Bible v1.0**, **AI Architecture Bible v1.0**, **Data Architecture Bible v1.0**, **API Architecture & Contract Bible v1.0**. On conflict, the upstream document wins and this document is corrected.
>
> **What this is:** the complete **infrastructure & operations** specification — infrastructure philosophy, the cloud environment topology (dev→preview→staging→prod→multi-region→DR), the monorepo strategy, the local dev environment, CI/CD, every infrastructure component, networking, deployment strategy, observability, the 100→10M scaling playbook, storage, infra security, cost optimization, developer workflow, reliability engineering (SLI/SLO/error budgets), and the future roadmap.
>
> **What this is NOT (by instruction):** no implementation code, no Terraform/HCL, no Dockerfiles, no Kubernetes/Compose manifests, no shell scripts. Infrastructure is described as **shape, topology, boundaries, decisions, and rationale** — expressed through diagrams, folder trees, tables, decision trees, and matrices. IaC *modules* and pipelines are described conceptually; the actual `.tf`/`.yaml`/`Dockerfile` files are separate downstream artifacts this Bible governs.
>
> **Inherited hard invariants (non-negotiable at every scale, from upstream):**
> - **Score-write isolation** — the Readiness Engine is a separately-deployed, network-isolated service; no other workload can reach its write path (AP-1 / BE-1 / AC-1).
> - **Append-only evidence & immutable snapshots** — the evidence/snapshot stores are replicated, point-in-time-recoverable, and replay-rebuildable; history is never mutated (AP-2 / DA-2 / NFR-AU-01).
> - **Consent gates the Graph, fail-closed** — infrastructure never projects to the Graph without active consent (AP-3 / NFR-PR-01).
> - **One owner per entity** — no shared database across bounded contexts; each context owns its store (AP-7 / BE-4).
> - **Reproducible scoring** — deterministic given inputs + pinned model version; infra pins and records every model/param version (AP-8 / NFR-AU-03/05).
> - **AI never blocks the Loop** — every AI dependency has a kill-switch to a typed fallback; the Loop survives provider outages (AP-4 / NFR-R-02).
> - **Zone F is hard-isolated** — the internal console runs on a separate deployment, IdP, MFA, and network boundary (BE §3.20 / AC-9).
>
> **Citations:** `Arch §x` (Engineering Architecture), `Bible §x` (Product Bible), `Engine §x`, `PRD-1/2 §x`, `UX §x`, `FE §x` (Frontend Bible), `BE §x` (Backend Bible), `AI §x` (AI Bible), `DA §x` (Data Bible), `API §x` (API Bible).

---

## 0. Infrastructure Non-Negotiables (the operations constitution)

These sit above all 16 parts. When parts conflict, these decide.

| # | Rule | Source |
|---|---|---|
| IO-1 | **Everything is code, reviewed, and reproducible.** No click-ops; all infra is IaC (Terraform), version-controlled, peer-reviewed, and re-provisionable from zero. | Arch §5; BE §2.1 |
| IO-2 | **The Readiness Engine and Zone F are network-isolated.** Separate deployments, separate subnets, least-privilege paths; the score-write path is unreachable from the user plane. | AP-1; BE §3.20 |
| IO-3 | **Append stores are sacred.** Evidence, snapshots, audit, and the event log are replicated, PITR-protected, and replay-rebuildable; never mutated, never lightly deleted. | AP-2; NFR-AU |
| IO-4 | **Fail-closed on trust, degrade-gracefully on comfort.** Consent/entitlement infra denies on doubt; AI/non-critical deps have kill-switches to typed fallbacks. | AP-3/AP-4; API AC-5/AC-8 |
| IO-5 | **Least privilege everywhere.** Per-service IAM roles, scoped secrets, no shared credentials; LLM keys reach only the AI Gateway, Stripe only Billing. | BE §11.2 |
| IO-6 | **Immutable, versioned artifacts.** Every deploy is an immutable image/build with a pinned version; rollback is redeploying a known-good artifact, never a hot edit. | Arch §5; API §17 |
| IO-7 | **Observable & audited by default.** Every service emits traces/metrics/logs with a correlation id; every privileged action is written to an immutable audit log. | BE-8; NFR-AU-02 |
| IO-8 | **Correctness never scales away.** Scaling changes performance, not invariants; IO-1…IO-7 hold identically at 100 users and 10M. | BE §15.5 |
| IO-9 | **Cost is a first-class SLO.** AI is the dominant cost; budgets, caching, routing, and autoscaling are designed in, monitored, and alerted — never an afterthought. | BE §15.4 |
| IO-10 | **Simplicity before scale.** Managed services and a single region at MVP; extract, partition, and regionalize only on measured need — never speculatively. | Arch AP-6; BE §2.3 |

---

# PART 1 — INFRASTRUCTURE PHILOSOPHY

> The reasoning behind every operational decision. Infrastructure exists to make the sub-15-minute Loop fast, the score trustworthy, and a 4-engineer team able to run a system built for a decade.

## 1.1 The principles

| # | Principle | What it means | **Why it exists** |
|---|---|---|---|
| IP1 | **Infrastructure as Product** | the platform is a product whose customers are our own engineers; it has an SLA, a roadmap, and a UX (golden paths) | a 4-engineer MVP (Bible C12) cannot afford friction; every hour lost to infra toil is a feature not shipped |
| IP2 | **Managed-first, own-what's-differentiating** | buy commodity infra (DB, queue, CDN, email); build only the trust-critical core (scoring isolation, consent gates) | operational surface is a failure surface; a tiny team survives by not running Kafka/k8s until forced (IO-10) |
| IP3 | **Golden paths over free-for-all** | one blessed, paved way to build/test/deploy/observe a service; deviations are possible but unsupported | consistency is how a small team stays fast and how a large one stays coherent (Netflix/Google paved-road ethos) |
| IP4 | **Reproducible & immutable** | any environment rebuildable from IaC; every artifact versioned and immutable | reproducibility is the root of reliability, DR, and reproducible scoring (AP-8); "works on my machine" is banned |
| IP5 | **Reliability is designed, not bolted on** | SLOs, error budgets, timeouts, breakers, fallbacks, and DR are first-class from day one | the score is judged-upon and the Loop must never hang; resilience is a product feature (BE P7) |
| IP6 | **Security & isolation by construction** | least privilege, network segmentation, encryption, Zone F + Engine isolation, audited access | we hold confidential work and a consequential score; a breach is existential (Bible C14) |
| IP7 | **Observable by default** | every service ships with traces/metrics/logs/audit and a dashboard before it ships behind a flag | you cannot operate or trust what you cannot see (BE-8); the Validity Console is always-on |
| IP8 | **Cost-aware at every layer** | budgets, routing, caching, autoscaling, tiered storage; cost dashboards beside reliability dashboards | AI dominates spend; a great product with ruinous unit economics dies (IO-9) |
| IP9 | **Scale by extraction, not rewrite** | the topology is correct at MVP; growth is replicas → partitions → extracted services → regions | the architecture already encodes the seams (Arch §1.2); we scale the same system, never a new one |

## 1.2 Scalability (the philosophy)

```
The system is CORRECT from day one; scaling is mostly extraction, partitioning, replication.
   100 → 10M is a PLAYBOOK (Part 10), not a redesign. The invariants (IO-8) never change.
   Managed services absorb early scale; we extract a service only when its profile diverges >10×
   or it needs hard isolation/independent runtime (already true for Engine, Zone F, Python planes).
```

## 1.3 Reliability (the philosophy)

```
Availability is an SLO with an error budget, not a wish. Every dependency has a timeout + breaker
   + typed fallback. The Loop survives a slow model, a flaky provider, a lost AZ. DR is tested
   (game-days), not assumed. Scores/evidence are recoverable by replay (IO-3). Targets from NFR-R:
   ≥99.9% monthly uptime · 11-nines artifact durability · RPO ≤24h (tighter for score/evidence) · RTO ≤4h.
```

## 1.4 Developer Experience (the philosophy)

The platform's first customer is the engineer. DX is measured and defended:

| DX metric | Target | Why |
|---|---|---|
| Time-to-first-PR (new hire) | < 1 day | onboarding is a golden path, not a scavenger hunt |
| Local env up | < 30 min, one command | reproducible dev container (Part 4) |
| PR → preview env | automatic, < 10 min | every PR is testable in isolation (Part 5) |
| CI feedback (lint/type/unit) | < 10 min | fast loops keep engineers in flow |
| Deploy to prod | one click / merge, < 30 min, auto-rollback | shipping is boring and safe |
| MTTR (see a problem → fix) | minutes | observability + runbooks + kill-switches |

## 1.5 Platform Engineering & Infrastructure as Product

```
The Platform team owns the GOLDEN PATHS and the PLATFORM LIBS (packages/platform, packages/contracts,
   IaC modules). Product teams CONSUME them. The platform has:
     • a paved road (scaffold → CI → deploy → observe, all wired)
     • a self-service surface (spin a preview env, add a queue, request a secret — via templates/PRs)
     • an SLA to its consumers (build times, deploy reliability, env uptime)
     • a backlog and a changelog like any product
```

## 1.6 Golden Paths (the paved road)

| Golden path | What the engineer gets for free |
|---|---|
| **New service** | scaffold with the standard layered anatomy (BE §4.2), CI wired, Dockerfile template, IaC module, dashboards, alerts, contract registration |
| **New endpoint** | contract-first stub (API §16.1 gate), typed client regenerated, tracing/metrics auto-instrumented |
| **New async job** | queue + worker + DLQ + retry + idempotency + dashboard, from a template (BE §8) |
| **New event** | AsyncAPI registration, outbox wiring, consumer scaffold, DLQ + replay tooling (BE §7) |
| **New secret** | request via PR → provisioned in the secrets manager, scoped to one service role, rotation policy attached |
| **Preview env** | opened automatically on PR, seeded, torn down on merge/close (Part 5) |

## 1.7 Anti-patterns (explicitly banned)

| ✗ Anti-pattern | Why banned | Do instead |
|---|---|---|
| **Click-ops** (console-made infra) | not reproducible, drifts, no review | IaC only (IO-1) |
| **Shared database across contexts** | breaks one-owner-per-entity; couples deploys | one store per context; id + read model (BE-4) |
| **Snowflake environments** | "works in staging, not prod" | identical IaC across envs; only scale/secrets differ |
| **Hot-editing production** | unreproducible, unauditable | immutable artifacts + redeploy (IO-6) |
| **Score-write reachable from the app** | violates the moat | Engine network-isolated (IO-2) |
| **Kafka/k8s/microservices on day one** | ops tax kills a tiny team | managed queue + Fargate + modular monolith (IO-10) |
| **Ungoverned direct LLM calls** | cost/safety/lock-in | all AI via the Gateway (AI AX-7) |
| **Secrets in env files / images / logs** | leak surface | secrets manager, scoped, rotated, never logged (IO-5) |
| **Manual, un-tested backups** | DR theater | automated + PITR + tested restore game-days (IO-3) |
| **Alert without a runbook** | pages that can't be acted on | every alert links a runbook (Part 9) |

---

# PART 2 — COMPLETE CLOUD ARCHITECTURE

> **Cloud:** AWS (Arch §9; BE §2.1). **Compute:** containers on **ECS/Fargate → EKS** at scale. **IaC:** Terraform. **Region posture:** single-region **multi-AZ** at MVP; multi-region on the 10M roadmap (BE §2.3, §15). Four permanent environments plus ephemeral previews.

## 2.1 The environment ladder

| Env | Purpose | Topology | Data | Lifetime |
|---|---|---|---|---|
| **Development** | local + shared dev services | dev container + local Postgres/Redis/S3-mock; some shared sandbox services | synthetic/seed | per-engineer |
| **Preview** | per-PR isolated full-stack | ephemeral: frontend preview + backend on Fargate + branch DB schema/namespace | seeded, disposable | per-PR (auto-torn-down) |
| **Staging** | prod-like pre-release, game-days | same IaC as prod, smaller scale, single-AZ-min | anonymized/synthetic; **never real user data** | permanent |
| **Production** | the live system | multi-AZ, autoscaled, full observability | real, encrypted, consent-gated | permanent |

**Law:** every environment is provisioned from the *same* Terraform modules; environments differ only in **scale, secrets, and data**, never in shape (IP4).

## 2.2 Production topology (single-region, multi-AZ — MVP → ~1M)

```
                                   ┌──────────────── Route 53 (DNS) ────────────────┐
                                   │  api.aifoundry.io · aifoundry.io · p.aifoundry.io│
                                   └───────────────┬─────────────────────────────────┘
                                                   ▼
                        ┌──────────────── CDN (CloudFront) + WAF + DDoS ────────────────┐
                        │  public portfolio (SEO) · static · cacheable GETs · bot mgmt   │
                        └───────┬──────────────────────────────────────────────┬────────┘
                    (public web) ▼                                              ▼ (app/API)
                  ┌──────────── Frontend (Next.js) ────────────┐     ┌──────── ALB (edge) ────────┐
                  │  Vercel  OR  containerized Next on Fargate  │     │  TLS · routing · health     │
                  └────────────────────┬───────────────────────┘     └──────────────┬─────────────┘
                                       │ REST/SSE/WS                                 ▼
                                       └──────────────────────────────▶  ┌──── BFF (product-api, NestJS) ────┐
                                                                          │  the ONE public door (API AC-3)   │
                                                                          └───┬───────────────┬───────────────┘
                                     ══════════════════ PRIVATE VPC (multi-AZ) ══════════════════════════════
                                       │ gRPC / events                        │
        ┌──────────────┬──────────────┼──────────────┬───────────────┬───────┴───────┬──────────────┐
        ▼              ▼              ▼              ▼               ▼               ▼              ▼
   product-api    ai-gateway     readiness-engine  graph-svc[W2]  analytics-svc   workers        console-api
   (modular       (Python,       (Python, ISOLATED  (Python)       (Python)       (queues:       (Zone F —
    monolith)      LLM keys)      subnet, IO-2)                                     ai/email/…)    SEPARATE
        │              │              │  score-write only here (AP-1)                              deploy+IdP+MFA)
        └──────┬───────┴──────┬───────┴───────┬──────────┬───────────┬──────────────┬──────────────┘
               ▼              ▼               ▼          ▼           ▼              ▼
          ┌─────────┐   ┌──────────┐   ┌───────────┐ ┌──────┐  ┌────────────┐ ┌──────────┐
          │Postgres │   │ Redis    │   │ S3        │ │pgvec │  │ Queue/Bus  │ │OpenSearch│
          │(multi-AZ│   │(cluster) │   │(artifacts,│ │→ded. │  │ outbox→SQS │ │  [W2]    │
          │ primary │   │ cache/   │   │ 11-nines) │ │ [W2] │  │ /Redis Str │ └──────────┘
          │+replica)│   │ sessions)│   └───────────┘ └──────┘  │ →Kafka[1M] │
          └─────────┘   └──────────┘                           └────────────┘
   Observability plane: OpenTelemetry → Datadog/Grafana (traces/metrics/logs) · immutable audit log (WORM)
   Secrets: AWS Secrets Manager (KMS-backed) · Flags: OpenFeature · IaC: Terraform
```

### 2.2.1 Key topology decisions

| Decision | Why · Alternatives · Trade-offs · Migration |
|---|---|
| **AWS, single-region multi-AZ at MVP** | **Why:** multi-AZ meets ≥99.9% + 11-nines without multi-region ops tax (BE §2.3). **Alt:** multi-region day-1 (premature cost/complexity); GCP/Azure (team breadth favors AWS). **Trade-off:** region-wide outage risk accepted at MVP (mitigated by DR §2.6). **Migration:** §2.5 multi-region roadmap. |
| **Containers on ECS/Fargate → EKS** | **Why:** Fargate = no cluster ops for 4 engineers; serverless containers autoscale (IO-10). **Alt:** EKS/k8s day-1 (ops tax); Lambda-only (poor fit for long-lived gRPC + Python ML). **Trade-off:** less control/portability than k8s. **Migration:** EKS when service count/scale/mesh needs justify it (Part 10). |
| **Readiness Engine in an isolated subnet** | **Why:** score-write isolation is the moat (IO-2/AP-1); network-enforced, not just code. **Alt:** same subnet with app-level guards only (weaker blast-radius control). **Trade-off:** extra network config. **Migration:** dedicated account/cell at 10M. |
| **Zone F = separate deployment (`console-api`)** | **Why:** privileged internal ops need hard blast-radius isolation + separate IdP + MFA (BE §3.20). **Alt:** role-flags in the main app (one breach = full access). **Trade-off:** extra deploy. **Migration:** separate AWS account at scale. |
| **Frontend: Vercel OR containerized Next on Fargate** | **Why:** Vercel gives first-class Next, edge, preview envs fast; containerizing on AWS unifies infra/observability/compliance (FE §2.1). **Alt:** static export (loses RSC/SSR/streaming). **Trade-off:** Vercel = a second vendor + egress; AWS-Next = more setup. **Decision:** **start on Vercel** for velocity; **migrate to containerized Next on AWS** when unification/compliance/cost (esp. enterprise data-residency [W3]) demands it (§2.5). |

## 2.3 Development environment (cloud view)

```
Local dev container ──▶ local Postgres + Redis + S3-mock (MinIO/localstack) for fast inner loop
                   ──▶ shared SANDBOX services (AI Gateway sandbox, email sink) for integration
Rule: no local dev writes to real user data or real provider prod keys (IO-5). AI calls hit a sandbox
      or a cheap model with a per-dev budget. Seed data is synthetic and deterministic.
```

## 2.4 Preview & staging (cloud view)

```
PREVIEW (per PR):  frontend preview URL + backend on Fargate (branch tag) + isolated DB namespace/schema
                   + seeded data → full-stack testable in isolation → torn down on merge/close (Part 5).
STAGING (permanent, prod-like):  same IaC as prod at smaller scale; the home of pre-release soak,
                   load tests (k6), chaos game-days, and DR restore drills. NEVER holds real user data.
```

## 2.5 Multi-region roadmap

> Triggered on the 10M path and by enterprise data-residency needs [W3] (BE §15; NFR-C-05). Additive to the single-region topology, never a redesign.

```
STAGE A (MVP→1M):  single region, multi-AZ. RPO ≤24h, RTO ≤4h via warm standby (§2.6).
STAGE B (~1M+):    active-passive DR region (async replication of Postgres + append stores + S3 CRR).
                   Reads can fail over; writes stay in the home region.
STAGE C (10M):     multi-region ACTIVE with CELL-BASED isolation + per-region primaries + sharding
                   by tenant/profile. Cross-region async for non-critical data.
                   ★ INVARIANT: SCORE WRITES stay HOME-REGION and STRICTLY ORDERED per user (BE §15.6);
                     score reads may be regionalized (eventual). Consent/entitlement stay fail-closed.
STAGE D [W3]:      regional deployments for enterprise data residency; org data never crosses its region.
```

| Multi-region decision | Why · Alternatives · Trade-offs · Migration |
|---|---|
| **Active-passive DR before active-active** | **Why:** meets RTO/RPO cheaply; avoids multi-primary conflict complexity early. **Alt:** active-active day-1 (hard score consistency). **Trade-off:** passive capacity idle. **Migration:** to active + cells at 10M. |
| **Score writes pinned home-region** | **Why:** strict per-user ordering + reproducibility (AP-8) can't tolerate multi-primary races. **Alt:** global multi-writer (risks stale-score overwrite). **Trade-off:** cross-region users write home. **Migration:** none — this is permanent (IO-8). |

## 2.6 Disaster recovery

| Target (NFR-R) | Value | Mechanism |
|---|---|---|
| **RPO** | ≤ 24h (tighter for score/evidence) | Postgres WAL archiving + PITR; append stores continuously replicated; S3 versioning + CRR for critical buckets |
| **RTO** | ≤ 4h | warm standby; IaC re-provision from zero; tested restore procedures |
| **Durability** | 11 nines (artifacts/snapshots) | S3 + cross-region replication of critical buckets |
| **Score recovery** | full | **replay the append-only EvidenceEvent store** → identical snapshots (IO-3; DA §5.5) |
| **Backups** | daily + PITR; **tested** | automated snapshots; quarterly **restore game-days** (BE §14.5) |

```
DR RUNBOOK (shape):
  detect region/DB impairment → declare incident (Part 9) → promote standby / restore from PITR
    → re-provision compute via IaC → verify append-store integrity → replay to rebuild score projections
    → smoke the Loop (synthetic canary) → cut DNS/traffic → post-incident review.
Law: DR is REHEARSED on staging on a schedule; an untested backup is not a backup (IO-3).
```

---

# PART 3 — MONOREPO STRATEGY

> One monorepo, workspace-managed (Turborepo + pnpm for the TS planes; Python planes as poetry/uv projects within the same repo). The structure encodes the bounded-context seams (BE §4) so extraction is mechanical, and co-locates infra, docs, and tooling with the code they govern.

## 3.1 Why a monorepo

| Decision | Why · Alternatives · Trade-offs · Migration |
|---|---|
| **Monorepo (Turborepo/pnpm + Python projects)** | **Why:** atomic cross-cutting changes (contract + producer + consumer in one PR), shared libs/contracts as source of truth, one CI graph, consistent tooling (Stripe/Google/Linear ethos). **Alt:** polyrepo (version-hell across contracts, drift, slow cross-service change). **Trade-off:** needs a good build graph + remote cache to stay fast. **Migration:** if a plane's scale/ownership demands, split it out — the module already has clean seams (BE §4.6). |

## 3.2 Top-level folder tree

```
ai-foundry/
├─ apps/                         # deployable units (each maps to a service in the topology §2.2)
│  ├─ web/                       # Next.js frontend (RSC + BFF route handlers)  [Vercel/Fargate]
│  ├─ product-api/               # NestJS modular monolith (the BFF + product contexts)  [Fargate]
│  ├─ readiness-engine/          # Python/FastAPI — scoring + evidence pipeline (ISOLATED, IO-2)
│  ├─ ai-gateway/                # Python/FastAPI — model routing, RAG, safety, eval (LLM keys)
│  ├─ graph-service/             # Python — graph substrate + recommendations (extract W2)
│  ├─ analytics-service/         # Python — warehouse ETL + Validity Console feeds
│  ├─ workers/                   # queue consumers (ai / email / notification / index / cert[W2])
│  └─ console-api/               # NestJS — Zone F internal (SEPARATE deploy + IdP + MFA)
├─ packages/                     # shared, versioned libraries (consumed by apps)
│  ├─ contracts/                 # ★ Published Language: gRPC protos + AsyncAPI events + edge contract
│  ├─ shared-kernel/             # universal VOs: Money, ReadinessScore, Level, Dimension, Ids
│  ├─ platform/                  # logger, tracer, config, outbox, idempotency, errors, result
│  ├─ auth-lib/                  # token verify, PDP client, guards
│  ├─ ui/                        # design-system components (tokens → Brand System)
│  ├─ tokens/                    # design tokens (Style Dictionary source → Brand System)
│  └─ testing/                   # fixtures, factories, fakes
├─ infra/                        # ★ Infrastructure as Code (Terraform) — governed by THIS Bible
│  ├─ modules/                   # reusable modules: network, ecs-service, postgres, redis, s3,
│  │                             #   queue, cdn, dns, secrets, observability, waf
│  ├─ envs/                      # dev / preview / staging / prod (compose modules; differ by scale+secrets)
│  └─ policies/                  # IAM policies, OPA/guardrail policies, budget guards
├─ .github/                      # CI/CD (GitHub Actions) — workflows, reusable actions, CODEOWNERS
├─ tooling/                      # internal CLIs, codegen (contracts→types, tokens), scripts, generators
├─ docs/                         # ★ the Bibles, ADRs, runbooks, onboarding, diagrams (docs-as-code)
│  ├─ bibles/                    # the locked knowledge base (this document lives here)
│  ├─ adr/                       # Architecture/Engineering Decision Records
│  ├─ runbooks/                  # one per alert / incident class (Part 9)
│  └─ onboarding/                # the golden-path new-hire guide (Part 4)
├─ turbo.json / pnpm-workspace   # TS build graph + workspaces
└─ README.md
```

**Import law (mirrors BE §4.1):** `apps/*` never import each other's internals; the **only** cross-app dependency is `packages/contracts` (events/gRPC/edge schemas). Everything crosses a versioned contract (AC-2/AC-6).

## 3.3 Apps, packages, libraries — the split

| Layer | Contains | Rule |
|---|---|---|
| **apps/** | deployable services (§2.2) | each has its own Dockerfile + IaC module + CI target + dashboards |
| **packages/contracts** | the Published Language | source of truth; CI blocks incompatible change (AC-6); codegen → typed clients/types |
| **packages/platform** | cross-cutting infra concerns | every app uses it → uniform logging/tracing/outbox/idempotency (IP3) |
| **packages/shared-kernel** | tiny universal VOs | dependency-free; changed only by consensus |
| **packages/ui + tokens** | design system | tokens are the single source of truth (FE-2; Brand System) |

## 3.4 Internal tooling, docs, scripts, configuration

| Area | Approach |
|---|---|
| **Internal tooling** (`tooling/`) | one internal CLI for scaffolding a service/endpoint/job/event (the golden paths, IP6), codegen (contracts→types, tokens→CSS vars), local orchestration |
| **Documentation** (`docs/`, docs-as-code) | the Bibles + ADRs + runbooks live in-repo, versioned, PR-reviewed; diagrams as text/mermaid; changing a contract requires a docs update (API §16.2) |
| **Scripts** | thin, idempotent, and preferably replaced by the CLI or CI; no snowflake bash on laptops |
| **Configuration** | typed config module + `.env.example` per app; real values from the secrets manager; feature flags via OpenFeature (never config for behavior that must toggle at runtime) |

## 3.5 Build graph & caching (why the monorepo stays fast)

```
Turborepo builds a DEPENDENCY GRAPH: change packages/contracts → only affected apps rebuild/test.
   REMOTE CACHE (shared): CI and engineers reuse build/test artifacts by content hash → fast CI.
   Affected-only CI: a PR runs lint/type/test/build only for touched apps + their dependents.
Result: a monorepo that scales to many services without a slow, monolithic pipeline (Vercel/Linear ethos).
```

## 3.6 Monorepo laws

1. One repo; the only cross-app dependency is `packages/contracts` (versioned).
2. Infra, docs, and tooling live beside the code they govern (docs-as-code, IaC-in-repo).
3. Every app has its own Dockerfile, IaC module, CI target, and dashboards.
4. The build graph + remote cache keep CI fast; CI runs affected-only.
5. Extraction to a polyrepo is possible but unnecessary — the seams are already clean.

---

# PART 4 — DEVELOPMENT ENVIRONMENT

> One command, under 30 minutes, reproducible on any machine. The inner loop is fast and local; integration hits shared sandboxes. No real data, no prod keys, ever (IO-5).

## 4.1 Local setup (the golden onboarding path)

```
NEW-HIRE PATH (target: first PR in < 1 day)
  1. clone repo → open in the Dev Container (VS Code / any IDE)         [reproducible toolchain]
  2. one command: `foundry up`  → boots local Postgres, Redis, S3-mock, seeds synthetic data
  3. `foundry dev web` / `foundry dev product-api` → hot-reload the app(s) you touch
  4. `foundry test --affected` → run only tests for what you changed
  5. open a PR → preview env spins up automatically (Part 5)
Everything above is the CLI wrapping the golden paths; no bespoke setup docs to hunt through (IP1).
```

## 4.2 Docker & Dev Containers

| Decision | Why · Alternatives · Trade-offs |
|---|---|
| **Dev Containers (devcontainer.json)** | **Why:** identical toolchain (Node, Python, CLIs, versions) for every engineer + CI (IP4); kills "works on my machine". **Alt:** local installs (drift), Nix (steeper curve for the team). **Trade-off:** Docker resource use on laptops — acceptable. |
| **Local services via containers** | Postgres, Redis, MinIO/localstack (S3), a mock/sandbox AI Gateway | fast inner loop without cloud round-trips; deterministic seed data |
| **Multi-stage build images (prod)** | small, reproducible, non-root, pinned base | **Why:** minimal attack surface + fast pulls. Note: Dockerfiles are downstream artifacts; this Bible governs their shape, not their contents. |

## 4.3 Environment variables

```
Hierarchy:  .env.example (checked in, documented, NO secrets)
            → local .env (developer, git-ignored, sandbox values)
            → env-injected config in preview/staging/prod (from Secrets Manager, never files)
Rules:  typed config module validates on boot (fail fast on missing/invalid);
        NO secret is ever committed, logged, or baked into an image (IO-5);
        behavior that must toggle at runtime lives in FEATURE FLAGS (OpenFeature), not env.
```

## 4.4 Secrets (developer view)

| Rule | Detail |
|---|---|
| Source of truth | **AWS Secrets Manager** (KMS-backed); per-service, least-privilege scopes (IO-5) |
| Local | sandbox/dummy values only; per-dev AI budget key with hard cap |
| Never | prod provider keys on a laptop; LLM keys reach only `ai-gateway`, Stripe only `billing` |
| Rotation | policies attached at provisioning (Part 12); apps read at boot/refresh, never cache to disk |

## 4.5 Developer onboarding (the checklist)

```
DAY 0:  access (SSO), repo, Dev Container, `foundry up`, run the app, read /docs/onboarding + this Bible index
DAY 1:  ship a tiny scoped PR through the full path (preview env, CI green, review, merge)
WEEK 1: own a small feature end-to-end; learn the golden paths for service/endpoint/job/event
Guardrails: least-privilege access from day 0; no prod data; pairing on the first Engine/Zone F change (IO-2)
```

## 4.6 Dev environment laws

1. One command, < 30 min, reproducible via Dev Containers.
2. Inner loop is local (containers); integration uses shared sandboxes.
3. No real user data and no prod provider keys locally, ever.
4. Secrets from the manager, scoped and rotated; flags for runtime behavior.
5. Onboarding is a golden path measured by time-to-first-PR.

---

# PART 5 — CI/CD ARCHITECTURE

> **GitHub Actions** (Arch §5; BE §2.1). Every change flows through the same paved pipeline: validate → build → preview → promote → deploy → verify → (auto-)rollback. Merges to `main` are always releasable (trunk-based, Part 14).

## 5.1 The pipeline (PR → production)

```
 open/update PR
      │
      ▼
┌───────────── CI (affected-only, parallel) ─────────────┐
│  lint · type-check · unit · contract tests · security   │   < 10 min (IP1)
│  scan (SAST/secret/dep) · build immutable images        │
└───────────────┬────────────────────────────────────────┘
                ▼  (green)
      ┌──── PREVIEW ENV (ephemeral) ────┐   full-stack per-PR, seeded, isolated DB namespace
      │  e2e (Playwright) · integration │   → torn down on merge/close
      │  · load smoke (k6) · a11y       │
      └───────────────┬─────────────────┘
                      ▼  (review approved + checks pass + CODEOWNERS)
                merge to main  ──▶  release automation (semantic version, changelog, tag)
                      │
                      ▼
        ┌──── deploy STAGING (auto) ────┐  soak · contract verify · migration dry-run
        └───────────────┬───────────────┘
                        ▼  (health + SLO gates green)
        ┌──── deploy PRODUCTION ────┐  progressive (rolling/canary, Part 8)
        │  auto health + SLO checks │  → breach ⇒ AUTO-ROLLBACK (IO-6)
        └───────────────────────────┘
```

## 5.2 Pipeline stages (contract)

| Stage | Tooling | Gate |
|---|---|---|
| Lint | ESLint/ruff + dependency-rule lint (BE §17.3) | blocks on violation (e.g. cross-context import, direct-LLM call) |
| Type-check | tsc (strict) / mypy | blocks |
| Unit | Vitest/Jest · pytest | blocks; domain/Engine highest bar (BE §16) |
| Contract | Pact/schema vs `packages/contracts` | blocks incompatible change (AC-6) |
| Security | SAST · secret scan · dependency scan | blocks on high severity |
| Build | multi-stage image; SBOM; sign | immutable, versioned artifact (IO-6) |
| Preview e2e | Playwright · integration (Testcontainers) · k6 smoke · axe a11y | blocks merge |
| **AI/scoring eval** | eval harness (κ, attribution, groundedness, safety) | **blocks promotion of scoring/AI changes + SCORE-OPS sign-off** (BE §16.4) |
| Migration check | expand→migrate→contract dry-run on a clone | blocks unsafe/irreversible migration (Part 8) |
| Deploy | Terraform apply (infra) + service rollout | health/SLO-gated; auto-rollback |

## 5.3 Preview deployments

| Property | Detail |
|---|---|
| Trigger | every PR, automatically |
| Scope | frontend preview URL + backend on Fargate (branch-tagged) + isolated DB schema/namespace + seeded synthetic data |
| Isolation | no shared state with staging/prod; sandbox AI + email sink; **never** real user data (IO-5) |
| Lifetime | destroyed on merge/close (cost + hygiene) |
| Value | reviewers click a live environment; e2e/a11y/load-smoke run against it |

## 5.4 Testing pipeline (mapping to BE §16)

```
Unit (many) ─▶ Integration (Testcontainers) ─▶ Contract (Pact/schema) ─▶ e2e (the Loop) ─▶ perf (k6)
   + Security (SAST/DAST/dep/secret)  + AI eval gates (scoring)  + Chaos (staging game-days)
Rule: the Loop happy-path + AI-fallback paths are GREEN before every release (BE §16.5).
```

## 5.5 Linting, type-checking, formatting

Enforced in CI *and* pre-commit (fast local fail): formatter (Prettier/black), linter (incl. the **dependency rules** that protect boundaries — no cross-context imports, no direct external-LLM call, no code on the score-write path), strict types. A red check blocks merge; consistency is non-negotiable (IP3).

## 5.6 Release automation & versioning

| Concern | Approach |
|---|---|
| Versioning | semantic version per deployable; Conventional Commits drive the bump + changelog (Part 14) |
| Artifacts | immutable, signed images tagged by version + commit SHA (IO-6) |
| Changelog | generated; contract changes require AsyncAPI/OpenAPI regen (API §16.2) |
| Promotion | the *same* artifact is promoted dev→staging→prod (build once, promote many) |

## 5.7 Rollback

```
DECISION TREE — deploy health/SLO check fails post-rollout:
├─ progressive rollout (canary/rolling) not yet complete? ─▶ HALT + auto-rollback to last-good artifact
├─ bad data migration?                                    ─▶ migrations are expand→contract & reversible;
│                                                             roll back CODE first (still compatible), then
│                                                             fix-forward the data (Part 8) — never drop columns live
├─ bad feature (not a crash)?                             ─▶ KILL-SWITCH the flag (instant, no redeploy)
└─ dependency/provider outage?                            ─▶ circuit-breaker to typed fallback (AI never blocks, IO-4)
Rollback = redeploy a known-good immutable artifact. Roll-forward for data. Flags for behavior. (IO-6)
```

## 5.8 Feature flags

| Rule | Detail |
|---|---|
| Engine | **OpenFeature** (vendor-portable) with a flag service + cached evaluation |
| Uses | wave-gating (W2/W3 ship dark), gradual rollout, kill-switches for every AI feature + external dep (BE §13.6), A/B where product needs |
| Discipline | flags are short-lived by default; a cleanup backlog prevents flag debt; kill-switches are permanent |
| Safety | a flag never gates a security/consent/score invariant — those are code, not toggles (IO-8) |

## 5.9 CI/CD laws

1. One paved pipeline; every change flows through it; `main` is always releasable.
2. Build once, promote the same immutable artifact dev→staging→prod.
3. Scoring/AI changes pass eval gates + SCORE-OPS sign-off before promotion.
4. Deploys are health/SLO-gated with automatic rollback; behavior rolls back via flags, data rolls forward.
5. Every PR gets an isolated preview env; no real data touches it.

---

# PART 6 — INFRASTRUCTURE COMPONENTS

> Every managed component, its role, the chosen technology, and the **why · alternatives · trade-offs · migration path**. All consistent with BE §2 — no new stack invented; this is the operational elaboration.

## 6.1 Component map (at a glance)

| Concern | MVP choice | Scale path | Owner-plane |
|---|---|---|---|
| Frontend hosting | Vercel → containerized Next on Fargate | edge/CDN unchanged | web |
| Backend hosting | ECS/Fargate | → EKS | all services |
| API gateway (edge) | ALB + BFF (product-api) | + API-gateway features (WAF, usage plans) | edge |
| Cache / sessions | Redis (managed, ElastiCache) | Redis Cluster / multi-region | all |
| Primary DB | PostgreSQL (RDS/Aurora, multi-AZ) | replicas → partition → shard → per-region | per-context |
| Object storage | S3 (private, encrypted) | CRR + lifecycle tiering | all |
| Vector DB | pgvector (in Postgres) | → dedicated (Pinecone/Weaviate/Milvus) [W2] | AI/Graph |
| Search | Postgres FTS | → OpenSearch [W2] | product |
| Message queue / bus | outbox → SQS / Redis Streams | → Kafka/Kinesis [1M] | all |
| CDN | CloudFront | multi-region edge | edge |
| DNS | Route 53 | health-checked failover | edge |
| Email | Postmark / SES | dedicated IPs at volume | notification |
| Push notifications | provider (FCM/APNs via a push service) | — | notification |
| Monitoring/metrics | OpenTelemetry → Datadog/Grafana | sampling + tiered retention | all |
| Logging | structured JSON → aggregation | tiered retention | all |
| Tracing | OpenTelemetry distributed traces | sampling | all |
| Analytics warehouse | from event stream → columnar OLAP | dedicated warehouse | analytics |
| Secrets | AWS Secrets Manager (KMS) | rotation automation | all |
| Feature flags | OpenFeature | — | all |
| IaC | Terraform | modules + workspaces | platform |
| CI/CD | GitHub Actions | remote cache, matrix | platform |

## 6.2 Component decisions (why · alt · trade-off · migration)

### Frontend hosting — Vercel → containerized Next on Fargate
Why: fastest path to Next RSC/streaming + preview envs (FE §2). Alt: static export (loses SSR/streaming); AWS-Next from day 1 (more setup). Trade-off: second vendor + egress. Migration: containerize on Fargate behind CloudFront when unification/compliance/data-residency [W3] demands.

### Backend hosting — ECS/Fargate → EKS
Why: serverless containers, no cluster ops for a tiny team; autoscale on CPU/mem/queue depth. Alt: EKS day-1 (ops tax); Lambda (poor fit for gRPC + Python ML). Trade-off: less control than k8s. Migration: EKS when service count/mesh/bin-packing economics justify it.

### API gateway — ALB + BFF (the one public door)
Why: the BFF (product-api) is the single public surface (API AC-3); ALB terminates TLS + routes. Alt: a full managed API-gateway product day-1 (added cost/complexity before needed). Trade-off: some gateway features (usage plans, key management for the public SDK) added at W2 when partners arrive. Migration: introduce managed API-gateway features for the SDK/partner tier [W2].

### Cache — Redis (ElastiCache)
Why: sessions, hot reads, streaks, AI-result cache, flag cache, rate-limit counters (BE §12). Alt: Memcached (fewer features). Trade-off: careful key/TTL design. Migration: Redis Cluster; multi-region cache at 10M. **Rule: the score is cached read-only, never optimistic, invalidated strictly-ordered on `ScoreUpdated` (API §15.2).**

### Primary DB — PostgreSQL (RDS/Aurora, multi-AZ)
Why: one engine covers relational + JSONB + FTS + pgvector + append tables → fewest systems (BE §2.2). Alt: polyglot day-1 (premature); NoSQL primary (loses transactions the domain needs). Trade-off: specialized workloads outgrow PG eventually. Migration: replicas → partition append tables (evidence/snapshot/notification/analytics) → logical shard by tenant/profile → per-region primaries. **One database per bounded context (logical at MVP), never shared (BE-4).**

### Object storage — S3
Why: 11-nines durability, versioning, signed URLs for confidential artifacts, lifecycle rules (BE §9). Alt: self-managed (no). Trade-off: none material. Migration: CRR for critical buckets; lifecycle tiering (hot→infrequent→archive); CDN only for the public portfolio bucket.

### Vector DB — pgvector → dedicated [W2]
Why: start in Postgres (one system) for RAG + Graph similarity. Alt: Pinecone/Weaviate day-1 (extra system early). Trade-off: ANN scale ceiling in PG. Migration: extract to a dedicated store behind the embedding interface when volume demands (AI §4.3).

### Search — Postgres FTS → OpenSearch [W2]
Why: no cluster to run at MVP; indexes are event-built projections (BE §10). Alt: Algolia (DX, cost at scale); Elastic. Trade-off: FTS relevance ceiling. Migration: OpenSearch + hybrid vector when global search ships — a projection swap, not a data migration.

### Message queue / bus — outbox → SQS/Redis Streams → Kafka
Why: transactional outbox guarantees no dual-write; managed queue avoids broker ops early (BE §7/§8). Alt: Kafka day-1 (ops tax); RabbitMQ. Trade-off: upgrade effort later. Migration: consumer-group abstraction lets us swap transport to Kafka/Kinesis when the evidence stream needs ordering/throughput at ~1M.

### CDN / DNS — CloudFront / Route 53
Why: public portfolio SEO + static + cacheable GETs; health-checked DNS failover for DR. Alt: Fastly/Cloudflare (fine; AWS-native chosen for unification). Migration: multi-region edge + failover routing.

### Email / Push — Postmark/SES · FCM/APNs
Why: transactional deliverability; actionable, capped notifications (BE §3.18). Alt: self-managed SMTP (no). Trade-off: provider limits (rate-lane in queues). Migration: dedicated IPs/warmup at volume.

### Observability — OpenTelemetry → Datadog/Grafana
Why: vendor-portable instrumentation; traces+metrics+logs unified (BE §13). Alt: proprietary agents (lock-in). Trade-off: Datadog cost at volume → sampling + tiered retention. Migration: Grafana/OSS stack if cost demands; OTel keeps it portable.

### Secrets / Flags / IaC / CI — Secrets Manager · OpenFeature · Terraform · GitHub Actions
Why: KMS-backed scoped secrets; vendor-portable flags; standard IaC; one CI. Alt: Vault (heavier early); LaunchDarkly (behind OpenFeature abstraction anyway); Pulumi/CDK; other CI. Trade-off: minimal. Migration: swap providers behind the abstraction without app change.

## 6.3 Component laws

1. Managed-first; one Postgres engine covers MVP; extract specialized stores only on measured need.
2. One store per bounded context; never shared (BE-4).
3. Every provider sits behind an interface/abstraction (Redis, queue, vector, search, flags, email) → swappable.
4. The score cache is read-only; LLM keys reach only the Gateway; Stripe only Billing.
5. Every component is provisioned by an IaC module with dashboards and alerts attached.

---

# PART 7 — NETWORKING ARCHITECTURE

> Defense-in-depth, least-privilege network. One public door; everything trust-critical is private and segmented. Mirrors the API security control map (API §13.1) at the network layer.

## 7.1 Network topology (VPC)

```
                      Internet
                         │
                 ┌───────▼────────┐   edge controls
                 │  CloudFront/WAF │   TLS · DDoS · bot mgmt · coarse rate-limit
                 └───────┬────────┘
                         ▼
        ══════════════ VPC (multi-AZ) ══════════════
        │  ┌──────── PUBLIC subnets (per AZ) ────────┐
        │  │  ALB (only ingress) · NAT gateways      │
        │  └───────────────┬─────────────────────────┘
        │                  ▼ (only ALB → BFF)
        │  ┌──────── PRIVATE-APP subnets ────────────┐
        │  │  product-api(BFF) · ai-gateway · workers │  no public IPs
        │  │  graph-svc · analytics-svc               │
        │  └───────┬───────────────────┬──────────────┘
        │          ▼                   ▼
        │  ┌── PRIVATE-DATA subnets ──┐ ┌── ISOLATED subnet ──┐
        │  │ Postgres · Redis · queue │ │ readiness-engine     │  ← IO-2: score-write path,
        │  │ · OpenSearch[W2]         │ │ (tightest ingress)   │    reachable ONLY by allowed callers
        │  └──────────────────────────┘ └──────────────────────┘
        │
        │  ┌──────── ZONE F (separate) ───────────────┐
        │  │ console-api — separate subnet/account,    │  ← IO-2: separate IdP + MFA,
        │  │ separate ingress, no user-plane route     │    no path from the user plane
        │  └───────────────────────────────────────────┘
        ═════════════════════════════════════════════
   Egress: NAT + strict ALLOWLIST (LLM providers, Stripe, email) — SSRF defense (API §13.4)
```

## 7.2 Networking components

| Component | Role | Rule |
|---|---|---|
| **Load balancer (ALB)** | the only ingress to the app plane; TLS termination; health checks | nothing but the ALB is internet-reachable |
| **Private subnets** | app-plane + data-plane services | no public IPs; reach the internet only via NAT + allowlist |
| **Isolated subnet** | Readiness Engine (score-write) | tightest ingress rules; only permitted callers (IO-2) |
| **Security groups** | per-service, least-privilege | default-deny; explicit allow only for required flows |
| **Firewalls / NACLs + WAF** | subnet-level + edge L7 | WAF at CloudFront (OWASP, bot, rate) |
| **Ingress** | ALB → BFF only | single public door (API AC-3) |
| **Egress** | NAT + **allowlist** | only approved external endpoints (LLM, Stripe, email); blocks SSRF/exfil |
| **Service communication** | gRPC over the private network; **mTLS at scale** | typed contracts + PDP authz on every call (BE §6.6) |
| **Rate limiting** | tiered: edge (WAF) → gateway (per-token) → service (per-action) | AI budget-aware; auth endpoints strict (API §13.5) |

## 7.3 Service-to-service communication

```
caller (private) ──gRPC──▶ callee (private)         [typed contract, packages/contracts]
        │  every call: authenticated (service identity, mTLS at scale)
        │              + authorized (PEP → PDP: actor×verb×object, API §4.5)
        ▼
   Readiness Engine ingress: accepts evidence via EVENTS + permitted gRPC reads only;
                             NO score-write endpoint exists at all (IO-2/AP-1).
Async: producers write the outbox → relay → bus (SQS/Redis Streams→Kafka) → idempotent consumers (BE §7).
```

## 7.4 Networking decisions

| Decision | Why · Alternatives · Trade-offs · Migration |
|---|---|
| **Single public door (ALB→BFF)** | **Why:** minimal attack surface; one place for TLS/authn/rate-limit (API AC-3). **Alt:** expose services directly (huge surface). **Migration:** add managed API-gateway features for the SDK tier [W2]. |
| **Isolated subnet for the Engine** | **Why:** network-enforced score-write isolation (IO-2). **Alt:** app-guards only. **Migration:** dedicated account/cell at 10M. |
| **Egress allowlist** | **Why:** SSRF + exfiltration defense; only LLM/Stripe/email reachable. **Alt:** open egress (risk). **Trade-off:** must register new providers. **Migration:** per-service egress policies. |
| **mTLS at scale (not day-1)** | **Why:** private VPC + SGs suffice at MVP; mTLS adds cost/complexity. **Trade-off:** less zero-trust early. **Migration:** service mesh + mTLS when service count grows (Part 10). |

## 7.5 Networking laws

1. One public door; everything else is private and default-deny.
2. The Engine (score-write) and Zone F are network-isolated, not just code-guarded.
3. Egress is allowlisted; no open outbound (SSRF/exfil defense).
4. Every internal call is authenticated + PDP-authorized; mTLS added at scale.
5. Rate limiting is tiered across edge, gateway, and service.

---

# PART 8 — DEPLOYMENT STRATEGY

> Progressive, health-gated, reversible. Different planes get different strategies by risk. The Engine and migrations get the most care (score integrity, IO-3).

## 8.1 Strategy by plane

| Plane / service | Strategy | Why |
|---|---|---|
| Frontend (web) | atomic immutable deploy + instant rollback (Vercel) / rolling (Fargate) | stateless; instant revert |
| product-api (BFF) | **rolling** with health gates | stateless replicas; simple + safe |
| ai-gateway / workers | **rolling**; kill-switches per feature | AI degrades to fallback, never blocks (IO-4) |
| **readiness-engine** | **canary** + eval gate + reproducibility check before full rollout | score integrity is sacred (BE §16.4) |
| graph / analytics | rolling; projections rebuildable | read-side, low blast radius |
| console-api (Zone F) | rolling; separate pipeline + approvals | privileged; extra scrutiny |
| **database migrations** | **expand → migrate → contract** (never destructive in one step) | zero-downtime + reversible (Part 8.5) |

## 8.2 Blue/Green vs Rolling vs Canary (decision)

```
CHOOSE:
├─ stateless service, want instant full cutover + easy rollback?     ─▶ BLUE/GREEN
├─ stateless service, want gradual replace, minimal extra capacity?  ─▶ ROLLING (default for app plane)
├─ risky/score-adjacent change, want to test on a slice of traffic?  ─▶ CANARY (Engine, big changes)
└─ behavior change you may need to instantly disable?                ─▶ FEATURE FLAG (no redeploy)
```

| Strategy | Use | Trade-off |
|---|---|---|
| **Blue/Green** | full-cutover services; DB-less cutovers | double capacity briefly; fast rollback |
| **Rolling** | default app-plane | slower rollback than B/G; capacity-efficient |
| **Canary** | Engine + high-risk | needs traffic-splitting + strong metrics; safest for the score |
| **Feature flags** | behavior/rollout/kill-switch | flag debt if not cleaned up (Part 5.8) |

## 8.3 Canary flow (Engine example)

```
new Engine artifact ─▶ eval gate (κ/attribution/groundedness/safety) + REPRODUCIBILITY check (AP-8)
   ─▶ canary: route a small % of scoring traffic (or shadow-score in parallel, compare snapshots)
   ─▶ monitor Validity Console (drift, DIF, score↔outcome) + latency (NFR-P-06 ≤10s)
   ─▶ healthy? progressively raise % → 100%.  unhealthy? auto-rollback to last-good, alert SCORE-OPS.
Rule: a scoring change reaches 100% only after eval + canary + SCORE-OPS sign-off (BE §16.4).
```

## 8.4 Hotfixes

```
severity-1 in prod:
  branch from the release tag → minimal fix → fast-tracked CI (still full gates) → canary/rolling → verify.
  If it's a bad FEATURE (not a crash): KILL-SWITCH the flag NOW, fix properly after (IO-4).
  If it's a dependency outage: breaker → fallback; no code change needed (the Loop stays up).
Every hotfix is still an immutable artifact through the pipeline — no hand-editing prod (IO-6).
```

## 8.5 Database migration strategy (expand → migrate → contract)

```
The ONLY safe way to change schema with zero downtime and reversibility (mirrors API §17.2):

1. EXPAND   add new columns/tables/indexes (nullable/additive); deploy code that WRITES BOTH old+new.
2. MIGRATE  backfill data (batched, online); code READS new, still writes both; verify parity.
3. CONTRACT after full rollout + soak, stop writing old; later, drop old (a separate, reversible step).

Rules:
  • never drop/rename a column in the same deploy that stops using it (roll-back safety).
  • migrations run as a gated CI step with a dry-run on a clone; large backfills are jobs, not deploy steps.
  • APPEND stores (evidence/snapshots/audit) are NEVER altered destructively — only additive (IO-3).
  • the score is rebuildable by replay, so evidence-schema changes are versioned + backward-compatible (DA §5).
```

## 8.6 Deployment laws

1. Progressive + health/SLO-gated + auto-rollback; the same artifact is promoted, never rebuilt.
2. The Engine deploys by canary behind eval + reproducibility + SCORE-OPS sign-off.
3. Migrations are always expand→migrate→contract; append stores are additive-only.
4. Behavior rolls back via flags instantly; code via redeploying last-good; data rolls forward.
5. No hand-edits in prod, ever — every change is an immutable artifact through the pipeline.

---

# PART 9 — OBSERVABILITY

> Extends BE §13 / API §14 to the operational layer. Three pillars + audit; the Validity Console is a first-class always-on surface. You cannot operate or trust what you cannot see (IP7).

## 9.1 The pillars + audit

| Pillar | Tooling | What |
|---|---|---|
| **Logs** | structured JSON → aggregation | events, errors, decisions; **PII-redacted**; correlation-id on every line |
| **Metrics** | OpenTelemetry → Datadog/Grafana | RED (rate/errors/duration) + USE (util/sat/errors) + business + cost |
| **Traces** | OpenTelemetry | distributed spans: CDN→BFF→service→gateway→provider→DB, stitched by correlation-id |
| **Audit** | immutable, hash-chained WORM log | every privileged action, separate from app logs (NFR-AU-02) |

## 9.2 What we watch (by layer)

| Layer | Key signals |
|---|---|
| Edge/API | request rate, p50/p95/p99 vs NFR-P, error rate by `type`, saturation, rate-limit hits |
| Services | use-case success/failure, latency, breaker state, fallback rate |
| Events/queues | publish rate, **consumer lag**, **DLQ depth**, processing latency, replay progress |
| DB | connections, query latency, replica lag, locks, slow queries, disk |
| Cache | hit rate, evictions, latency |
| AI | **cost/active-user**, tokens, first-token, fallback rate, safety-block rate, budget burn |
| **Validity Console** ★ | score↔outcome correlation, drift, DIF/adverse-impact, integrity FP rate |
| Business | activation, DAU-of-activated, streak, North Star Δreadiness |
| Cost | spend by service/provider vs budget (IO-9) |

## 9.3 Dashboards

| Dashboard | Audience |
|---|---|
| Service health (RED/USE) | on-call |
| **Score Validity Console** ★ | SCORE-OPS (most important surface) |
| Event/queue health (lag, DLQ) | platform |
| AI cost & reliability | AI platform |
| Cost & budget burn | eng leadership |
| Funnel / activation / North Star | product |

## 9.4 Alerts

```
Alert on: SLO burn (fast/slow) · DLQ growth on CRITICAL topics · ValidityAlert/DriftDetected ·
          payment/consent failures · replica lag · AI budget breach · error-rate spikes · cert expiry.
Every alert: has a SEVERITY, a RUNBOOK link, and an owner. No alert without a runbook (IP7).
Noise control: symptom-based (SLO) alerts over cause-based spam; page only on user-impacting or budget-burning.
```

## 9.5 Incident response

```
detect (alert) → declare + classify severity → assign IC (incident commander)
   → mitigate (rollback / flag kill-switch / failover / breaker) → communicate (status page)
   → resolve → BLAMELESS POSTMORTEM → action items tracked to done.
Kill-switches: every AI feature + external dependency has a flag forcing its fallback (BE §13.6).
```

| Severity | Definition | Response |
|---|---|---|
| SEV-1 | Loop down / data-integrity / security / score corruption risk | page immediately; all-hands; status page |
| SEV-2 | major feature degraded, workaround exists | page on-call; fix in hours |
| SEV-3 | minor/partial, low impact | ticket; next business day |

## 9.6 On-call & runbooks

| Practice | Detail |
|---|---|
| On-call | rotation with a primary + backup; humane hours; handoff notes; page only actionable alerts |
| Runbooks | one per alert/incident class in `docs/runbooks`; steps to diagnose + mitigate + escalate |
| Game-days | scheduled chaos + DR drills on staging validate breakers/fallbacks/restore (BE §16, §2.6) |
| Health checks | liveness/readiness/startup + **deep synthetic Loop probe** (canary journey) on a schedule (BE §13.3) |

## 9.7 Observability laws

1. Every request carries a correlation-id, echoed everywhere and on every error (API AC-9).
2. Every critical path is traced + metered; every privileged action is audited immutably.
3. Logs are structured and PII-redacted; never log secrets or artifact bodies.
4. The Validity Console is always-on and first-class.
5. Every alert has a severity + runbook + owner; every incident gets a blameless postmortem.

---

# PART 10 — SCALING STRATEGY

> The topology is correct from day one; scaling is extraction, partitioning, and replication — not redesign (IP9). This is the operational projection of BE §15. The invariants (IO-8) hold at every stage.

## 10.1 The stage playbook (100 → 10M)

| Stage | Compute | Data | Events/Queues | Cache | Primary bottleneck to watch |
|---|---|---|---|---|---|
| **100** (alpha) | 1–2 Fargate tasks per service; Engine + Gateway separate | single Postgres (multi-AZ) + 1 replica; append tables in PG | outbox → SQS/Redis Streams | single Redis | instrument everything; validate the Loop; AI cost/user |
| **1,000** | a few replicas; workers on queue depth | + read replica; PgBouncer pooling | monitor lag/DLQ | Redis + hot-read caching | onboarding bursts; AI spend; Engine latency |
| **10,000** | horizontal autoscale; AI workers scale independently | replicas everywhere; begin **partitioning** hot append tables | queue lanes (high/normal/low) | read-model materialization | Engine update throughput; feed reads |
| **100,000** | service autoscaling on real signals | partition Evidence/Snapshot/Notification/Analytics by profile/date; dedicated OLAP | steady lanes; DLQ monitored | Redis + materialized read models | per-user event ordering; notification fan-out |
| **1,000,000** | **extract** AI-heavy, Community, Graph, Search into services; consider EKS | logical **sharding** prep; per-table partition maturity; extract search→OpenSearch, vector→dedicated | **Kafka/Kinesis** for the evidence stream | Redis Cluster; hybrid read models | evidence-stream throughput/ordering; cost governance |
| **10,000,000** | **multi-region active** + service mesh + **cell-based** isolation | **shard** by tenant/profile; per-region primaries; async cross-region for non-critical | partitioned broker topics; tiered retention; replay at scale | multi-region cache; fan-out-on-write feeds | cross-region score-read consistency; cost at scale |

## 10.2 Scaling decision tree

```
SLO or cost breached?
├─ READ-bound?   → add replicas → cache → materialize read model → partition
├─ WRITE-bound?  → partition by key → extract the hot service → shard → broker for streams
├─ AI-bound?     → route to smaller models → cache idempotent runs → batch embeddings
│                  → regional inference → tighten budget guards (IO-9)
├─ EVENT-bound?  → add consumers → partition topics → upgrade outbox/queue → Kafka
└─ CROSS-REGION? → regionalize READS (eventual) but keep SCORE WRITES home-region, strictly ordered (IO-8)
```

## 10.3 Service decomposition triggers (when a module becomes a service)

```
EXTRACT a module into a standalone service WHEN:
  • its scaling profile diverges >10× from the monolith (AI workers, evidence ingestion), OR
  • it needs hard security isolation (already: Engine, Zone F), OR
  • it needs an independent runtime (already: Python planes), OR
  • team ownership/velocity needs independent deploys.
OTHERWISE it stays a module (avoid distributed-monolith pain). The seams already exist (BE §4.6).
Likely extraction order: AI-heavy → Graph → Search → Community → Notification fan-out.
```

## 10.4 Bottlenecks & their fixes (reference)

| Bottleneck | Symptom | Fix |
|---|---|---|
| Postgres write ceiling | write latency, lock waits | partition append tables → shard by tenant/profile |
| Postgres read load | replica lag, slow reads | more replicas + pooling + read-model materialization |
| Redis hot key | uneven shard load | key redesign, request coalescing, cluster |
| Queue lag / DLQ growth | consumer lag rising | more consumers, partition topics, upgrade to Kafka |
| Engine throughput | score-update latency > 10s | scale Engine workers; partition evidence ingestion |
| AI cost/latency | budget burn, slow first-token | cheaper routing, caching, batching, regional inference |
| Notification fan-out | delayed pushes at scale | fan-out-on-write feeds, partitioned delivery |
| Search relevance/scale | slow FTS | extract to OpenSearch + hybrid vector [W2] |

## 10.5 Scaling laws

1. Scale the same system — replicas → partitions → extracted services → regions — never a rewrite.
2. Extract a service only on a real, measured trigger (>10× divergence, isolation, runtime, ownership).
3. Score writes stay home-region and strictly ordered at every scale (IO-8).
4. Cost is scaled deliberately: AI routing/caching/budgets are part of every scale step.
5. Append stores partition by time/profile and are never mutated.

---

# PART 11 — STORAGE STRATEGY

> One store per bounded context (BE-4), append-only where truth lives (DA-2), tiered and lifecycle-managed for cost. Backups, archiving, and retention are typed per data class.

## 11.1 Storage map

```
   RELATIONAL (Postgres)      │ operational entities per context (one owner each, BE-4)
   APPEND STORES (Postgres→   │ EvidenceEvent · ReadinessSnapshot · AuditLog · event log
     partitioned/dedicated)   │   → immutable, replayable, PITR (IO-3)
   CACHE (Redis)              │ sessions · hot reads · streaks · AI results · flags · rate-limits
   OBJECT (S3)               │ artifacts (private, encrypted) · public portfolio · exports · generated
   VECTOR (pgvector→dedicated)│ embeddings for RAG + Graph similarity [W2]
   SEARCH (PG FTS→OpenSearch) │ catalog/artifact/pod indexes = projections (rebuildable) [W2]
   WAREHOUSE (columnar OLAP)  │ analytics/validity read models — built from the event stream only (DA-1)
```

## 11.2 Per-store strategy

| Store | Consistency | Backup | Scaling | Notes |
|---|---|---|---|---|
| **PostgreSQL** | strong (per context) | daily snapshot + **PITR** (WAL) | replicas → partition → shard | one DB per context; multi-AZ primary |
| **Append stores** | append-only, ordered per user | continuous replication + PITR; **never destructive** | partition by time/profile | evidence/snapshots/audit — the score is replay-rebuildable (IO-3) |
| **Redis** | ephemeral (cache) / durable-backed (streaks) | snapshot where durable; cache is rebuildable | Cluster | **score cached read-only, never optimistic** (API §15.2) |
| **S3** | strong-read-after-write | versioning + **CRR** for critical | unlimited | private-by-default; signed URLs; 11-nines |
| **Vector** | eventual (projection) | rebuildable from source | pgvector → dedicated | behind an interface (swap without domain change) |
| **Search** | eventual (projection) | rebuildable from events | FTS → OpenSearch | permission/consent-tagged docs |
| **Warehouse** | eventual (from events) | rebuildable | columnar/OLAP | k-anonymous for org [W3]; honest gaps, never fabricated |

## 11.3 Backups

```
Postgres:      automated daily snapshots + continuous WAL → PITR (RPO ≤24h, tighter for score/evidence).
Append stores: continuously replicated; PITR; integrity-verified; replay rebuilds scores exactly (AP-8).
S3:            object versioning + cross-region replication for critical buckets (11-nines).
Redis:         snapshots for durable keys; cache is rebuildable (not "backed up" as truth).
Restore:       TESTED via quarterly game-days on staging — an untested backup is not a backup (IO-3).
```

## 11.4 Archiving & retention

| Data class | Retention | Archiving |
|---|---|---|
| Artifacts (private) | while account active + retention window | S3 lifecycle: hot → infrequent → archive by access age |
| Evidence/snapshots (append) | long (audit + reproducibility) | partition-prune old partitions to cold storage; never delete lightly (IO-3) |
| Audit log | long (compliance) | WORM; tiered but retained |
| Exports | short, **auto-expiring** signed bundles | lifecycle-expire |
| Logs/traces | tiered (hot days → cold weeks) | sampling + retention tiers (cost, IO-9) |
| Deleted-account data | purged/anonymized per policy ≤30 days (NFR-PR-04) | anonymized non-personal Graph signals may remain (disclosed) |

## 11.5 Storage laws

1. One store per context; append stores are immutable and replay-rebuildable.
2. Every truth store is PITR-protected with **tested** restores.
3. Private artifacts are encrypted, signed-URL-only; public only when published.
4. Projections (search/vector/warehouse) are rebuildable and never treated as source of truth.
5. Retention is typed per data class; deletions anonymize and are auditable.

---

# PART 12 — INFRASTRUCTURE SECURITY

> The infra-layer expression of BE §11 / API §13. Defense-in-depth, least privilege, encryption everywhere, immutable audit, tested recovery. Compliance-ready (GDPR/DPDP now; SOC 2 posture for enterprise [W3]).

## 12.1 Control map (infra layer)

```
Identity/Access:  SSO for staff · least-privilege IAM per service · MFA · Zone F separate IdP+MFA (IO-2)
Network:          one public door · private/isolated subnets · SG default-deny · egress allowlist (Part 7)
Data:             encryption at rest (KMS) + in transit (TLS/mTLS) · per-artifact consent flags · tenant scope[W3]
Secrets:          Secrets Manager (KMS) · scoped per service · rotated · never logged/imaged (IO-5)
Isolation:        score-write unreachable · Graph never client-written · Zone F hard-separated
Audit:            immutable hash-chained WORM log of every privileged action (NFR-AU-02)
Supply chain:     signed images · SBOM · dependency/secret scanning in CI (Part 5)
```

## 12.2 Secret rotation

| Secret class | Rotation | Mechanism |
|---|---|---|
| DB credentials | periodic + on-demand | Secrets Manager rotation; app reads fresh at boot/refresh |
| LLM provider keys | periodic; scoped to `ai-gateway` only | rotate without redeploy; per-provider |
| Stripe keys | periodic; scoped to `billing` only | rotate; webhook secret rotated separately |
| Signing keys (JWT/JWKS) | rotated with overlap window | JWKS publishes both during rollover (API §4.1) |
| Service/mTLS certs | short-lived, auto-rotated | mesh/CA at scale |
| Emergency | immediate revoke + rotate | on suspected compromise; audited |

## 12.3 IAM (least privilege)

```
Principle: each service assumes ONE role with the MINIMUM permissions it needs — nothing more.
  product-api:      DB (its contexts) · Redis · queue · S3 (artifact metadata ops) — NOT LLM/Stripe keys
  ai-gateway:       LLM keys · vector · KB — NOT Stripe, NOT score-write
  readiness-engine: evidence/snapshot stores · its DB — the ONLY score-write role (AP-1)
  billing:          Stripe keys · billing DB — nothing else
  console-api (Zone F): privileged, separate IdP+MFA, time-boxed, fully audited — NO score/billing write
Staff access: SSO + MFA; production access is just-in-time, least-privilege, and logged.
```

## 12.4 Encryption

| Aspect | Standard |
|---|---|
| In transit | TLS 1.2+ everywhere; internal **mTLS at scale** |
| At rest | AES-256 (KMS) for DB, artifacts, scores, backups; **envelope encryption** for artifacts |
| Field-level | secrets/MFA/tokens additionally protected |
| Keys | KMS-managed, rotated, per-purpose; LLM/Stripe keys scoped to one service (IO-5) |

## 12.5 Audit logs

```
Immutable, hash-chained, WORM. 100% of privileged actions: score corrections (SCORE-OPS), impersonation,
   deletions, config/IAM changes, role grants, consent changes. Provable consent trail (NFR-AU-04).
   Snapshot lineage + model-version recorded (NFR-AU-01/05). Separate from app logs; long retention.
```

## 12.6 Backups & recovery (security view)

Covered operationally in §2.6 / §11.3. Security additions: backups are **encrypted**, access-controlled, integrity-verified, and restore drills are part of the security review. Ransomware/tamper resistance via immutable/versioned backups + WORM audit.

## 12.7 Compliance

| Area | Posture |
|---|---|
| **GDPR / DPDP** (now) | consent capture/versioning, export, delete (≤30 days), data minimization, DPA [W3] |
| **SOC 2** (posture, [W3]) | access control, change management, monitoring, incident response — evidenced before scaled enterprise (NFR-C-05) |
| **Data residency** [W3] | regional deployments; org data never leaves its region |
| **Fairness** | DIF + adverse-impact monitoring (Validity Console) from first enterprise use |
| **Retention** | typed per data class; auto-purge/anonymize; audit retained long |

## 12.8 Security laws

1. Least privilege per service; LLM keys → Gateway only, Stripe → Billing only, score-write → Engine only.
2. Encryption at rest + in transit everywhere; keys KMS-managed and rotated.
3. Every privileged action is immutably audited; Zone F is hard-separated with its own IdP + MFA.
4. Secrets live only in the manager, scoped and rotated; never in code/images/logs.
5. Backups are encrypted, integrity-verified, and restore-tested; compliance is evidenced, not claimed.

---

# PART 13 — COST OPTIMIZATION

> AI is the dominant cost (IO-9). Cost is monitored beside reliability, budgeted, and engineered down at every layer without compromising the Loop or the score.

## 13.1 Cost by stage (illustrative shape, not a quote)

> Directional monthly infra cost *shape* to guide decisions — actual figures depend on usage/region/negotiated rates. The pattern that matters: **AI dominates; everything else is modest until scale.**

| Stage | Dominant cost | Secondary | Cost posture |
|---|---|---|---|
| **MVP (≤1K)** | AI inference | Fargate + RDS + Redis (small) | keep managed + small; cache aggressively; cheap-model routing |
| **Growth (10K–100K)** | AI inference | compute autoscale, RDS replicas, Datadog | reserved/committed use for steady compute; sample telemetry; batch embeddings |
| **Scale (1M+)** | AI inference + data (append stores, warehouse) | compute, cross-AZ/region transfer, CDN | commitments/savings plans; tiered storage; extract hot services; regional inference |
| **Enterprise [W3]** | AI + isolation/residency overhead | dedicated capacity | per-tenant cost accounting; committed capacity; ROI dashboards |

## 13.2 Cost levers (by layer)

| Layer | Lever |
|---|---|
| **AI (dominant)** | route cheap tasks to small models/heuristics; **cache idempotent runs** (prompt+context hash); batch embeddings; **budget guards** + plan gates; first-loop-free but capped elsewhere (BE §15.4) |
| **Compute** | autoscale on real signals; scale-to-zero workers where possible; right-size; reserved/savings plans for steady baseline |
| **Data** | tiered storage; partition pruning; archive cold; export expiry; replica right-sizing |
| **Network** | CDN offload; **signed-URL direct-to-S3** (API never proxies large bytes); minimize cross-AZ/region transfer |
| **Observability** | sample high-volume traces; tier log retention; cardinality control on metrics |
| **Providers** | negotiate committed rates (LLM, Datadog) at volume; dedicated email IPs only when justified |

## 13.3 Cost monitoring & governance

```
Cost dashboards sit BESIDE reliability dashboards (IP8). Track:
  • spend by service + by provider vs BUDGET (alert on burn)
  • AI cost / active user (the unit economic that must stay healthy)
  • storage growth (append stores) + transfer
Governance: budget guards can shed low-priority AI load first; anomalies page like reliability alerts.
Every scale decision (Part 10) includes its cost delta; no scaling without a cost view.
```

## 13.4 Reserved vs on-demand vs spot (decision)

| Capacity | Use | Trade-off |
|---|---|---|
| On-demand | early/spiky, unpredictable | flexible, priciest |
| Reserved / Savings Plans | steady baseline (RDS, baseline Fargate) at growth+ | commitment for big discount |
| Spot | interruptible batch (embeddings, analytics ETL) | cheap, can be reclaimed — never for the Loop |

## 13.5 Cost laws

1. AI is the dominant cost; route/cache/batch/budget it relentlessly — without ever blocking the Loop.
2. Cost is monitored, budgeted, and alerted like reliability; AI-cost/active-user is a first-class metric.
3. Commit (reserved/savings) for steady baselines; spot only for interruptible batch.
4. Every scaling step carries a cost delta; tiered storage + CDN + direct-to-S3 keep data/network cheap.
5. Cost optimization never compromises score integrity, consent, or the Loop.

---

# PART 14 — DEVELOPER WORKFLOW

> Trunk-based, short-lived branches, Conventional Commits, CODEOWNERS-gated review, automated release. Optimized for a small team shipping safely and fast (Linear/GitHub ethos).

## 14.1 Branching strategy

```
TRUNK-BASED:  main is always releasable. Work on SHORT-LIVED feature branches (hours–days).
  feature/*  → PR → preview env → review → squash-merge to main → auto-deploy to staging → prod (gated).
  release/*  → only if a stabilization branch is ever needed (rare; trunk + flags usually suffices).
  hotfix/*   → branched from the release tag for SEV-1 (Part 8.4).
WHY trunk-based over Git Flow: fewer long-lived branches = less merge hell, faster integration, safer
   continuous delivery (matches CI/CD Part 5). Long-lived branches are an anti-pattern here.
```

| Model | Verdict | Why |
|---|---|---|
| **Trunk-based (adopted)** | ✓ | continuous delivery, small PRs, flags for incomplete work |
| Git Flow | ✗ (heavy) | long-lived develop/release branches slow integration for a small team |
| GitHub Flow (light) | ≈ | essentially trunk-based; we add preview envs + release automation |

## 14.2 PR review & CODEOWNERS

| Rule | Detail |
|---|---|
| Small PRs | single-concern, described (what/why); big PRs discouraged |
| Required checks | CI green (lint/type/unit/contract/security/e2e) before merge |
| **CODEOWNERS** | changes to `packages/contracts`, `readiness-engine`, `infra`, Zone F require the owning team's review |
| Score/AI changes | require eval-gate pass + **SCORE-OPS sign-off** (BE §16.4) |
| Review checklist | the BE §17.7 checklist (boundaries, idempotency, authz, untrusted input, observability, migrations) |

## 14.3 Conventional Commits & versioning

```
feat: …   fix: …   chore: …   refactor: …   docs: …   perf: …   (+ scope, e.g. feat(readiness): …)
  → drives automated SEMANTIC VERSION bumps + CHANGELOG generation (Part 5.6).
Breaking change (BREAKING CHANGE: / feat!) → major bump + a versioning plan (API §17: expand→migrate→contract).
```

## 14.4 Release branches & versioning discipline

| Concern | Approach |
|---|---|
| Release | continuous from `main`; tagged, versioned, changelog'd automatically |
| Contracts | versioned in `packages/contracts`; breaking = new version + dual-run (AC-6) |
| Deployables | each app semantically versioned; the same artifact promoted across envs |
| Rollback | redeploy last-good tag; flags for behavior (Part 8) |

## 14.5 Developer workflow laws

1. Trunk-based; short-lived branches; `main` always releasable; incomplete work behind flags.
2. Small, single-concern PRs; CI-green + CODEOWNERS required to merge.
3. Contract/Engine/infra/Zone F changes need owning-team review; score/AI need SCORE-OPS sign-off.
4. Conventional Commits drive automated versioning + changelogs.
5. Build once, promote the same artifact; roll back by redeploying last-good.

---

# PART 15 — RELIABILITY ENGINEERING

> SRE discipline: measure what users feel (SLIs), promise it (SLOs), spend the gap deliberately (error budgets). Targets flow from NFR-P / NFR-R.

## 15.1 SLIs (what we measure)

| SLI | Definition |
|---|---|
| Availability | successful requests / total, per critical surface |
| Latency | p95/p99 of read/write/stream vs NFR-P |
| Freshness | time from evidence → new score snapshot (NFR-P-06) |
| Correctness (score) | reproducibility + Validity Console health (drift/DIF) |
| Durability | artifact/snapshot loss rate (target: zero; 11-nines) |
| AI degradation | fallback rate vs hard-failure rate |

## 15.2 SLOs (what we promise) — from NFR-P/R

| Surface | SLO |
|---|---|
| Core app API | **99.9%** availability/month; p95 read ≤300ms, write ≤600ms |
| Readiness Engine | 99.9%; score update ≤10s p90 (NFR-P-06) |
| Mentor stream | first token ≤3s p90; always a fallback (NFR-P-04) |
| Reviewer async | ≤60s p90; never blocks the Loop (NFR-P-05) |
| Auth / Billing | very high; correctness-critical |
| Data durability | 11-nines (NFR-R-03) |

## 15.3 Error budgets

```
Availability SLO 99.9%/month ⇒ ERROR BUDGET ≈ 0.1% (~43 min/month).
POLICY:
  • budget healthy   → ship features at normal pace.
  • budget burning fast → freeze risky launches; prioritize reliability work until recovered.
  • budget exhausted → change-freeze except reliability/security fixes.
AI FALLBACKS are NOT budget burn — a graceful degradation is success, not failure (IO-4).
Only HARD failures (no fallback, user blocked) consume the budget.
```

## 15.4 Availability targets & composition

```
Core Loop availability is what matters. It is composed of many dependencies, each with a breaker+fallback,
   so the Loop's effective availability EXCEEDS any single AI provider's. The score read/write path
   (Engine + append stores + Postgres) gets the tightest budget; AI surfaces get budget on HARD failures only.
```

## 15.5 Incident management & recovery objectives

| Objective | Target | Reference |
|---|---|---|
| MTTR | minutes (feature) via kill-switch; hours (infra) via runbooks | Part 9 |
| RPO | ≤24h (tighter for score/evidence) | §2.6 |
| RTO | ≤4h | §2.6 |
| Postmortems | blameless, action-tracked, for every SEV-1/2 | Part 9 |
| Game-days | scheduled chaos + DR drills validate the above | §2.6, BE §16 |

## 15.6 Reliability laws

1. Measure SLIs users feel; promise SLOs from NFR; spend the error budget deliberately.
2. AI graceful degradation is success, not budget burn; only hard user-blocking failures count.
3. The score path gets the tightest budget; the Loop's availability exceeds any single provider's.
4. MTTR is minutes via kill-switches + runbooks; RPO ≤24h / RTO ≤4h, tested by game-days.
5. Every SEV gets a blameless postmortem with tracked action items.

---

# PART 16 — FUTURE INFRASTRUCTURE ROADMAP

> How infrastructure grows with the waves — always additively, never breaking the invariants (IO-8). Wave tags: **W2**, **W3**, **W4+**.

## 16.1 Roadmap by capability

| Capability | Stage | Notes |
|---|---|---|
| **Multi-region** | ~1M → 10M | active-passive DR → active + cell-based + per-region primaries; **score writes stay home-region** (§2.5) |
| **Multi-cloud** | W4+ (only if forced) | providers sit behind abstractions (queue, storage, flags, secrets) so portability exists; multi-cloud is adopted only for a hard requirement (resilience mandate / enterprise), never for its own sake — the ops tax is real |
| **Enterprise deployments** | W3 | SSO/SCIM (WorkOS), SOC 2 evidence, data-residency regions, per-tenant isolation + cost accounting; org data never crosses its region |
| **Self-hosted / VPC deployments** | W3+ (select enterprise) | a packaged deployment (the same IaC modules + images) into a customer VPC; the Engine + append-store invariants travel unchanged; heavy support cost — offered selectively |
| **Edge computing** | W2+ | push more public-portfolio + static + read-cache to the edge (CDN/edge functions); keep score/consent logic central (never at the edge) |
| **AI infrastructure** | W2 → W4+ | dedicated vector store; fine-tuned routing/integrity models; **regional inference** for latency/cost/residency; eventually self-hosted/open models behind the same Gateway (AI §9); bounded agentic execution infra (sandboxed) as agency matures (AI §3.6) |

## 16.2 Roadmap decision guards

```
Before adopting any of the above:
  • Does a measured need justify the ops tax? (IO-10 — never speculative)
  • Do the invariants survive unchanged? (IO-8 — score isolation, append-only, consent, one-owner)
  • Is it behind an abstraction so it's reversible? (multi-cloud/self-host portability)
  • Is there a cost model + a reliability model + a runbook before GA?
```

## 16.3 What never changes (across every future stage)

```
Score-write isolation · append-only evidence + immutable snapshots + replay recovery ·
consent-gated fail-closed Graph · one owner per store · reproducible scoring (pinned model versions) ·
AI never blocks the Loop · Zone F hard-isolated · everything IaC + observable + audited.
These are correctness, not performance — they hold identically at 100 users and 10M (IO-8).
```

## 16.4 Roadmap laws

1. Every infra addition is additive and invariant-preserving.
2. Multi-region/multi-cloud/self-host are adopted only on measured need, behind abstractions.
3. Score, consent, and integrity logic stay central — never pushed to the edge.
4. New AI infra stays behind the governed Gateway; agency infra grows only as safety/eval mature.
5. Nothing ships to GA without a cost model, a reliability model, and a runbook.

---

## Appendix A — Infrastructure quick reference

```
Cloud:      AWS · single-region multi-AZ (MVP) → active-passive DR → multi-region active + cells (10M)
Compute:    ECS/Fargate → EKS · immutable versioned images · rolling(app)/canary(Engine)
Data:       Postgres (one per context, multi-AZ) · append stores (immutable, PITR, replay) · Redis · S3(11-nines)
             · pgvector→dedicated[W2] · FTS→OpenSearch[W2] · outbox→SQS/Redis Streams→Kafka[1M]
Edge:       Route 53 · CloudFront + WAF · ALB → BFF (one public door) · SSE/WS streaming
Isolation:  Readiness Engine (isolated subnet) · Zone F (separate deploy+IdP+MFA) · egress allowlist
Delivery:   monorepo (Turborepo/pnpm + Python) · GitHub Actions · preview per PR · build-once/promote
Deploy:     progressive + health/SLO-gated + auto-rollback · flags(OpenFeature) · migrations expand→contract
Observe:    OpenTelemetry → Datadog/Grafana · Validity Console · immutable WORM audit · runbook per alert
Secure:     least-privilege IAM · KMS encryption · rotated scoped secrets · signed images/SBOM · GDPR/DPDP(+SOC2[W3])
Reliability: 99.9% · p95 read≤300ms/write≤600ms · score≤10s · RPO≤24h · RTO≤4h · error-budget policy
Invariants:  score-write isolation · append-only+replay · consent fail-closed · one-owner · reproducible ·
             AI-never-blocks · Zone F isolated · all IaC + observable + audited  (hold at 100 → 10M)
```

## Appendix B — Traceability to the knowledge base

| Infra decision | Source |
|---|---|
| AWS · ECS/Fargate→EKS · Terraform · GitHub Actions | Arch §5/§9; BE §2.1 |
| Single-region multi-AZ (MVP) → multi-region (10M) | BE §2.3, §15.1 |
| RPO ≤24h · RTO ≤4h · 11-nines · daily+PITR+game-days | NFR-R-03/04; BE §14.5 |
| Score-write isolation (isolated Engine) | AP-1; BE-1; API AC-1 |
| Append-only evidence/snapshots · replay recovery | AP-2; DA §5.5; NFR-AU-01 |
| Consent-gated fail-closed Graph | AP-3; NFR-PR-01 |
| One store per context (no shared DB) | AP-7; BE-4 |
| Reproducible scoring (model-version pinning) | AP-8; NFR-AU-03/05 |
| AI never blocks Loop (kill-switches/fallbacks) | AP-4; NFR-R-02; BE §13.6 |
| Zone F separate deploy + IdP + MFA | BE §3.20; AC-9 |
| One public door (ALB→BFF); egress allowlist | API AC-3; API §13; BE §11 |
| Outbox→queue→Kafka; per-user ordering; DLQ | BE §7/§8 |
| Storage: Postgres/Redis/S3/pgvector/OpenSearch | BE §2, §9, §10; DA §6 |
| Observability: OTel→Datadog/Grafana; Validity Console | BE §13; API §14 |
| SLOs (99.9%, p95 read/write, score ≤10s, Mentor/Reviewer) | PRD-2 §D.1 (NFR-P); §D.6 (NFR-R) |
| Deployment: rolling/canary; migrations expand→contract | API §17.2; BE §16 |
| Feature flags (OpenFeature); wave-gating W2/W3 | BE §2.1; FE-9 |
| Cost: AI-dominant; route/cache/batch/budget | BE §15.4; IO-9 |
| Compliance: GDPR/DPDP now; SOC 2 posture [W3] | NFR-C-01/05 |
| Trunk-based, Conventional Commits, CODEOWNERS | BE §17; API §16 |
| Least-privilege IAM; KMS; secret rotation; WORM audit | BE §11; NFR-AU-02 |

---

### End of Infrastructure & DevOps Bible v1.0

**What this document established:** the permanent infrastructure & operations blueprint for AI Foundry — an infrastructure philosophy (Infrastructure-as-Product, managed-first, golden paths, reproducible/immutable, reliability-by-design, security-by-construction, observable-by-default, cost-aware, scale-by-extraction) with named anti-patterns; the full AWS cloud topology across dev→preview→staging→production with a single-region multi-AZ MVP, a multi-region roadmap, and a tested DR posture (RPO ≤24h / RTO ≤4h, 11-nines, replay recovery); a monorepo strategy with IaC, docs, and tooling co-located; a reproducible Dev-Container development environment; a GitHub Actions CI/CD pipeline with per-PR preview envs, eval-gated scoring changes, and health/SLO-gated auto-rollback; every infrastructure component with its why/alternatives/trade-offs/migration; a least-privilege, one-public-door network with an isolated Engine and a separated Zone F; progressive deployment strategies (rolling/canary/blue-green/flags) and expand→migrate→contract migrations; full observability with the Validity Console and runbook-backed incident response; a 100→10M scaling playbook with decomposition triggers and bottleneck fixes; a per-store storage strategy with tested backups, archiving, and typed retention; infrastructure security (IAM, encryption, secret rotation, immutable audit, GDPR/DPDP + SOC 2 posture); cost optimization with AI as the dominant lever; a trunk-based developer workflow; SRE reliability engineering (SLIs/SLOs/error budgets tied to the NFRs); and an additive future roadmap (multi-region, multi-cloud, enterprise/self-hosted, edge, AI infra).

**No implementation code, Terraform, Dockerfiles, or Kubernetes manifests — this is the blueprint those downstream artifacts must follow.**

**Invariants that never change, from 100 users to 10 million:** the Readiness Engine and Zone F are network-isolated · evidence and snapshots are append-only, replicated, and replay-recoverable · consent gates the Graph fail-closed · one owner per store · scoring is reproducible with pinned model versions · AI never blocks the Loop · everything is IaC, observable, and audited.

*This is the Infrastructure & DevOps Bible for AI Foundry v1.0. Extend it; do not dilute it.*
