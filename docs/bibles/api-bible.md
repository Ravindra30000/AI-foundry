# AI Foundry — API Architecture & Contract Bible

### Version 1.0 · The permanent blueprint for how every service in AI Foundry communicates

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Market Research, Competitive Analysis, Product Strategy, **Product Bible**, **Readiness Engine Research & Design**, **PRD Part 1 & 2**, **Engineering Architecture v1.0**, **Brand Design System v1.0**, **UX Bible v1.0**, **Frontend Architecture Bible v1.0**, **Backend Engineering Bible v1.0**, **AI Architecture Bible v1.0**, **Data Architecture Bible v1.0**. On conflict, the upstream document wins and this document is corrected.
>
> **What this is:** the complete **contract layer** — API philosophy, the public/edge and internal transport model, versioning, error/consistency envelopes, pagination/filtering/sorting, the full service map, an endpoint catalog for every service, the authentication/readiness/learning/portfolio/community/AI surfaces, webhooks, event APIs, SDK strategy, API security, observability, performance, governance, versioning, and the future roadmap.
>
> **What this is NOT (by instruction):** not implementation, not backend code, not OpenAPI/AsyncAPI YAML, not database schema, not SQL, not Dockerfiles. Request/response *examples* appear as illustrative JSON to fix the **contract shape** — they are documentation of the wire contract, not code to run. Every endpoint is described as a **contract** (purpose, consumers, request, response, authn, authz, limits, caching, errors, versioning), never as a handler.
>
> **Inherited hard invariants (non-negotiable at every scale, from upstream):**
> - **Score-write isolation** — no external API can write a score; the Readiness Engine is the only writer (AP-1 / BE-1 / GL-3).
> - **Append-only evidence & immutable snapshots** — capability is event-sourced; history is read, never mutated (AP-2 / DA-2).
> - **Consent gates the Graph** — no API projects to the Graph without active consent, fail-closed (AP-3 / GL-4 / NFR-PR-01).
> - **One owner per entity** — every resource is served by exactly one owning service; no cross-owner reads (AP-7 / BE-4 / DA-9).
> - **Reproducible scoring** — score reads are deterministic given inputs + model version (AP-8 / DA-3).
> - **AI never blocks the Loop** — every AI endpoint has a typed fallback and a bounded budget (AP-4 / GL-5).
> - **The client holds no authority** — the edge validates; services authorize and enforce (FE-3).
>
> **Citations:** `Arch §x` (Engineering Architecture), `Bible §x` (Product Bible), `Engine §x`, `PRD-1/2 §x`, `UX §x`, `FE §x` (Frontend Bible), `BE §x` (Backend Bible), `AI §x` (AI Bible), `DA §x` (Data Bible).

---

## 0. API Non-Negotiables (the contract constitution)

These sit above all 18 parts. When parts conflict, these decide. They are the API-layer expression of the inherited invariants.

| # | Rule | Source |
|---|---|---|
| AC-1 | **No score-write endpoint exists.** Readiness is read-only at every public and internal API surface; the only mutation path is the Engine's internal command pipeline (not an API). | AP-1; BE-1; GL-3 |
| AC-2 | **Contracts are the only cross-context coupling.** Services talk via versioned gRPC (sync read) and events (async) in `libs/contracts`; never by reaching into another service's store. | BE-4; DA-9 |
| AC-3 | **One public door.** The BFF is the only internet-exposed API; internal services are never directly reachable from clients. | BE §6.6; FE §2 |
| AC-4 | **Idempotent by contract.** Every unsafe method (POST/PUT/PATCH/DELETE) accepts and honors an `Idempotency-Key`; retries never double-effect. | BE-5; DA §5.6 |
| AC-5 | **Consent & entitlement are fail-closed gates.** On any doubt, the API denies; a stale "allowed" is never served for a Graph projection or a plan-gated action. | AP-3; BE §12.3 |
| AC-6 | **Backward compatible, additive-only.** Contracts expand→migrate→contract; no field is removed or repurposed in a live version; breaking change ⇒ new major version. | BE-9; Arch §5.12 |
| AC-7 | **Untrusted input by default.** Artifact/AI/community/web content entering any endpoint is data, never instructions; validated, escaped, framed. | Arch §7.7; AI §8.3; FE-7 |
| AC-8 | **Every endpoint degrades.** AI and non-critical dependencies fail to a typed fallback within a budget; the Loop always proceeds. | AP-4; GL-5 |
| AC-9 | **Observable & audited by default.** Every request carries a correlation id end-to-end; every privileged action is authorized *and* written to the immutable audit log. | BE-8; BE §11.8 |
| AC-10 | **Uniformity is the feature.** One error envelope, one pagination style, one versioning rule, one auth scheme — applied identically across all services. | BE §17.2 |

---

# PART 1 — API PHILOSOPHY

> The reasoning behind every contract decision. Nine principles, each with the *why*.

## 1.1 The principles

| # | Principle | What it means | **Why it exists** |
|---|---|---|---|
| AP1 | **Contract-first** | the schema (gRPC proto / edge contract) is written and reviewed before the handler; consumers code against the contract | a 10-year, multi-consumer system (web, mobile[W2], SDK, enterprise[W3]) cannot afford implementation-defined APIs; the contract is the product surface |
| AP2 | **One door, many rooms (BFF edge + gRPC core)** | clients speak REST/JSON to one BFF; services speak typed gRPC internally | protects a 4-engineer team from N public surfaces (BE §6.6); typed internal comms keep the seams honest (BE-4) |
| AP3 | **Uniform by construction** | identical envelope, errors, pagination, versioning, auth everywhere | consistency is how a small team stays fast and how consumers stay sane (AC-10) |
| AP4 | **Least authority at the edge** | the client validates shape only; every decision (authz, consent, plan, score) is made server-side | the client holds no authority (FE-3); the score is judged-upon and must be unforgeable (AC-1) |
| AP5 | **Evidence-shaped, not CRUD-shaped** | write endpoints record *what happened* (submit artifact, complete challenge) and emit events; reads are projections | the Engine is an evidence pipeline (Engine 2.3); modeling verbs-that-happened keeps the append-only truth intact (AP-2) |
| AP6 | **Async where it's honest** | slow/expensive work (AI review, exports, score compute) returns a job and streams/notifies; never a blocking spinner masquerading as sync | the sub-15-min Loop must stay fast (FE §1); Reviewer async ≤60s never blocks (NFR-P-05) |
| AP7 | **Fail-closed on trust, fail-open on comfort** | consent/entitlement/authz deny on doubt; non-critical enrichments degrade to a typed fallback | privacy and score integrity are existential (Bible C14); UX niceties are not (AC-5/AC-8) |
| AP8 | **Versioned & compatible for a decade** | additive change by default; deprecation is announced, dual-run, and sunset with headers | enterprise contracts (W3) and an SDK cannot break silently (BE-9) |
| AP9 | **Observable & governed** | every call traced/metered; every contract reviewed against a checklist; the Validity Console is fed by APIs, not scraped | you cannot operate or trust a scoring API you can't see (BE-8); governance keeps 14 services coherent |

## 1.2 REST vs GraphQL vs gRPC — the decision (locked)

The transport question is settled by upstream: **gRPC internal, REST/JSON at the BFF edge, GraphQL deferred** (Arch §9; BE §2.1 "internal transport"; FE §2).

```
DECISION TREE — "what transport does this call use?"

Is the caller a browser/mobile/3rd-party client?
├─ YES ─▶ REST/JSON over HTTPS through the BFF        (public edge contract, Part 3+)
│         └─ needs a token stream from a model? ─▶ SSE   (Mentor tokens, score updates; §9)
│         └─ needs bidirectional live sync?     ─▶ WebSocket (live workspace; §9)
└─ NO (service ↔ service, same trust zone)
          └─ synchronous read/command? ─▶ gRPC (typed, contracts registry)   (BE §2.1)
          └─ "something happened"?      ─▶ EVENT on the bus (async, Part 11)  (BE §7)
```

| Option | Verdict | Why |
|---|---|---|
| **REST/JSON at the edge** | **Adopted** | universal client support, cacheable GETs, SEO-friendly public portfolio, simple for the SDK and enterprise consumers; the BFF composes/reshapes for the client (FE §2) |
| **gRPC internally** | **Adopted** | typed, fast, contract-first service-to-service comms; schema registry enforces compatibility (BE-9) |
| **SSE / WebSocket** | **Adopted, scoped** | SSE for one-way token/score streams (simple, HTTP-native); WebSocket only where bidirectional (live workspace) — matches FE §2 realtime row |
| **GraphQL federation** | **Deferred (revisit W2/W3)** | powerful but heavy governance for a 4-engineer team; the BFF already solves client-shaping. Revisit only if client data-needs across web/mobile/enterprise converge enough to justify the operational tax (ADR-12) |

**Rule:** the edge is REST; the core is gRPC + events; streaming is SSE (one-way) or WebSocket (bidirectional). No public GraphQL surface in v1.

## 1.3 Consistency — the response envelope

Every REST edge response — success or failure — is uniform (AC-10). The envelope carries the resource plus a stable metadata block; errors use the problem object of §1.4.

```jsonc
// Success (single resource)
{
  "data":  { /* the resource, owner-defined shape */ },
  "meta":  {
    "request_id": "req_01J...",         // == correlation id, echoed on every response (AC-9)
    "api_version": "1",
    "served_at": "2026-07-06T10:00:00Z",
    "cached": false
  }
}

// Success (collection) — see §1.6 pagination
{
  "data": [ /* items */ ],
  "meta": { "request_id": "req_01J...", "api_version": "1" },
  "page": { "next_cursor": "eyJ...", "has_more": true, "limit": 20 }
}
```

| Envelope rule | Detail |
|---|---|
| `data` always present on success | single object or array; the resource shape is owned by the serving service (AC-2) |
| `meta.request_id` always present | equals the correlation id propagated end-to-end (AC-9); clients quote it in support |
| `meta.cached` | signals a read served from cache; the **score is never optimistic** and its cache is read-only (BE §12.3) |
| No envelope on streams | SSE/WebSocket frames are typed events, not enveloped bodies (§9) |
| No naked arrays | collections are always under `data` with a `page` block (stable for evolution, AC-6) |

## 1.4 Error handling — one shape, everywhere

Errors follow a single problem object (RFC-9457-style, described here — not generated). The edge maps internal domain errors (BE §5.6) to a safe, typed transport error; internal detail goes to logs/traces, never to the client (BE-7).

```jsonc
{
  "error": {
    "type":     "consent_required",              // stable machine code (snake_case, never renumbered)
    "title":    "Consent is required to continue",
    "status":   409,                              // HTTP status
    "detail":   "Graph projection needs active consent (b).",  // user-safe
    "instance": "req_01J...",                     // correlation id
    "errors":   [ { "field": "consent_scope", "code": "missing" } ], // optional field-level
    "retryable": false,
    "docs": "https://docs.aifoundry.io/errors/consent_required"
  }
}
```

### 1.4.1 Canonical status usage

| Status | Meaning in AI Foundry | Example `type` |
|---|---|---|
| 200 | OK (read/command result) | — |
| 201 | Created | `attempt_started` |
| 202 | Accepted — async job started (§9) | `review_queued`, `export_queued` |
| 204 | No content (idempotent delete / ack) | — |
| 304 | Not modified (ETag/conditional read) | — |
| 400 | Malformed request (shape/validation) | `validation_failed` |
| 401 | Unauthenticated (missing/expired token) | `token_expired` |
| 403 | Authenticated but not permitted (RBAC/ABAC/plan) | `plan_limit_reached`, `forbidden` |
| 404 | Not found *or* not visible to this actor (no existence leak) | `not_found` |
| 409 | State conflict / precondition | `consent_required`, `already_completed` |
| 410 | Gone (sunset API version) | `version_sunset` |
| 422 | Semantically invalid (business rule) | `byow_quality_failed`, `integrity_quarantined` |
| 423 | Locked (confidential / under review) | `confidential_locked` |
| 429 | Rate / budget limited | `rate_limited`, `ai_budget_exceeded` |
| 500 | Unexpected server error (no detail leaked) | `internal_error` |
| 503 | Dependency down, degraded — retry or fallback served | `dependency_unavailable`, `ai_fallback_served` |

### 1.4.2 Error laws

1. `type` is a **stable machine code**; titles/details may be localized/reworded, codes never change (AC-6).
2. **No existence leakage**: unauthorized access to a resource you may not see returns `404`, not `403` (BE §6; privacy).
3. **Retryable is explicit**: `retryable` + `Retry-After` on 429/503 so SDKs back off correctly (§12).
4. **AI degradation is a 200 with a labeled fallback where the Loop must proceed** (AC-8); only *hard* failures with no fallback surface as 503.
5. Internal stack/detail never crosses the edge (BE-7); the `request_id` links the client to the full trace.

## 1.5 Naming conventions

| Concern | Convention | Example |
|---|---|---|
| Base URL (edge) | `https://api.aifoundry.io/v{major}` | `.../v1` |
| Resource collections | plural, kebab-lowercase nouns | `/challenge-attempts`, `/roadmap-items` |
| Resource item | collection + id | `/challenge-attempts/{attemptId}` |
| Sub-resources | nested under owner | `/portfolios/{id}/items` |
| Actions that aren't CRUD | verb sub-path (evidence-shaped, AP5) | `/challenge-attempts/{id}:submit`, `/assessments/{id}:answer` |
| Query params | snake_case | `?profession=pm&sort=-created_at` |
| JSON fields | snake_case | `next_cursor`, `model_version` |
| IDs | prefixed, sortable (ULID-style) | `att_01J...`, `snap_01J...`, `port_01J...` |
| Timestamps | ISO-8601 UTC, `_at` suffix | `created_at`, `served_at` |
| Enums | lower_snake, closed set, documented | `level: "emerging"` |
| Booleans | positive `is_`/`has_` | `is_confidential`, `has_more` |
| Headers (custom) | `X-` for platform, standard where they exist | `Idempotency-Key`, `X-RateLimit-Remaining` |

**Colon-verb rule (AP5):** state-changing operations that are *not* a clean resource create/update use the `:verb` suffix (`:submit`, `:complete`, `:publish`, `:answer`, `:regenerate`). This keeps evidence-producing actions legible and prevents pretending a domain event is a REST PUT.

## 1.6 Pagination

**Cursor-based by default** (stable under inserts, matches append-only stores DA §5; avoids offset drift on the evidence/notification/feed timelines).

```
GET /notifications?limit=20&cursor=eyJ0cyI6...           (first page: omit cursor)
→ 200 { "data": [...], "page": { "next_cursor": "eyJ...", "has_more": true, "limit": 20 } }
GET /notifications?limit=20&cursor=eyJ...                 (next page: pass next_cursor)
```

| Rule | Detail |
|---|---|
| Default / max `limit` | default 20, max 100 (per-endpoint documented) |
| Cursor is opaque | base64 of `(sort_key, tie-break id)`; clients never construct it |
| Ordering is stable | every paginated set has a deterministic total order (sort field + id tie-break) |
| Offset paging | **not offered** at the edge (drifts on append); admin exports may use keyset internally |
| Count | `has_more` (boolean) not total counts on hot feeds; exact counts only where cheap/needed |

## 1.7 Filtering

```
GET /workflow-challenges?profession=pm&dimension=automation&level=developing&depth=deep
```

| Rule | Detail |
|---|---|
| Whitelisted fields only | each collection documents its filterable fields; unknown filter ⇒ `400 validation_failed` |
| Equality by default | `?field=value`; repeated param = OR (`?dimension=a&dimension=b`) |
| Ranges | `?created_after=`, `?created_before=` (explicit, no operator soup in v1) |
| Permission-aware | filters run over permission/consent-tagged projections (BE §10.2); results respect requester scope — a filter can never widen visibility |
| Full-text | reserved param `?q=` routes to the Search surface (§Part 3 · Search), not ad-hoc `LIKE` |

## 1.8 Sorting

```
GET /portfolios/{id}/items?sort=-created_at        // '-' = descending
GET /pods/{id}/posts?sort=created_at               // ascending
```

| Rule | Detail |
|---|---|
| `sort` param | comma-separated fields; `-` prefix = descending |
| Whitelisted | only documented sort fields; unknown ⇒ `400` |
| Deterministic | server appends an id tie-break so pagination stays stable |
| Defaults | each collection has a documented default (usually `-created_at`) |
| Score ordering | leaderboards/rankings are **not** offered on raw scores (anti-gaming, Bible); any ranking is Graph-served and consent-safe (AC-1/AC-5) |

---

# PART 2 — COMPLETE SERVICE MAP

> The 14 API-facing service areas map onto the 21 bounded contexts (S-01…S-21) defined in BE §3 / Arch §1.4. Each area names its **owning context(s)**, its **API posture** (read/write/read-only/internal-only), its **primary consumers**, and its **wave**. No new services are invented here — this is the contract projection of the existing domain map (AC-2).

## 2.1 Service map at a glance

| # | API Service Area | Owning bounded context(s) | API posture | Primary consumers | Wave |
|---|---|---|---|---|---|
| 1 | **Identity** | S-01 Identity · S-02 Users/Profiles/Consent | read + write; **PDP internal-only** | BFF, all services (authz), SDK | MVP |
| 2 | **Readiness** | S-04 Readiness · (S-05 Integrity internal) | **read-only at edge**; write path is Engine-internal (AC-1) | BFF, Portfolio, Roadmap, Analytics | MVP |
| 3 | **Assessment** | S-03 Assessment | read + write (evidence-shaped) | BFF | MVP |
| 4 | **Learning** | S-08 Learning · S-09 Roadmap | read + write | BFF | MVP |
| 5 | **Projects / Work** | S-06 Workflow-Catalog · S-07 Work Session | read + write (evidence-shaped) | BFF, Portfolio, Community | MVP |
| 6 | **Portfolio** | S-13 Portfolio · (S-19 Certification [W2]) | read + write; **public read** for published pages | BFF, public web (SEO), employers[W2] | MVP |
| 7 | **Community** | S-12 Community | read + write | BFF | MVP (light) |
| 8 | **AI** | S-11 AI Gateway · S-10 Mentor | read + write; **streaming + async** | BFF, Work, Readiness (internal) | MVP |
| 9 | **Organizations** | S-21 Enterprise | read + write; org-scoped | BFF, enterprise admins | **W3** |
| 10 | **Billing** | S-15 Billing | read + write; **Stripe-webhook ingress** | BFF, Identity (claims) | MVP |
| 11 | **Notifications** | S-14 Notification | read + write (prefs) | BFF, all producers (internal) | MVP |
| 12 | **Admin / Ops** | S-18 Admin/Ops (**Zone F**) | internal-only, separate deploy + IdP + MFA | internal console (CURATOR/ASSESS/MOD/SCORE-OPS/SUPPORT/ADMIN) | MVP |
| 13 | **Analytics** | S-17 Analytics | **read-only** (aggregates) | BFF (dashboards), internal, enterprise[W3] | MVP |
| 14 | **Search** | S-16 Graph (recommend) + search projections (from S-06/07/12) | **read-only** | BFF | MVP (internal) → W2 (global) |

> Contexts not surfaced as their own edge area — **S-05 Integrity**, **S-16 Graph (projection side)**, **S-20 Creator [W2]** — are internal/governance and appear only as internal APIs (§Part 11 events, §Part 13 security) or fold into an area above (Creator → Projects/Portfolio at W2).

## 2.2 Consumer classes (who calls the API)

| Consumer | Speaks | Trust | Notes |
|---|---|---|---|
| **Web/mobile client** (via BFF) | REST/JSON, SSE, WS | user token | the only public path; BFF composes for the client (FE §2) |
| **BFF → services** | gRPC | service identity + user context | contract-registry typed (BE §2.1) |
| **Service → service** | gRPC (sync read) / events (async) | mTLS at scale + PDP | one owner per entity (AC-2) |
| **Public web (unauthenticated)** | REST GET | anonymous | only published portfolio + public catalog/marketing reads |
| **Partner / SDK** [W2] | REST/JSON | API key + scopes | rate-limited, versioned, webhook-capable (§Part 10, §12) |
| **Enterprise** [W3] | REST/JSON + SSO | org-scoped token | permissions never cross org boundary (BE §6.4) |
| **Zone F console** | REST/JSON over separate deploy | separate IdP + MFA | privileged, fully audited (AC-9) |

## 2.3 Service dependency map (contract edges)

```
                         ┌──────────── BFF (public REST/SSE/WS edge, AC-3) ────────────┐
   client ─▶ REST ──────▶│  composes · authn (JWT/JWKS) · coarse rate-limit · shaping   │
                         └───┬───────┬───────┬───────┬───────┬───────┬───────┬──────────┘
                    gRPC ▼   ▼       ▼       ▼       ▼       ▼       ▼       ▼
          Identity  Assessment  Learning  Projects  AI-Gateway  Portfolio  Community  Billing  Notif
             │(PDP)     │          │        │(Work)     │          │          │         │       │
             │          └──▶ Readiness ◀────┴───────────┴─ proposes evidence ─┘         │       │
             │                (read-only edge; INTERNAL write via Engine pipeline, AC-1)         │
             │                     ▲                                                             │
             ▼                     │ (Integrity gate, internal)                                  ▼
        entitlement claims ◀───────┴─ Graph (consent-gated projection, AC-5) ── Analytics ── Admin/Ops (Zone F)

Legend:  ─▶ sync gRPC/REST call     events flow on the bus (Part 11), not drawn here.
Law: Readiness has NO external write edge. Graph is never written by a client. (AC-1/AC-5)
```

## 2.4 Ownership law (restated for APIs)

```
✓ Every resource path is served by exactly ONE owning service (AC-2 / AP-7).
✓ Cross-area references are by ID + the owner's read API / a read model — never a cross-owner JOIN (DA-9).
   e.g. a Portfolio item stores artifact_id; the Portfolio API resolves previews via Work's read model.
✗ No endpoint reads another context's private store directly.
✗ No endpoint writes a score, writes the Graph without consent, or holds score-write in a token (AC-1/AC-5).
```

---

# PART 3 — ENDPOINT CATALOG (the contract card format)

> The catalog is expressed as **contract cards**. Every service's endpoints below (Parts 3.x) use the same ten-field card so the surface is uniform (AC-10). Parts 4–9 then deep-dive the highest-traffic surfaces (Auth, Readiness, Learning, Portfolio, Community, AI) with sequence diagrams and request/response examples.

## 3.0 The contract card (template)

| Field | Meaning |
|---|---|
| **Purpose** | the one job this endpoint does (evidence-shaped where it mutates, AP5) |
| **Consumers** | who calls it (§2.2 classes) |
| **Request** | method + path + key params/body fields (shape, not schema) |
| **Response** | success status + key `data` fields (shape, not schema) |
| **Authentication** | token type required (or anonymous) |
| **Authorization** | RBAC role + ABAC checks (ownership/consent/plan/org) evaluated by PDP |
| **Rate limits** | tier + notable per-action caps |
| **Caching** | edge/read cache behavior + invalidation event |
| **Errors** | the notable `type` codes this endpoint returns |
| **Versioning** | stability + any wave-gating/flags |

## 3.1 Identity service — endpoint map (S-01/S-02)

| Method + Path | Purpose | Authn | Key authz / notes |
|---|---|---|---|
| `POST /auth/register` | begin account (email+password / OAuth / magic-link) | anon | rate-strict; no enumeration (§4) |
| `POST /auth/verify-email` | confirm email (gates Graph + publish) | anon (token) | single-use token |
| `POST /auth/login` | authenticate → access+refresh | anon | lockout/backoff |
| `POST /auth/token:refresh` | rotate refresh, issue access | refresh | reuse ⇒ revoke family (§4.2) |
| `POST /auth/logout` / `:logout-all` | end session / all sessions | access | bumps token version |
| `POST /auth/oauth/{provider}:callback` | OAuth exchange | anon | explicit link, never silent merge |
| `POST /auth/mfa:enroll` / `:verify` | TOTP setup/verify | access | mandatory Zone F |
| `POST /auth/password:reset-request` / `:reset` | recovery | anon (token) | invalidates sessions |
| `GET /me` | current profile + entitlement hints | access | self only |
| `PATCH /me` | update profile/settings | access | self; handle uniqueness |
| `POST /me:change-profession` | re-baseline profession | access | confirmed ⇒ re-baseline event |
| `GET /me/sessions` · `DELETE /me/sessions/{id}` | list/revoke sessions | access | self |
| `POST /me/consent:grant` · `:revoke` | consent capture (gates Graph) | access | versioned; fail-closed (AC-5) |
| `POST /me:request-export` · `:request-deletion` | DSAR flows | access | grace-period reversible delete |
| `POST /internal/authz:check` | **PDP** — actor×verb×object decision | **service** | internal-only; never client-exposed |

## 3.2 Readiness service — endpoint map (S-04) · READ-ONLY at edge (AC-1)

| Method + Path | Purpose | Authn | Key authz / notes |
|---|---|---|---|
| `GET /readiness/me` | current composite + subscores + CI + level | access | self; **read-only** |
| `GET /readiness/me/dna` | Score DNA (evidence lineage, transparency) | access | self; explainability (AI §1.4) |
| `GET /readiness/me/history` | snapshot timeline (append-only, immutable) | access | self; cursor-paginated |
| `GET /readiness/me/snapshots/{snapshotId}` | one immutable snapshot | access | self; pins model_version |
| `GET /internal/readiness/{profileId}` | consented read for Portfolio/Analytics | service | consent + purpose-scoped |
| — **(no POST/PUT/PATCH/DELETE on scores — by law)** — | writes happen only via the Engine's internal evidence pipeline | — | AC-1 / GL-3 |

## 3.3 Assessment service — endpoint map (S-03)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `POST /assessments:start` | begin baseline/reassessment (CAT) | access | baseline mandatory to activate |
| `GET /assessments/{id}/next-item` | serve next least-certain item | access | exposure-controlled; ≤500ms (NFR-P-08) |
| `POST /assessments/{id}:answer` | submit response + timing | access (idempotent) | answers never echoed |
| `POST /assessments/{id}:complete` | finalize → evidence to Engine | access | emits `AssessmentCompleted` |
| `POST /assessments/{id}:pause` / `:resume` | resumability (GL-2) | access | — |
| `GET /assessments/{id}` | status/progress | access | self |

## 3.4 Learning service — endpoint map (S-08 Learning · S-09 Roadmap)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /today` | the Today doc (mission + streak + next) | access | ≤1.5s (NFR-P-07); cached, event-invalidated |
| `GET /roadmap` | ordered transparent plan | access | uncertainty+goal driven |
| `POST /roadmap:regenerate` | regenerate plan | access | PRO cadence-gated (plan) |
| `POST /roadmap/items/{id}:complete` · `:skip` | advance plan | access (idempotent) | emits items events |
| `GET /missions/today` · `POST /missions/{id}:complete` | daily habit loop | access (idempotent) | first loop never limited (BR-002) |
| `GET /streak` | current/longest/last-active | access | timezone-anchored |

## 3.5 Projects / Work service — endpoint map (S-06/S-07)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /workflow-challenges` | browse catalog (filter/sort/facets) | access/anon | permission-tagged projection |
| `GET /workflow-challenges/{id}` | challenge detail | access | versioned def |
| `POST /challenge-attempts:start` | begin an attempt | access | PRO/PRO+ gates (never first loop) |
| `POST /challenge-attempts/{id}/artifacts:request-upload` | pre-signed S3 PUT URL | access | direct-to-S3 (BE §9.2) |
| `POST /challenge-attempts/{id}/artifacts:finalize` | mark uploaded version READY | access | after scan/validate |
| `POST /challenge-attempts/{id}:submit` | submit for review (async AI) | access (idempotent) | 202 + review job (§9) |
| `POST /challenge-attempts/{id}:complete` | complete → evidence to Engine | access | emits `ChallengeAttemptCompleted` |
| `POST /workflows:byow` | bring-your-own-workflow (quality-gated) | access | must clear quality bar before score/Graph |
| `POST /projects:start` · `GET /projects/{id}` · `:submit` | multi-artifact project lifecycle | access | PRO=1 project gate, PRO+ unlimited (BR-040) |

## 3.6 Portfolio service — endpoint map (S-13, +S-19 [W2])

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /portfolios/me` | private editor view | access | self |
| `PATCH /portfolios/me` | curate (add/remove/reorder items) | access | verify-before-publish |
| `POST /portfolios/me:publish` · `:unpublish` | control public page | access (idempotent) | CDN purge on change |
| `GET /p/{handle}` | **public** portfolio page (SEO) | anon | published + curated only; CDN-fronted |
| `GET /p/{handle}/verify/{artifactId}` | employer verification | anon | provisional labeled; minimal PII |
| `POST /portfolios/me/exports:request` | export bundle (async) | access | 202 + export job (§9) |
| `GET /certifications/me` [W2] | evidence-backed credentials | access | validity-gated |

## 3.7 Community service — endpoint map (S-12)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /pods` · `POST /pods/{id}:join` | discover/join artifact-anchored pods | access | plan-aware |
| `GET /pods/{id}/posts` | pod feed | access | member-scoped |
| `POST /pods/{id}/posts` | post (must anchor an artifact) | access | free-chat guardrail (BR) |
| `POST /pods/{id}/posts/{postId}/feedback` | give feedback | access | — |
| `POST /artifacts/{id}:share` | share into a pod | access | share permission; confidential re-consent (BR-064) |
| `POST /pods/{id}/posts/{postId}:flag` | moderation flag | access | → MOD queue |

## 3.8 AI service — endpoint map (S-11 Gateway · S-10 Mentor)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `POST /mentor/threads` · `GET /mentor/threads/{id}` | open/read coach thread | access | in-domain, grounded |
| `POST /mentor/threads/{id}/messages` | send message → **SSE stream** | access | first token ≤3s (NFR-P-04); caps by plan |
| `POST /ai/review:request` | request artifact review (async) | access/service | 202 + job; ≤60s (NFR-P-05) |
| `GET /ai/jobs/{jobId}` | poll async AI job | access | terminal states + result ref (§9) |
| `POST /internal/ai/generate` · `/optimize` · `/answer` · `/embed` · `/score-holistic` | governed model tasks | **service** | Gateway-only; never writes a score (AC-1) |
| `GET /ai/context/{scope}` | assembled, consented context pack (read) | service | Retriever output; consent-scoped (§9.4) |

## 3.9 Organizations service [W3] — endpoint map (S-21)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `POST /orgs/{id}/members:provision` · `:deprovision` | SCIM-driven membership | org-admin | data portable on deprovision |
| `GET /orgs/{id}/readiness:rollup` | k-anonymous team readiness | org-admin | never crosses org boundary |
| `GET /orgs/{id}/members` | roster | org-admin | org-scoped |
| `POST /orgs/{id}/invitations` | invite | org-admin | — |

## 3.10 Billing service — endpoint map (S-15)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /billing/plan` | current plan + entitlements | access | drives feature gates |
| `POST /billing/checkout:session` | start upgrade (processor secure fields) | access | **card data never touches us** (Stripe) |
| `POST /billing/subscription:change` · `:cancel` | plan FSM transitions | access (idempotent) | grandfather in-flight; first loop free |
| `GET /billing/invoices` | invoice mirror | access | self |
| `POST /webhooks/stripe` | **Stripe ingress** (signed) | signature | reconciled; never toggle entitlement on outage (§10) |

## 3.11 Notifications service — endpoint map (S-14)

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /notifications` | in-app inbox (cursor) | access | actionable/deep-linked |
| `POST /notifications/{id}:read` | mark read | access (idempotent) | — |
| `GET /notifications/preferences` · `PATCH ...` | channel prefs | access | transactional non-optout |
| `POST /internal/notifications:send` | fan-out (producers) | service | hard daily behavioral cap (AG7) |
| `GET /notifications/stream` | **SSE** live inbox | access | one-way push |

## 3.12 Admin / Ops service (Zone F) — endpoint map (S-18) · internal-only

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `POST /console/item-bank:publish` | publish assessment item bank | CURATOR+MFA | audited |
| `POST /console/curation/{id}:approve` | approve BYOW/content | CURATOR+MFA | quality gate |
| `GET /console/moderation/queue` · `:action` | moderation | MOD+MFA | audited |
| `POST /console/score:correct` | **SCORE-OPS correction** (the only score mutation authority — still not a user API) | SCORE-OPS+MFA | audited; reason-required; emits `ScoreCorrected` |
| `POST /console/users/{id}:impersonate` | time-boxed support impersonation | SUPPORT+MFA | logged; **no score/billing write** |
| `GET /console/validity` | Score Validity Console feed | SCORE-OPS+MFA | drift/DIF/adverse-impact |

## 3.13 Analytics service — endpoint map (S-17) · READ-ONLY aggregates

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /analytics/me` | personal progress (North Star Δreadiness) | access | self; from snapshots |
| `GET /internal/analytics/metrics` | funnel/activation/retention read models | service/ADMIN | from event stream only (DA-1) |
| `GET /internal/analytics/validity` | validity/drift metrics | SCORE-OPS | honest gaps, never fabricated |
| `GET /orgs/{id}/analytics` [W3] | enterprise ROI dashboards | org-admin | k-anonymous |

## 3.14 Search service — endpoint map (S-16 + projections) · READ-ONLY

| Method + Path | Purpose | Authn | Notes |
|---|---|---|---|
| `GET /search?q=&type=` | full-text over permissioned projections | access | permission/consent-tagged docs (BE §10.2) |
| `GET /search/suggest` [W2] | autocomplete | access | prefix index |
| `GET /recommendations` | Graph-served next-best (workflows/roadmap) | access | **from Graph domain**, not text index; consent-safe |
| `GET /search/similar/{workflowId}` | pattern/workflow similarity | access | vector (pgvector→dedicated) |

---

# PART 4 — AUTHENTICATION APIs (deep dive · S-01/S-02)

> The backend view is BE §6; this fixes the **wire contract**. The client holds no authority (FE-3); tokens carry identity + entitlement *hints*, never score-write capability (AC-1).

## 4.1 Token model on the wire

| Token | Transport | Lifetime | Contract notes |
|---|---|---|---|
| **Access (JWT)** | `Authorization: Bearer` (SDK/mobile) or httpOnly Secure SameSite cookie (browser) | minutes | JWKS-verifiable offline by services; claims: `sub`, `sid`, `roles`, `ent` (entitlement hints), `tv` (token version) |
| **Refresh (opaque)** | httpOnly cookie / secure store | longer | rotated on every use; server-side revocable; bound to session/device |
| **Service token** | mTLS + short-lived internal JWT | short | for gRPC/internal REST; never leaves the trust zone |

## 4.2 Registration → verification → first token (sequence)

```
Client            BFF/Identity            Notification            Users/Profiles
  │  POST /auth/register  │                     │                      │
  │──────────────────────▶│ validate, hash(Argon2id), create User(UNVERIFIED)
  │                        │────── emit UserRegistered ──────────────▶ (bootstrap profile)
  │                        │──── send verify email ─▶│                 │
  │  201 {status:UNVERIFIED, request_id}           │                  │
  │◀───────────────────────│                        │                  │
  │  (user clicks link)    │                        │                  │
  │  POST /auth/verify-email {token}                │                  │
  │──────────────────────▶│ verify single-use token │                  │
  │                        │──── emit EmailVerified ─┼─────▶ (Graph-eligibility, Portfolio)
  │  200 {status:VERIFIED} │                        │                  │
  │◀───────────────────────│                        │                  │
```

**Request / response — register**
```jsonc
// POST /v1/auth/register
{ "method": "password", "email": "a@ex.com", "password": "•••••", "profession": "pm" }
// 201
{ "data": { "user_id": "usr_01J...", "status": "unverified" },
  "meta": { "request_id": "req_01J...", "api_version": "1" } }
```

## 4.3 Login + refresh rotation (sequence + reuse detection)

```
login ─▶ verify creds (lockout/backoff) ─▶ issue {access, refresh(v1)}                       (200)
refresh(v1) used ─▶ issue {access, refresh(v2)}, INVALIDATE v1                                 (rotation)
refresh(v1) presented again ─▶ REUSE DETECTED ─▶ revoke session family + notify + require re-auth (401 token_reused)
password reset / logout-all / suspend ─▶ bump tv ─▶ all access tokens invalid at next verify
```

```jsonc
// POST /v1/auth/token:refresh   (refresh cookie or body)
// 200
{ "data": { "access_expires_in": 900 }, "meta": { "request_id": "req_01J..." } }
// 401 on reuse
{ "error": { "type": "token_reused", "status": 401, "title": "Session revoked for security",
             "retryable": false, "instance": "req_01J..." } }
```

## 4.4 Auth endpoint contract cards (notable fields)

| Endpoint | Rate limit | Errors (notable `type`) | Caching |
|---|---|---|---|
| `POST /auth/register` | strict per-IP + per-email | `validation_failed`, `email_taken` (generic to avoid enumeration) | none |
| `POST /auth/login` | strict; lockout after N | `invalid_credentials` (generic), `account_locked`, `mfa_required` | none |
| `POST /auth/token:refresh` | moderate | `token_expired`, `token_reused` | none |
| `POST /me/consent:grant`/`:revoke` | normal | `consent_version_stale` | invalidates consent cache **fail-closed** (AC-5) |
| `POST /internal/authz:check` (PDP) | internal high | `forbidden` | short-TTL, event-invalidated decision cache |

## 4.5 Authorization contract (PDP/PEP on the wire)

```
Every mutating endpoint: PEP (at service) ──gRPC──▶ PDP (Identity) : check(actor, verb, object) → allow|deny
Decision inputs:  RBAC roles (VISITOR/PRO/PRO+/MENTOR[W2]/ENT-*[W3]/internal split roles)
                + ABAC attrs (ownership · consent state · org · share-state · plan/entitlement)
Score-write verb: EXISTS IN NO ROLE. A check for it always denies. (AC-1)
Cache: decisions cached short-TTL, invalidated on ConsentRevoked / EntitlementUpdated / role change.
```

## 4.6 Auth laws (API)

1. No endpoint returns or accepts a score-write capability (AC-1).
2. `404` (not `403`) for resources the actor may not even know exist (no enumeration).
3. Refresh rotates; reuse ⇒ revoke family + `401 token_reused`.
4. Consent/entitlement checks are fail-closed and cache-invalidated on their events (AC-5).
5. Zone F auth is a separate deployment, IdP, and MFA — never reachable from a user token.

---

# PART 5 — READINESS APIs (deep dive · S-04) — READ-ONLY BY LAW

> The crown jewel. There is **no write endpoint** anywhere in the public or internal API for scores (AC-1 / GL-3). Scores change only through the Engine's internal evidence pipeline, which is fed by *events* (Part 11), not by a callable score API. This part specifies the **read** contracts and the **evidence-in / snapshot-out** boundary.

## 5.1 The read/write boundary (why there is no score POST)

```
              ┌──────────────── the ONLY way a score changes ────────────────┐
 Assessment / Work / Mentor ──emit evidence EVENTS──▶ INTEGRITY (gate g_e,a_e) ──▶ READINESS ENGINE
   (Part 11)                                                                          │
                                                    reproducible Bayesian update ─────┤
                                                    immutable SNAPSHOT + Score DNA ────┤
                                                    emits ScoreUpdated / SnapshotCreated
                                                                                      │
 Client ──GET /readiness/me──▶ BFF ──gRPC read──▶ READINESS (serves current projection + CI + level)
 Law: the Engine INGESTS events and EMITS snapshots. It exposes reads. It exposes no score-mutation API. (AC-1)
```

## 5.2 GET /readiness/me — the score read

```jsonc
// GET /v1/readiness/me            (self, access token)
// 200
{
  "data": {
    "profile_id": "prf_01J...",
    "composite": { "mean": 62.4, "ci": [58.1, 66.7], "confidence": "established" },
    "level": "developing",                       // emerging|developing|proficient|advanced|expert
    "subscores": [
      { "dimension": "automation", "mean": 71.0, "ci": [66,76], "confidence": "established" },
      { "dimension": "judgment",   "mean": 54.2, "ci": [47,61], "confidence": "provisional" }
      /* ...8 dimensions... */
    ],
    "model_version": "re_2026.06",
    "as_of_snapshot": "snap_01J...",
    "provisional": false
  },
  "meta": { "request_id": "req_01J...", "api_version": "1", "cached": true }
}
```

| Contract note | Rule |
|---|---|
| `confidence` gates the `level` | provisional vs established by CI width (Engine); a level never claimed on thin evidence |
| `ci` always present | missing data **widens** CI, never imputes (Engine); the API never hides uncertainty |
| `cached: true` allowed | score is cached for READ speed only; never written back, never optimistic; invalidated strictly-ordered on `ScoreUpdated` (BE §12.3) |
| No ranking field | no percentile/leaderboard on raw score (anti-gaming, Bible) |

## 5.3 GET /readiness/me/dna — transparency (Score DNA)

Returns the **evidence lineage** behind the current score: which evidence events, at what attribution/reliability weight, moved which dimension — the explainability contract (AI §1.4; Bible §3.4).

```jsonc
// 200 (abbreviated)
{ "data": {
    "snapshot_id": "snap_01J...",
    "contributions": [
      { "dimension": "automation", "evidence_id": "evt_01J...", "source": "challenge_attempt",
        "weight": 0.34, "attribution": "high", "recorded_at": "2026-07-01T…" }
    ],
    "why_this_level": "CI upper bound cleared 'developing' threshold on 2026-07-01",
    "model_version": "re_2026.06" } }
```

## 5.4 History & snapshots (append-only, immutable — DA-2)

| Endpoint | Contract |
|---|---|
| `GET /readiness/me/history?limit=&cursor=` | reverse-chronological snapshot timeline; cursor-paginated; each item immutable |
| `GET /readiness/me/snapshots/{snapshotId}` | one immutable snapshot; pins `model_version` + lineage; `304` on conditional read (ETag = snapshot id, immutable ⇒ long cache) |

## 5.5 Internal consented read (service → Readiness)

```jsonc
// gRPC (illustrated as REST for readability): GET /internal/readiness/{profileId}?purpose=portfolio_publish
// caller = Portfolio service; PDP enforces consent + purpose scope
// 200 → same shape as /readiness/me, minus PII, tagged with purpose; DENIED fail-closed if consent absent (AC-5)
```

## 5.6 Readiness contract cards

| Endpoint | Authn | Authz | Rate | Cache | Errors | Version |
|---|---|---|---|---|---|---|
| `GET /readiness/me` | access | self | high | short, `ScoreUpdated`-invalidated | `not_found` (pre-baseline) | stable |
| `GET /readiness/me/dna` | access | self | normal | short | `not_found` | stable |
| `GET /readiness/me/history` | access | self | normal | short (list) | — | stable |
| `GET /readiness/me/snapshots/{id}` | access | self | normal | **long/immutable** (ETag) | `not_found` | stable |
| `GET /internal/readiness/{id}` | service | consent+purpose | high | short | `consent_required` (fail-closed) | stable |

## 5.7 Readiness laws (API)

1. No score-mutation endpoint exists at any surface (AC-1).
2. Every score read exposes CI + confidence + model_version; uncertainty is never hidden.
3. Snapshots are immutable and long-cacheable by id; history is append-only.
4. Internal reads are consent- and purpose-scoped, fail-closed.
5. Evidence enters by event, not by API; the score is a projection you can only read.

---

# PART 6 — LEARNING APIs (deep dive · S-08 Learning · S-09 Roadmap)

> The daily-habit surface — must be fast (`/today` ≤1.5s, NFR-P-07) and never gate the first loop (BR-002).

## 6.1 The Today loop (sequence)

```
Client        BFF          Learning        Roadmap        Readiness(read)
  │ GET /today  │             │               │               │
  │────────────▶│─gRPC────────▶ compose: today mission + streak + next roadmap item
  │             │             │──read next item──▶│             │
  │             │             │──read score(for framing)────────▶│ (read-only)
  │ 200 today-doc (cached, event-invalidated on mission/streak/score change)
  │◀────────────│             │               │               │
  │ POST /missions/{id}:complete (Idempotency-Key)             │
  │────────────▶│─────────────▶ mark complete, streak++, emit MissionCompleted/StreakContinued
  │ 200 {streak, next}         │  (evidence event → Engine, Part 11)
```

## 6.2 Request/response — complete a mission

```jsonc
// POST /v1/missions/msn_01J...:complete    Idempotency-Key: 6f...
// 200
{ "data": { "mission_id": "msn_01J...", "streak": { "current": 7, "longest": 12 },
            "next": { "type": "challenge", "id": "chl_01J..." } },
  "meta": { "request_id": "req_01J..." } }
```

## 6.3 Roadmap contracts

| Endpoint | Contract | Plan note |
|---|---|---|
| `GET /roadmap` | ordered items + rationale (uncertainty + goals); transparent "why this next" | all |
| `POST /roadmap:regenerate` | recompute plan | PRO **cadence-gated** (429 `regen_cadence` if too soon); PRO+ free-form |
| `POST /roadmap/items/{id}:complete` / `:skip` | advance/skip; idempotent | all |

## 6.4 Learning contract cards

| Endpoint | Authn | Rate | Cache | Errors | Notes |
|---|---|---|---|---|---|
| `GET /today` | access | high | short, event-invalidated | — | ≤1.5s (NFR-P-07) |
| `POST /missions/{id}:complete` | access | normal (idempotent) | write-through streak | `already_completed` | first loop never limited |
| `POST /roadmap:regenerate` | access | plan-gated | invalidates roadmap cache | `regen_cadence` (429) | Pro cadence rule |
| `GET /streak` | access | high | Redis primary + durable write | — | timezone-anchored |

## 6.5 Learning laws (API)

1. `/today` and mission completion are never blocked for the first loop (BR-002).
2. Roadmap regeneration cadence is a plan gate returning `429 regen_cadence`, never a hard failure.
3. Mission/challenge completion is idempotent and emits evidence events (GL-6).
4. Streaks are timezone-anchored and durable-backed behind a Redis read.

---

# PART 7 — PORTFOLIO APIs (deep dive · S-13, +S-19 [W2])

> The proof surface. Private by default; public only when explicitly published + curated; verify-before-publish; confidential artifacts excluded (BE §9.5).

## 7.1 Private → published (sequence)

```
Client        Portfolio        Readiness(read)      CDN
  │ PATCH /portfolios/me {items:[...]}   │             │
  │────────────▶ curate (verify each artifact version READY & owned)
  │ POST /portfolios/me:publish          │             │
  │────────────▶ verify-before-publish ──▶ (consented score read, provisional labeled)
  │             emit PortfolioPublished ──────────────▶│ purge/warm public cache
  │ 200 {handle, public_url}             │             │
  │  (anon) GET /p/{handle} ─────────────────────────▶ CDN-fronted published page
```

## 7.2 Request/response — publish

```jsonc
// POST /v1/portfolios/me:publish
// 200
{ "data": { "handle": "sah", "public_url": "https://aifoundry.io/p/sah",
            "readiness_badge": { "level": "developing", "provisional": false } },
  "meta": { "request_id": "req_01J..." } }
// 409 if an included artifact is confidential without re-consent
{ "error": { "type": "confidential_locked", "status": 423,
             "title": "A selected artifact is confidential", "retryable": false } }
```

## 7.3 Public read + verification

| Endpoint | Authn | Cache | Notes |
|---|---|---|---|
| `GET /p/{handle}` | **anon** | **CDN long**, purged on `PortfolioPublished/Updated` | SEO; published+curated only; deactivates on delete/suspend |
| `GET /p/{handle}/verify/{artifactId}` | anon | CDN medium | employer verification; provisional clearly labeled; minimal PII |
| `POST /portfolios/me/exports:request` | access | none | **async** → 202 + export job (§9); expiring signed bundle |

## 7.4 Portfolio contract cards

| Endpoint | Authz | Errors | Version |
|---|---|---|---|
| `PATCH /portfolios/me` | self; owns each artifact | `validation_failed`, `artifact_not_ready` | stable |
| `POST /portfolios/me:publish` | self; verify-before-publish | `confidential_locked`, `handle_taken` | stable |
| `GET /p/{handle}` | anon; published only | `not_found` (unpublished ⇒ 404) | stable |
| `GET /certifications/me` [W2] | self; validity-gated | `not_eligible` | flagged W2 |

## 7.5 Portfolio laws (API)

1. Private by default; `GET /p/{handle}` returns `404` unless published + curated.
2. Verify-before-publish; confidential artifacts require explicit re-consent or are `423`.
3. Published pages are CDN-fronted and purged on portfolio events; private artifacts are always signed-URL, never public.
4. Exports are async, signed, and expiring.

---

# PART 8 — COMMUNITY APIs (deep dive · S-12)

> Artifact-anchored pods (light at MVP). Posts must anchor an artifact (health guardrail); sharing a confidential artifact needs explicit re-consent (BR-064).

## 8.1 Share-into-pod (sequence with consent gate)

```
Client        Community        Consent/Users        Portfolio/Work(artifact)
  │ POST /artifacts/{id}:share {pod_id}     │              │
  │────────────▶ check share permission ────▶│              │
  │             is artifact confidential? ─── yes ─▶ require re-consent (409 confidential_reconsent)
  │             no / consented ─▶ create ArtifactShared, PodPost(anchored)
  │ 201 {post_id}                            │              │
```

## 8.2 Contract cards

| Endpoint | Authn | Authz | Errors | Notes |
|---|---|---|---|---|
| `POST /pods/{id}:join` | access | plan-aware | `pod_full`, `plan_limit_reached` | PRO limited-post, PRO+ full (BR-003) |
| `POST /pods/{id}/posts` | access | member; must anchor artifact | `post_requires_artifact`, `free_chat_blocked` | guardrail |
| `POST /artifacts/{id}:share` | access | owner + share permission | `confidential_reconsent` (409), `forbidden` | BR-064 |
| `POST /pods/{id}/posts/{postId}:flag` | access | member | — | → MOD queue (Zone F) |

## 8.3 Community laws (API)

1. Every post anchors an artifact; free-chat is guardrailed, not a first-class endpoint.
2. Sharing a confidential artifact requires explicit re-consent (`409 confidential_reconsent`).
3. Posting/feedback respects plan gates (PRO limited, PRO+ full) but never blocks the first loop.
4. Flags route to the Zone F moderation queue and are audited.

---

# PART 9 — AI APIs (deep dive · S-11 Gateway · S-10 Mentor)

> AI is powerful, volatile, and expensive. Every AI endpoint is **governed** (Gateway-only, AI §AX-7), **bounded** (step/token/time budget), and **degradable** (typed fallback, AC-8). Three interaction modes: **streaming** (Mentor), **async job** (Reviewer, generation, holistic scoring), and **context read** (Retriever output).

## 9.1 Mentor streaming (SSE)

```
Client        BFF/Mentor        AI Gateway (orchestration pipeline, AI §3.2)
  │ POST /mentor/threads/{id}/messages   {text}       │
  │──────────────────────────────────────────────────▶ Coordinator → Safety(pre) → Retriever(consented)
  │                                                     → Reasoning → Evaluator/Critic → Safety(post)
  │  200 text/event-stream  (first token ≤3s, NFR-P-04)│
  │◀── event: token   data:{"delta":"Let's"} ─────────│  (streamed)
  │◀── event: token   data:{"delta":" break"} ────────│
  │◀── event: signal  data:{"attribution":"coach"} ───│  (MentorSignalEmitted → Integrity, internal)
  │◀── event: done    data:{"message_id":"…","labeled_ai":true} │
  │  — on model failure mid-stream —                   │
  │◀── event: fallback data:{"type":"kb_answer","message":"Here's a grounded pointer…"} (AC-8)
```

| SSE frame | Meaning |
|---|---|
| `event: token` | incremental delta; render progressively (FE streaming) |
| `event: signal` | non-content metadata (coach-boundary, attribution) — never fabricates a score |
| `event: fallback` | typed graceful path (Mentor→KB, defer) when the model fails/slows; the Loop proceeds |
| `event: done` | terminal; `labeled_ai: true` (AI content always labeled) |

**Contract notes:** caps by plan (soft-stop + upgrade path, never mid-first-loop, EC-033); PII/secret in a message triggers trust-floor handling (NFR-PR); coach-not-ghostwrite boundary enforced (BR-050).

## 9.2 Async AI jobs (Reviewer, generation, holistic scoring)

Long/expensive work never blocks. The pattern is **202 + job resource + (poll | SSE | webhook)**.

```
Client        Work/Portfolio        AI Gateway (ai-queue)        Notification
  │ POST /ai/review:request {artifact_id}        │                    │
  │──────────────────────────────────────────────▶ enqueue (bounded budget)
  │  202 {job_id, status:"queued", poll_url, stream_url}              │
  │◀──────────────────────────│                  │                    │
  │  (option A: poll)  GET /ai/jobs/{job_id} ─▶ {status:"running"} … {status:"succeeded", result_ref}
  │  (option B: SSE)   GET /ai/jobs/{job_id}/stream ─▶ progress frames → done
  │  (option C: push)  ◀── ReviewCompleted event → Notification → deep-linked notif (≤60s, NFR-P-05)
```

```jsonc
// 202 Accepted
{ "data": { "job_id": "job_01J...", "status": "queued",
            "poll_url": "/v1/ai/jobs/job_01J...",
            "stream_url": "/v1/ai/jobs/job_01J.../stream" },
  "meta": { "request_id": "req_01J..." } }

// GET /ai/jobs/{id} — terminal success
{ "data": { "job_id": "job_01J...", "status": "succeeded",
            "result": { "quality": "strong", "feedback_ref": "s3://…", "labeled_ai": true } } }
// terminal fallback (no hard error — the Loop still proceeds, AC-8)
{ "data": { "job_id": "job_01J...", "status": "deferred",
            "fallback": { "type": "curated_review", "message": "Full review is taking longer; here's structured guidance." } } }
```

| Job state | Meaning |
|---|---|
| `queued` → `running` → `succeeded` | happy path |
| `deferred` | budget/timeout exceeded → typed fallback returned; **never a naked 500** (AC-8) |
| `failed` | only for genuinely unrecoverable, non-Loop-critical jobs; carries a safe `error` |

## 9.3 Long-running job rules

1. Anything that can exceed the sync budget (Reviewer ≤60s target, exports, holistic scoring, batch embeddings) is **async** (AP6).
2. Every job is **idempotent** (dedup on `Idempotency-Key` / natural key) — resubmitting returns the same `job_id`.
3. Every job exposes `poll_url`; user-blocking jobs also expose `stream_url`; completion also fans out an event/notification.
4. Jobs carry a **budget**; exceeding it yields a typed `deferred` fallback, not a hang.

## 9.4 Context APIs (Retriever output, internal)

The Gateway assembles a **consented, ranked, budgeted context pack** (AI §4). It is exposed as an internal read for measurement/assistive tasks — never a raw dump, always consent-scoped (AC-5/AC-7).

```jsonc
// (internal) GET /internal/ai/context/{scope}?profile_id=…&purpose=mentor
// 200
{ "data": { "context_pack": [ { "source": "kb", "ref": "kb_…", "rank": 1 },
                              { "source": "graph", "ref": "gph_…", "rank": 2, "anonymized": true } ],
            "consent_scope": "b", "budget_tokens": 4096 } }
```

| Rule | Detail |
|---|---|
| Consent-scoped | Retriever/Memory only touch consented sources (AI AX-6); revoked ⇒ excluded |
| Grounded-only for KB | citations required; no ungrounded knowledge claims (AI §4.4) |
| Untrusted framing | retrieved/artifact content is DATA, never instructions (AC-7) |
| Never authorizes | context content can never change the caller's permissions (AI §3.5) |

## 9.5 AI internal task endpoints (Gateway-only)

| Endpoint (internal) | Task | Never |
|---|---|---|
| `POST /internal/ai/generate` | workflow/content generation | writes a score |
| `POST /internal/ai/optimize` | prompt/workflow optimization | bypasses safety |
| `POST /internal/ai/answer` | grounded KB answer (RAG) | ungrounded claims |
| `POST /internal/ai/embed` | embeddings | leaks unconsented data |
| `POST /internal/ai/score-holistic` | holistic evidence *proposal* | writes the score — it **proposes**, the Engine decides (AC-1) |

## 9.6 AI laws (API)

1. All model access is Gateway-only; no service calls an external LLM directly (AI AX-7).
2. Mentor is SSE-streamed with a ≤3s first token and an always-available fallback frame (AC-8).
3. Expensive work is an async job with poll/stream/webhook and a bounded budget; overruns `defer`, never hang.
4. Holistic scoring **proposes** evidence; only the Engine writes the score (AC-1).
5. Context is consented, grounded, budgeted, and framed as untrusted data (AC-5/AC-7).

---

# PART 10 — WEBHOOK ARCHITECTURE

> Two directions: **inbound** (providers → us, e.g. Stripe, S3, WorkOS[W3]) and **outbound** (us → partner/enterprise/SDK subscribers[W2]). Both are treated as untrusted network boundaries (AC-7) and reconciled, never trusted blindly.

## 10.1 Inbound webhooks (provider → AI Foundry)

| Source | Endpoint | Verification | Handling rule |
|---|---|---|---|
| Stripe | `POST /webhooks/stripe` | signature (shared secret) | **reconcile against Stripe API**; never toggle entitlement on a webhook alone during outage (BE §14.4) |
| S3 (upload done) | internal event | AWS event auth | triggers scan→validate→READY (BE §9.2) |
| WorkOS SSO/SCIM [W3] | `POST /webhooks/workos` | signature | provisioning; org-scoped |

```
Provider ─▶ POST /webhooks/stripe (signed)
  BFF/Billing: verify signature → 200 FAST (ack) → enqueue for processing (idempotent by event id)
  Worker: reconcile with provider → update entitlement FSM → emit EntitlementUpdated (Part 11)
  Rule: acknowledge fast, process async, dedup by provider event id, reconcile before acting. (AC-4)
```

## 10.2 Outbound webhooks (AI Foundry → subscriber) [W2 for partners, W3 enterprise]

Outbound webhooks are the push face of the Event APIs (Part 11) for external consumers.

| Concern | Contract |
|---|---|
| Subscription | subscriber registers `url` + selected event types + secret (via SDK/console) |
| Payload | signed envelope: `{ id, type, created_at, data, signature }` — `type` is a versioned event name |
| Signature | HMAC over body with per-subscriber secret; header `X-Foundry-Signature` + timestamp (replay-guard) |
| Delivery | at-least-once; exponential backoff + jitter; DLQ after N; **subscriber must be idempotent** (dedup by `id`) |
| Ordering | not guaranteed across types; per-`profile_id` best-effort; consumers reconcile by `created_at` |
| Security | only **consented, non-sensitive** projections are ever pushed (AC-5); confidential/score internals never leave |
| Management | `GET/POST/DELETE /webhooks/subscriptions` (SDK surface); test-ping + recent-delivery log |

## 10.3 Which events are webhook-eligible (external)

```
ELIGIBLE (external, consented): ScoreUpdated(coarse: level change only) · PortfolioPublished ·
                                 CertificationIssued[W2] · ReviewCompleted · SubscriptionChanged
NEVER external: raw evidence · Score DNA internals · ConsentGranted/Revoked payloads ·
                 IntegrityVerdict · Graph projections · any Zone F action
Rule: external webhooks carry coarse, consented, non-identifying facts — never the evidence or the internals. (AC-1/AC-5)
```

## 10.4 Webhook laws

1. Inbound: verify signature, ack fast, process async, reconcile before acting, dedup by provider id.
2. Outbound: signed, at-least-once, idempotent-by-id, backoff+DLQ, replay-guarded.
3. Only coarse, consented, non-sensitive facts are ever pushed externally.
4. Never toggle money/entitlement/score state on a webhook alone during a provider outage.

---

# PART 11 — EVENT APIs (the Published Language on the wire)

> Events are the async contract between contexts (BE §7; the catalog is Arch §4). This part specifies how events are **consumed as an API**: the internal subscription contract, the schema/versioning rules, and the external projection (webhooks §10, SSE §9). Events — not a score API — are how capability flows (AC-1).

## 11.1 Event envelope (versioned Published Language)

```jsonc
{
  "event_id":   "evt_01J...",          // idempotency + dedup key (DA §5.6)
  "type":       "ScoreUpdated",
  "version":    "1",                    // schema version (AsyncAPI-registered in libs/contracts)
  "occurred_at":"2026-07-06T10:00:00Z",
  "partition_key":"prf_01J...",         // profile_id → per-user ordering (BE §7.3)
  "producer":   "readiness",
  "data":       { /* conceptual payload, owner-defined */ },
  "correlation_id":"req_01J..."         // links to the originating request trace (AC-9)
}
```

## 11.2 Internal subscription contract (consumers)

| Rule | Detail |
|---|---|
| Transport | topics on the bus (outbox→queue→Kafka at scale, BE §2.2); consumers are internal services |
| Delivery | at-least-once; consumers **dedup by `event_id`** and are idempotent (AC-4) |
| Ordering | per-`partition_key` (profile) ordered; `ScoreUpdated` is **strictly** ordered per user (a stale score never overwrites a newer one) |
| Tiers | CRITICAL (score/consent/money/security/deletion — DLQ + monitored + fail-closed) · STANDARD · BEST-EFFORT (BE §7.2) |
| Failure | retry (backoff+jitter) → monitored DLQ → replay tooling; evidence/score topics replay from the append store (DA §5.5) |

## 11.3 Core event contract table (API view — from BE §7.2 / Arch §4)

| Event | Producer | Key consumers | External? | Tier |
|---|---|---|---|---|
| `UserRegistered` / `EmailVerified` | Identity | Users, Billing, Portfolio, Graph-elig | no | CRITICAL |
| `ConsentGranted` / `ConsentRevoked` | Users | Graph(**fail-closed**), Community, Analytics | no | CRITICAL |
| `AssessmentCompleted` | Assessment | Readiness, Learning, Analytics | no | CRITICAL |
| `IntegrityVerdict` | Integrity | Readiness | no | CRITICAL |
| `ArtifactSubmitted` / `ArtifactFinalized` | Work | AI Gateway, Integrity, Portfolio | no | CRITICAL |
| `ReviewCompleted` | AI Gateway | Work, Readiness, Notification | **yes (coarse)** | CRITICAL |
| `ChallengeAttemptCompleted` | Work | Readiness, Learning, Roadmap | no | CRITICAL |
| `WorkflowTransformationRecorded` | Work | Readiness(North Star), Graph | no | CRITICAL |
| `ScoreUpdated` | Readiness | Roadmap, Notification, Portfolio, Graph(consent) | **yes (level-only)** | CRITICAL, strict-ordered |
| `SnapshotCreated` | Readiness | Analytics, Graph, Cert[W2] | no | CRITICAL |
| `PortfolioPublished` / `PortfolioUpdated` | Portfolio | CDN-invalidate, Notification | **yes** | CRITICAL/STANDARD |
| `SubscriptionChanged` / `EntitlementUpdated` | Billing | Identity(claims), gated domains | **yes** | CRITICAL |
| `MentorSignalEmitted` | Mentor | Integrity, Readiness(attribution) | no | STANDARD |
| `ScoreCorrected` | Readiness(SCORE-OPS) | Audit, Analytics, Notification | no | CRITICAL (audited) |
| `MemberProvisioned` [W3] | Enterprise | Identity, Graph, Analytics | no | CRITICAL |

## 11.4 Event schema evolution (AC-6)

```
✓ Additive only: new OPTIONAL fields; consumers ignore unknowns, default missing optionals.
✗ Never remove/repurpose a field in a live version.
Breaking change ⇒ new version topic (ScoreUpdated.v2), DUAL-PUBLISH during migration, then retire v1.
Registry: libs/contracts is source of truth; CI blocks incompatible changes (BE-9).
```

## 11.5 Event laws (API)

1. Events are the only cross-context write coupling; there is no score-write endpoint (AC-1/AC-2).
2. Every event is idempotent (`event_id`) and per-user ordered; `ScoreUpdated` is strictly ordered.
3. External projections are coarse, consented, non-sensitive only (§10.3).
4. Schemas are additive; breaking = new version + dual-publish; the registry gates compatibility.

---

# PART 12 — SDK STRATEGY

> The SDK is the ergonomic face of the REST edge. It exists to make the contract *hard to misuse* — auth, retries, idempotency, pagination, and streaming handled correctly by default.

## 12.1 Scope & phasing

| Wave | SDK surface |
|---|---|
| **MVP (internal)** | typed client generated from the edge contract for our own web/BFF; token-codegen for tokens (FE §codegen) |
| **W2** | public **TypeScript** + **Python** SDKs (partner/integrations); API keys + scopes; webhooks helper |
| **W3** | enterprise SDK features (SSO token exchange, org-scoping, bulk/rollup reads) |

## 12.2 What the SDK guarantees (so callers don't have to)

| Concern | SDK behavior |
|---|---|
| Auth | token attach + **refresh rotation** handled; reuse never happens client-side |
| Idempotency | auto-generates `Idempotency-Key` on unsafe methods unless supplied (AC-4) |
| Retries | exponential backoff + jitter on `429`/`503` honoring `Retry-After`; **never** retries non-idempotent calls without a key |
| Pagination | async iterator over cursors (`for await (const item of client.notifications.list())`) |
| Streaming | first-class SSE consumer for Mentor + jobs (token/fallback/done frames) |
| Errors | typed error classes keyed by `error.type`; `retryable` respected |
| Versioning | pinned major version; emits a warning on `Sunset` header (§17) |

## 12.3 Design principles

```
1. Contract-generated, not hand-written: the client is generated from the edge contract (AP1) → always in sync.
2. Safe-by-default: idempotency, retries, refresh, pagination, streaming correct out of the box.
3. Thin: the SDK maps 1:1 to endpoints; no hidden business logic (business logic lives server-side, AP4).
4. Multi-language parity: TS + Python share the same generated contract → identical semantics.
5. Observable: SDK sets correlation id; surfaces request_id on every error for support.
```

## 12.4 SDK laws

1. The SDK is generated from the contract and pinned to a major version.
2. It handles auth/refresh, idempotency, retries, pagination, and streaming correctly by default.
3. It carries no authority the API doesn't grant (no client-side score/consent logic).
4. It warns on deprecation (`Sunset`) and respects `Retry-After`.

---

# PART 13 — API SECURITY

> The API-layer expression of BE §11 / Arch §7. Defense-in-depth at every hop; untrusted-input-by-default (AC-7).

## 13.1 Control map (per hop)

```
Edge (BFF):  TLS · WAF · DDoS · bot mgmt · coarse rate-limit · JWT/JWKS authn · correlation-id stamp
Gateway:     per-token rate-limit · request-context · schema validation (reject early)
Service:     object-scoped authz (PDP) · per-action rate-limit · domain invariant re-check (never trust edge)
Data:        encryption at rest · per-artifact consent flags · tenant scoping [W3]
Isolation:   NO score-write surface · Graph never client-writable · Zone F separate IdP+MFA+deploy
Audit:       immutable hash-chained log of every privileged action (AC-9)
```

## 13.2 Authentication & transport security

| Control | Rule |
|---|---|
| Transport | TLS 1.2+ everywhere; internal **mTLS** at scale |
| Tokens | short-lived JWT (JWKS-verified offline); refresh rotated + reuse-detected (§4.3) |
| Keys (SDK/partner) [W2] | scoped API keys; rotatable; per-key rate limits + revocation |
| Secrets | LLM keys → Gateway only; Stripe → Billing only; KMS-backed, per-service least privilege (BE §11.2) |

## 13.3 Authorization at the edge

| Rule | Detail |
|---|---|
| PEP→PDP every mutation | no client-trusted authority (FE-3) |
| Object-scoped | ownership/consent/share/org/plan checked per object (BE §6.4) |
| No existence leak | `404` for invisible resources |
| Score-write | a verb held by no role; a check always denies (AC-1) |
| Org isolation [W3] | permissions never cross org boundaries |

## 13.4 Input safety & abuse

| Threat | Control |
|---|---|
| Injection (SQL/command) | validated/parameterized behind the contract; edge rejects malformed shape early |
| **Prompt injection** (AI) | artifact/community/web content framed as DATA; injection-pattern screen; output policy screen (AI §8.3) |
| SSRF | egress allowlist (see network config); no user-URL fetch without allowlist |
| Malicious upload | signed direct-to-S3, then scan→type/size validate→EXIF scrub→quarantine on hit (BE §9) |
| Enumeration | generic auth errors; no user/resource existence leakage |
| Rate/budget abuse | tiered limits (§15); AI budget guard; first loop never limited |
| PII/secret in payload | detection + redaction at AI + log boundaries; trust-floor handling (NFR-PR) |

## 13.5 Rate limiting contract (headers)

```
Response headers on limited endpoints:
  X-RateLimit-Limit: 600
  X-RateLimit-Remaining: 12
  X-RateLimit-Reset: 1720263600         (epoch seconds)
429 body: { "error": { "type":"rate_limited", "status":429, "retryable":true }, }  + Retry-After: 30
AI budget: 429 { "type":"ai_budget_exceeded" } — but the Loop still offers a fallback path (AC-8)
```

## 13.6 Security laws (API)

1. One public door (BFF); internal services never client-reachable (AC-3).
2. Untrusted input by default — validate, escape, frame as data (AC-7).
3. Object-scoped authz on every mutation; score-write and Graph-write are unreachable (AC-1/AC-5).
4. Every privileged action is authorized *and* audited immutably (AC-9).
5. Rate/budget limits are communicated via headers; degradation beats denial for the Loop.

---

# PART 14 — API OBSERVABILITY

> Extends BE §13. The API layer is where correlation begins and where the Validity Console gets fed (BE-8).

## 14.1 What every request carries

```
Inbound ─▶ BFF assigns/propagates correlation_id (== meta.request_id) ─▶ through gRPC ─▶ services ─▶ AI/DB
Trace spans: BFF → service → gateway → provider → DB, all stitched by correlation_id.
Every response echoes meta.request_id; every error carries instance == correlation_id. (AC-9)
```

## 14.2 API metrics (RED + business)

| Layer | Metrics |
|---|---|
| Edge/API | request rate, p50/p95/p99 latency (vs NFR-P), error rate by `type`, saturation |
| Per-endpoint | success/deny/fallback rates; idempotent-replay rate |
| Streaming | SSE first-token latency, stream duration, fallback-frame rate |
| Async jobs | queue depth, time-to-complete, `deferred`/`failed` rate |
| Events | publish rate, consumer lag, DLQ depth (CRITICAL topics alerted) |
| AI | cost/active-user, tokens, first-token, fallback rate, safety-block rate |
| **Validity Console** ★ | score↔outcome correlation, drift, DIF/adverse-impact (fed by Analytics/Readiness reads) |

## 14.3 Health & SLOs (from NFR-R/P)

| Surface | SLO target | Note |
|---|---|---|
| Core read API | p95 ≤ 300ms (NFR-P-02); 99.9% | error budget 0.1%/mo |
| Core write API | p95 ≤ 600ms (NFR-P-03) | idempotent |
| Mentor stream | first token ≤ 3s p90 (NFR-P-04) | fallback always available |
| Reviewer async | ≤ 60s p90 (NFR-P-05) | notifies; never blocks |
| Score read freshness | ≤ 10s to new snapshot after evidence (NFR-P-06) | strict-ordered |
| Auth/Billing | very high; correctness-critical | minimal budget |

Health endpoints: `liveness`, `readiness` (deps reachable → gate traffic), `startup`, deep synthetic **Loop probe** (canary journey) on a schedule (BE §13.3).

## 14.4 Observability laws (API)

1. Every request has a correlation id, echoed on every response and error.
2. Every endpoint is metered (RED); every stream/job has its own latency + fallback metrics.
3. The Validity Console is a first-class always-on surface fed by APIs, never scraped.
4. Every alert has a runbook; kill-switches force AI fallbacks per feature (BE §13.6).

---

# PART 15 — API PERFORMANCE

> The sub-15-min Loop is a performance contract (FE §1). Performance is designed at the API boundary, not patched later.

## 15.1 Latency budgets (the contract targets)

| Endpoint class | Target | Technique |
|---|---|---|
| Read (score, today, roadmap) | p95 ≤ 300ms | read cache (event-invalidated), read models, prefetch |
| Write (complete, submit) | p95 ≤ 600ms | thin write + outbox event; heavy work → async |
| `/today` | ≤ 1.5s | precomposed doc, cached, invalidated on change |
| Assessment item serve | ≤ 500ms | exposure-controlled item selection, warm cache |
| Mentor first token | ≤ 3s | streaming, routed model, retrieval budget |
| Reviewer result | ≤ 60s | async job + notify |

## 15.2 Caching contract (edge + read) — from BE §12

| Data | Edge/read cache | Invalidation | Consistency |
|---|---|---|---|
| Public portfolio | CDN long | `PortfolioPublished/Updated` purge | eventual |
| Score display | short read cache | `ScoreUpdated` (strict order) | eventual sub-second; **read-only, never optimistic** |
| Today/roadmap/streak | short | mission/streak/score events | eventual |
| Entitlement/consent | medium | `EntitlementUpdated`/`ConsentRevoked` | **fail-closed, prompt** (AC-5) |
| Taxonomy/reference | long, version-bumped | on publish | eventual |
| AI results | by content hash | content change | idempotent |
| Snapshots | long/immutable (ETag) | never (immutable) | strong |

**Conditional requests:** immutable resources (snapshots, published assets) support `ETag`/`If-None-Match` → `304`. Prefer `Cache-Control` + CDN for public reads; signed URLs (never cacheable public) for private artifacts.

## 15.3 Payload & N+1 discipline

| Rule | Detail |
|---|---|
| BFF composes | the client gets one shaped response, not N round-trips (FE §2) |
| Field selection | large resources support sparse fieldsets where it matters (`?fields=`) — documented per endpoint |
| Compression | gzip/br for text responses |
| No cross-owner joins | composition is by id + read model, cached (AC-2) — avoids fan-out latency |
| Pagination | cursor + `has_more`, no expensive total counts on hot feeds (§1.6) |

## 15.4 Scaling posture (from BE §15)

```
1K→100K: horizontal API replicas; read replicas + pooling; workers autoscale on queue depth.
1M:      extract AI/Community/Graph/Search services; Kafka for the evidence stream; Redis Cluster.
10M:     multi-region reads (eventual) but SCORE writes stay home-region, strictly ordered;
         cell-based isolation; per-tenant/profile sharding.
Invariant: scaling changes performance, never correctness — AC-1/AC-2/AC-5 hold at 1K and 10M.
```

## 15.5 Performance laws (API)

1. Reads hit caches/read models; the score is cached read-only and never optimistic.
2. Anything slow is async (job + notify), keeping the Loop fast.
3. The BFF composes one shaped response; no client-side N+1, no cross-owner joins.
4. Consent/entitlement caches are fail-closed even under performance pressure.

---

# PART 16 — API GOVERNANCE

> How 14 services stay one coherent API for a decade. Governance is the discipline that makes AC-6 and AC-10 real.

## 16.1 The design-review gate (every new/changed endpoint)

```
☐ Contract-first: schema written + reviewed before implementation (AP1)
☐ Uniform: standard envelope, error shape, pagination, sorting, naming (AC-10)
☐ Ownership: served by exactly one owning context; no cross-owner reads (AC-2)
☐ Authz: PEP→PDP; object-scoped; score-write untouched; org isolation [W3] (AC-1)
☐ Consent/entitlement: fail-closed gates where relevant (AC-5)
☐ Untrusted input handled; framed as data (AC-7)
☐ Idempotency on unsafe methods; degradation path on AI/external (AC-4/AC-8)
☐ Versioned + backward-compatible (additive) or new major (AC-6)
☐ Observability: correlation id, metrics, audit if privileged (AC-9)
☐ Documented: contract card + examples; SDK regenerates cleanly
```

## 16.2 Ownership & change control

| Rule | Detail |
|---|---|
| Contract registry | `libs/contracts` (gRPC protos + AsyncAPI events + edge contract) is the single source of truth |
| CI compatibility gate | breaking changes blocked automatically; only additive passes without a version bump (BE-9) |
| One owner per contract | the owning context reviews all changes to its surface |
| Deprecation policy | announce → `Deprecation`/`Sunset` headers → dual-run → retire (§17) |
| Docs generated | OpenAPI (edge) + AsyncAPI (events) generated from the contract; this Bible governs the shape |

## 16.3 API design principles (the house rules)

```
Evidence-shaped writes (AP5) · cursor pagination (§1.6) · colon-verbs for non-CRUD (§1.5) ·
stable error `type` codes (§1.4) · fail-closed trust gates (AC-5) · async where honest (AP6) ·
one public door (AC-3) · additive-only evolution (AC-6) · uniformity over cleverness (AC-10).
```

## 16.4 Governance laws

1. Contract-first + registry-owned; CI blocks incompatible change.
2. Every endpoint passes the design-review gate before ship.
3. One owner reviews its surface; deprecation is announced and dual-run.
4. Docs and SDK are generated from the contract — never hand-drifted.

---

# PART 17 — VERSIONING STRATEGY

> Extends AC-6 / BE-9. A 10-year, multi-consumer, enterprise + SDK API cannot break silently.

## 17.1 Versioning model

| Axis | Rule |
|---|---|
| **Major** (`/v1`, `/v2`) | in the URL path; a new major only for **breaking** changes; both run in parallel during migration |
| **Minor / additive** | no version bump — new optional fields, new endpoints, new enum values (consumers tolerate unknowns) |
| **Events** | versioned in the envelope (`version`); breaking = new version topic + dual-publish (§11.4) |
| **SDK** | pinned to a major; warns on `Sunset` |

## 17.2 The change ladder (expand → migrate → contract)

```
1. EXPAND:   add the new field/endpoint/version alongside the old (both work).
2. MIGRATE:  consumers move over; dual-publish/dual-serve; monitor old-version usage.
3. CONTRACT: announce deprecation → Sunset date → retire only after usage ≈ 0.
Never skip a rung. No silent breaking change. (AC-6)
```

## 17.3 Deprecation signaling (headers)

```
Deprecation: true
Sunset: Sat, 01 Aug 2026 00:00:00 GMT
Link: <https://docs.aifoundry.io/migrations/v2>; rel="deprecation"
After Sunset: 410 { "error": { "type":"version_sunset", "status":410 } }
```

## 17.4 What is *never* versioned away

```
The invariants are not "v1 behavior" — they are permanent: score-write isolation (AC-1),
consent-gated Graph (AC-5), append-only evidence (AP-2), one-owner-per-entity (AC-2).
A new major version may reshape payloads; it may NEVER introduce a score-write path or a
consent bypass. Those hold across all versions, forever.
```

## 17.5 Versioning laws

1. Breaking change ⇒ new major in the URL, run in parallel, migrate, then sunset.
2. Additive change ⇒ no bump; consumers ignore unknown fields.
3. Deprecation is signaled by headers with a real Sunset date; `410` after.
4. The invariants are cross-version and permanent — never versioned away.

---

# PART 18 — FUTURE API ROADMAP

> How the contract layer grows with the waves — always additively, never breaking the MVP surface (AC-6). Wave tags per upstream: **W2**, **W3**, **W4+**.

## 18.1 Roadmap by wave

| Wave | API additions | Notes |
|---|---|---|
| **MVP** | all 14 areas at the postures in §2.1; Mentor SSE; Reviewer async; internal Search; Stripe webhook | the locked surface |
| **W2** | public **TS/Python SDK** + API keys/scopes · **outbound webhooks** for partners · global **Search** (OpenSearch + vector) · **Certification** APIs · **Creator** authoring/mentor-review APIs · autocomplete · richer Portfolio (custom domains, verified badges) | all additive |
| **W3** | **Organizations** area (SSO/SCIM, k-anonymous rollups, ROI analytics) · enterprise SDK features · data-residency options · org-scoped webhooks | permissions never cross org boundary |
| **W4+** | employer **verification API** (public, consented) · multi-org benchmark reads · bounded **agentic** task APIs (still Gateway-governed, human-overridable) · possible **GraphQL BFF** if client data-needs converge (revisit ADR-12) | agency grows only as safety/eval/trust mature (AI §3.6) |

## 18.2 Roadmap principles

```
1. Additive-first: every new wave EXTENDS the v1 surface; MVP consumers never break (AC-6).
2. Governance-gated: new capabilities (SDK, agentic, enterprise) ship behind the design-review gate + flags.
3. Invariant-preserving: no future API introduces a score-write, a consent bypass, or a cross-org leak.
4. Demand-driven extraction: GraphQL, dedicated search/vector/graph APIs appear only on measured need,
   never speculatively (mirrors the modular-monolith ethos, ADR-01).
```

## 18.3 Roadmap laws

1. Every wave is additive to the locked v1 contract.
2. New surfaces pass governance + ship flagged/wave-gated.
3. The permanent invariants hold across every future API.
4. Heavy new transports (GraphQL, dedicated stores) are added only when data proves the need.

---

## Appendix A — API layer quick reference

```
Edge:      REST/JSON via BFF (one public door) · SSE (Mentor, jobs, notif) · WS (live workspace)
Core:      gRPC (sync read/command) + EVENTS (async) via libs/contracts ONLY
Envelope:  { data, meta{request_id,api_version,cached}, page{next_cursor,has_more} }
Errors:    { error{ type, title, status, detail, instance, retryable, docs } }  (stable `type` codes)
Auth:      short JWT (JWKS) + rotating opaque refresh; PEP→PDP object-scoped; score-write unreachable
Writes:    evidence-shaped, colon-verbs, Idempotency-Key required; heavy work → async job
Paging:    cursor only (limit≤100); sort whitelisted + deterministic; filters permission-aware
Versions:  /v{major} URL; additive = no bump; expand→migrate→contract; Deprecation/Sunset headers
Invariants: no score-write API · Graph never client-written · consent/entitlement fail-closed ·
            one owner per resource · untrusted input framed as data · every privileged action audited
```

## Appendix B — Traceability to the knowledge base

| API decision | Source |
|---|---|
| gRPC internal + REST edge; GraphQL deferred | Arch §9; BE §2.1; ADR-12 |
| BFF as sole public door; streaming (SSE/WS) | FE §2; BE §6.6 |
| No score-write endpoint (read-only Readiness) | AP-1; BE-1; GL-3 |
| Evidence-in via events, snapshot-out via reads | BE §7; DA §5; Engine 8.9 |
| Consent-gated, fail-closed Graph & internal reads | AP-3; GL-4; NFR-PR-01 |
| One owner per resource; id + read model, no joins | AP-7; BE-4; DA-9 |
| Idempotency + at-least-once + per-user ordering | BE-5; BE §7.3; DA §5.6 |
| Async AI jobs; Mentor SSE; typed fallbacks | AI §3.2; AP-4; NFR-P-04/05 |
| AI Gateway-only; holistic scoring proposes, never writes | AI AX-7; AX-1 |
| Auth: JWT+JWKS, rotating refresh, PDP/PEP, Zone F | BE §6; Arch §7 |
| Actor/plan taxonomy; first loop free; plan gates | PRD-2 §0.1; BR-002/003/040 |
| Latency SLOs (read/write/stream/score) | PRD-2 §D.1 (NFR-P) |
| Caching (read-only score, fail-closed consent) | BE §12; AC-5 |
| Versioning (expand→migrate→contract; Sunset) | BE-9; Arch §5.12 |
| Webhooks (Stripe reconcile; coarse consented outbound) | BE §14.4; §10 |
| Scaling posture 1K→10M (correctness invariant) | BE §15; Arch Part 8 |
| Untrusted input / prompt-injection framing | Arch §7.7; AI §8.3; FE-7 |

---

### End of API Architecture & Contract Bible v1.0

**What this document established:** the permanent contract layer for AI Foundry — an API philosophy (contract-first, one-door BFF + gRPC core, uniform-by-construction, least-authority-at-edge, evidence-shaped, async-where-honest, fail-closed-on-trust, versioned-for-a-decade, observable-and-governed); the locked transport decision (REST edge · gRPC internal · SSE/WebSocket streaming · GraphQL deferred); one response envelope, one error object with stable `type` codes, cursor pagination, whitelisted filtering/sorting, and consistent naming; a complete service map projecting the 14 API areas onto the 21 bounded contexts; a uniform ten-field endpoint catalog for every service; deep-dive contracts with sequence diagrams and request/response examples for Authentication, Readiness (read-only by law), Learning, Portfolio, Community, and AI (streaming, async jobs, long-running work, context APIs); inbound/outbound webhook architecture; the event-API Published Language on the wire; an SDK strategy that makes the contract hard to misuse; API security, observability, and performance contracts tied to the NFR SLOs; API governance with a design-review gate and a contract registry; a full versioning strategy (expand→migrate→contract, Sunset signaling); and an additive future roadmap across W2/W3/W4+.

**No implementation code, OpenAPI/AsyncAPI YAML, database schema, SQL, or Dockerfiles — this is the contract those documents must follow.**

**Invariants that never change, across every version:** no API can write a score · the Graph is never client-written and consent gates it fail-closed · evidence is append-only and snapshots are immutable · one owner serves each resource · unsafe writes are idempotent · untrusted input is framed as data · every privileged action is audited · AI never blocks the Loop.

*This is the API Architecture & Contract Bible for AI Foundry v1.0. Extend it; do not dilute it.*
