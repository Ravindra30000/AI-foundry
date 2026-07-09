# Rule: Stack & Conventions (always-on)

> [!NOTE]
> MVP stack; see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md). Bibles in `docs/bibles/` = destination architecture. All 10 invariants in `00-invariants.md` still apply.

## Tech Stack (MVP Override)
* **Frontend / BFF:** TypeScript, **Next.js** (App Router, RSC + Vercel route handlers as the Backend-For-Frontend). Vercel Route Handlers are the single public entry point.
* **Database & Auth & Storage:** **Supabase** (PostgreSQL with pgvector, Supabase Auth, and Supabase Storage).
* **Readiness Engine:** **Python / FastAPI** hosted on Render (`readiness-engine`). It is the isolated compute engine and the only entity with write authority for scores.
* **AI Gateway:** **Python / FastAPI** hosted on Render (`ai-gateway`). Centralizes LLM provider API access; LLM API keys reside exclusively here.
* **Event System:** PostgreSQL outbox table + database triggers + Supabase Realtime (no SQS, Kafka, or RabbitMQ at MVP).
* **Cache / State:** In-memory caching for MVP, with Upstash Redis introduced later if required.

## Invariant Mapping & Enforcement
* **#1 Score-write isolation:** Enforced strictly via PostgreSQL Row Level Security (RLS). Authenticated and anonymous database roles have NO insert, update, or delete privileges on the `readiness.scores`, `readiness.evidence_events`, or `readiness.snapshots` tables. Only the Readiness Engine on Render can write to these tables using the Supabase `service_role` client (which bypasses RLS). The frontend/BFF client MUST NEVER use the `service_role`.
* **#2 Append-only evidence & immutable snapshots:** Triggers registered `BEFORE UPDATE OR DELETE` on `readiness.evidence_events`, `readiness.snapshots`, and `identity.consent_records` raise a SQL exception to block any mutations, protecting evidence history even from the `service_role` user.
* **#3 Consent gates the Graph:** Implemented as a strict, fail-closed check in application code and BFF route handlers. Block Graph projection if valid consent is not confirmed.
* **#6 Client holds no authority:** Supabase RLS enforces authorization at the database level. Row-level policies are resolved using the caller's JWT claims (`auth.uid()`).
* **#7 AI never blocks the Loop:** AI interactions and mentor calls are handled asynchronously by the Render AI Gateway with structured timeouts and fallbacks to prevent Vercel Serverless Function timeouts (5-minute limit).
* **#10 Secrets scoping:** LLM keys exist only in the Render AI Gateway env; Supabase `service_role` exists only in the Render Readiness Engine env; the client/frontend uses only the public `anon` key.

## Bounded Context Isolation (Schema-per-Context)
To preserve the "one owner per entity" guardrail on a shared Supabase database instance:
* Bounded contexts are separated logically using PostgreSQL schemas: `identity`, `assessment`, `readiness`, `work`, `learning`, `community`, and `billing`.
* Cross-schema references or `JOIN` statements are prohibited in application code. Cross-context communication must traverse the `readiness.outbox` queue or be fetched via BFF endpoints.

## API & Code Conventions
* Edge communication is REST/JSON via Next.js route handlers. No public GraphQL.
* **Uniform response envelope:** `{ data, meta { request_id, api_version }, page { next_cursor, has_more } }`.
* **Uniform error object:** `{ error { type, title, status, detail, instance, retryable } }` with stable snake_case `type` error codes.
* **Cursor pagination only:** No SQL offset pagination is allowed. Whitelisted filter/sort columns only.
* **Non-CRUD endpoints:** Use colon-verbs for RPC-style actions (e.g. `/submit:verify`, `/publish:snapshot`).
* **Identifiers:** Prefixed and sortable ID format (e.g., `prof_...`, `ev_...`, `snap_...`). Timestamps must be ISO-8601 UTC ending with `_at`. JSON columns must use snake_case keys.
* **Idempotency:** Every mutation requires an `Idempotency-Key` header, validated at the edge.

## Design Conventions
* **Surfaces:** Warm Paper (`#F2EFE8`) for brand/marketing pages; cool Vapor (`#F5F7FA`) and pure white for the product application interface.
* **Typography:** Geist font family for text; JetBrains Mono for scores, statistics, and numeric data.
* **Color Palette:** Deep Ink (`#14161A`) for primary text. One Ember (`#E1562A`) accent per screen (maximum 1% visual weight). Signal Blue (`#2B5FFF`) for active links and interactive elements. Calibration Mint (`#00C2A8`) reserved for live status indicators. Flat design aesthetic—no drop shadows or complex gradients; hierarchy indicated by 1px hairline borders.
* **Layout:** Built on a strict 8px spacing grid.
* **UX Principles:** No red "failure" styling and no pass/fail terminology. Lower score areas are represented as "high-opportunity" paths. Zero dead ends—every screen must provide a clear next step or CTA.
