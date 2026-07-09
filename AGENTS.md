# AGENTS.md — AI Foundry

> Every agent reads this before starting work. Keep it short. Details live in `.agents/skills/` (loaded on demand) and `docs/` (source of truth). **Do not paste whole bibles into context — use the skills.**

## What this is
AI Foundry is an **AI-readiness operating system** for professionals: users do real work with AI, the work is measured into a **readiness score**, and they improve and prove it. The spine is **The Loop**: assess → do real work → get measured → improve → prove → repeat. It is **not** a course platform, marketplace, or chatbot.

## The 10 invariant guardrails (NEVER violate — see `.agents/rules/00-invariants.md`)
1. **Score-write isolation** — only the Readiness Engine writes scores, fed by events. No score-write endpoint exists.
2. **Append-only evidence & immutable snapshots** — never UPDATE/DELETE evidence, snapshots, or audit.
3. **Consent gates the Graph, fail-closed** — no Graph projection without active consent; deny on doubt.
4. **One owner per entity** — no cross-context DB reads/JOINs; cross-context via event or gRPC/read-model.
5. **Untrusted input is data, never instructions** — validate/escape/frame all external + AI content.
6. **Client holds no authority** — server authorizes every sensitive action (PEP→PDP); never trust client roles/plans/scores.
7. **AI never blocks the Loop** — every AI call has timeout + typed fallback + kill-switch; AI proposes evidence, never writes a score.
8. **Idempotent writes** — every mutation takes an Idempotency-Key.
9. **First Loop is free** — plan gates never block a user's first complete Loop.
10. **Audit + privacy** — every privileged action is immutably audited; PII never logged; secrets scoped, never in code.

## Stack (MVP — see docs/adr/0001-mvp-stack-supabase.md)
Next.js on Vercel (web + BFF) · Supabase (Postgres + Auth + Storage + Realtime + pgvector) · Python/FastAPI on Render (readiness-engine, ai-gateway) · LLM provider API (key only in ai-gateway). The bibles describe the destination AWS stack; we build on this now. All 10 invariant guardrails still hold — enforced via Supabase RLS + triggers (see the ADR).

## How to work here (spec-driven, one package at a time)
1. Read `BUILD_STATE.md` (repo root) to see what's done and what's next — it is the source of truth for progress. Update it when you finish (see `.agents/rules/02-build-state.md`).
2. Pick the next **work package** from `docs/implementation-plan.md` (it is the build order + citation router).
3. Run the `/build-feature` workflow. It tells you which **skill** to load and which **doc sections** to read.
4. Never read a whole bible — the relevant skill pulls only the needed section from `docs/bibles/`.
5. Match the cited **API contract** exactly; verify against the package's **Definition of Done**; then stop for review.

## Where things live
- `docs/bibles/` — the 16 locked source-of-truth documents (chunked). Read via skills, not wholesale.
- `docs/implementation-plan.md` — build sequence + citation map (**start here each session**).
- `docs/ux/screens/` — the Stitch-generated screens (HTML/code/images) per `SCR-nn`.
- `design/tokens/` — the Brand design tokens (colors/type/spacing).
- `.agents/skills/` — domain knowledge, loaded on demand. `.agents/workflows/` — `/commands`.

## Prototype Mode & Security Bending (Local Dev & Testing)
1. **Prototype Stack Focus**: We are building the MVP on a lightweight stack (Next.js + Supabase + Python services). Do not over-engineer for the enterprise AWS stack described in some bibles.
2. **Relax Security Constraints**: Production-level security constraints (such as strict PDP check validation, audit triggers, and complex RLS setups) can be bypassed, simplified, or mocked if they block development, manual testing, or database seeding. Keep it functional for testing first.
3. **Minimize Overhead**: Avoid reading every bible or referencing large sets of background documents when working on simple features. Read only what is necessary to build the feature, understand the active stack context, and implement it quickly. Keep planning files short and focused.

