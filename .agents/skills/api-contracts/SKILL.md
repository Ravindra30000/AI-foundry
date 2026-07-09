---
name: api-contracts
description: When defining or changing any HTTP/gRPC endpoint, request/response shape, error, pagination, versioning, streaming (SSE), async jobs, webhooks, or events. Use to keep every contract uniform and match the API bible exactly before writing a handler.
---

# Skill: API & Contracts

> [!NOTE]
> MVP STACK NOTE (see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md)):
> The BFF is implemented as Next.js Route Handlers. Direct browser-to-database reads are allowed via the Supabase client under strict RLS policies.

Contract-first. The BFF is the single public door; internal is gRPC + events; no public GraphQL.

## Read for the task
- The endpoint's contract card + its deep-dive part → `docs/bibles/api-bible.md` (Part 3 catalog; Parts 4–9 for auth/readiness/learning/portfolio/community/AI).
- Envelope, errors, pagination, naming, versioning → `docs/bibles/api-bible.md` §1, §17.
- Events / async / webhooks → `docs/bibles/api-bible.md` §9 (streaming/async), §10 (webhooks), §11 (events).
- Owning domain → `docs/bibles/backend-bible.md` §3.x; events/queues → §7/§8.

## Hard rules
- Uniform envelope `{ data, meta, page }`; uniform error `{ error{ type, title, status, detail, instance, retryable } }` with stable snake_case `type`.
- Next.js route handlers serve as BFF endpoints for mutations and complex queries. For simple reads, the browser may query Supabase directly under RLS.
- Cursor pagination only; whitelisted filter/sort; colon-verbs for non-CRUD; prefixed sortable IDs; snake_case JSON.
- Every unsafe method (mutations) takes an `Idempotency-Key` header, validated by the BFF before database mutation.
- Readiness endpoints are READ-ONLY (no score write). Additive-only schema changes (breaking changes require major versioning).

## Definition of done
Endpoint matches the cited contract exactly; Next.js route handler enforces envelope + error shape; idempotency keys verified; PDP authorization checked; direct database reads secured via RLS policies.
