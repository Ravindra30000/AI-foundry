# ADR 0001: MVP Stack — Supabase + Vercel + Render

## Status
Accepted

## Context
We need to bootstrap the AI Foundry platform quickly with minimal cost and complexity. While the locked architecture bibles specify a robust enterprise AWS stack (ECS, Fargate, Terraform, etc.), the Infra Bible also states "managed-first, simplicity before scale" as a core guiding principle. Therefore, for the MVP, we are adopting a high-velocity managed stack that maps cleanly to the destination architecture.

## Decision
We will use the following MVP stack:
* **Frontend + BFF**: Next.js hosted on Vercel (App Router). Vercel Route Handlers will serve as the Backend-For-Frontend (BFF) API layer.
* **Database + Auth + Storage + Realtime**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage, and pgvector).
* **Readiness Engine + AI Gateway**: Separate Python/FastAPI services hosted on Render.
* **LLM Integration**: Provider APIs (e.g., Anthropic, Gemini, OpenAI) accessed via keys stored only in the AI Gateway environment.
* **Event System**: PostgreSQL outbox pattern paired with database triggers and Supabase Realtime (instead of SQS/Kafka/Redis streams).
* **Cache**: In-memory caching for MVP, with Upstash Redis introduced later if required.

## Invariant Mapping (Honoring the 10 Guardrails)
* **#1 Score-write isolation**: Enforced strictly at the database level via PostgreSQL Row Level Security (RLS). Neither the authenticated user role nor the anonymous role has any write (INSERT/UPDATE/DELETE) policies on `readiness.scores`, `readiness.evidence_events`, or `readiness.snapshots`. Only the Readiness Engine service running on Render, authenticated via the Supabase `service_role` (bypass RLS), can write to these tables. The frontend/BFF never uses the `service_role`.
* **#2 Append-only evidence & immutable snapshots**: A `BEFORE UPDATE OR DELETE` database trigger is registered on the `readiness.evidence_events`, `readiness.snapshots`, and `identity.consent_records` tables. This trigger raises an exception on any write attempt other than an insert, guaranteeing immutability even for the `service_role` user.
* **#3 Consent gates the Graph**: Handled as a fail-closed check in the application code and BFF before any Graph projections. Deny on any doubt or missing consent records.
* **#6 Client holds no authority**: Enforced using Supabase RLS. Row access policies are evaluated directly inside the database using the user's secure JWT (`auth.uid()`).
* **#7 AI never blocks the Loop**: Long-running AI tasks, evaluation, and mentor responses are routed through the Render-hosted AI Gateway with structured timeouts and fallbacks. Long jobs run asynchronously on Render to stay within Vercel's execution limits (5-minute timeout).
* **#10 Audit + privacy**: Secrets are strictly scoped: LLM API keys reside solely on the Render AI Gateway, the Supabase `service_role` key resides solely on the Render Readiness Engine service, and only the public `anon` key is shared with the client/frontend.

## One-Owner-Per-Context Mapping
To preserve domain isolation on a single Supabase PostgreSQL instance:
* We will use **one schema per context**: `identity`, `assessment`, `readiness`, `work`, `learning`, `community`, and `billing`.
* Cross-context queries or joins are prohibited at the application layer; communication between domains must happen via event outbox propagation or dedicated BFF service calls.

## Migration Path
Because strict boundaries are maintained at the schema level and through the outbox pattern, migrating to the destination architecture is an extraction rather than a rewrite:
* **Database**: Exporting schema-isolated PostgreSQL tables to AWS RDS is a standard Postgres dump/restore.
* **Compute**: Migrating Python/FastAPI Render services to ECS/Fargate involves containerizing the services (already Docker-compatible) and updating deployment targets.
* **Events**: Replacing the PostgreSQL outbox table/triggers with SQS/Kafka queue producers/consumers.
