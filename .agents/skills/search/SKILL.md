---
name: search
description: When building full-text search, autocomplete, vector similarity, or recommendations surfaces. Use to search only permission/consent-tagged projections and keep recommendations consent-safe.
---
# Skill: Search
## Read for the task
- Domain/search → `docs/bibles/backend-bible.md` §3.16 + §10. API → `docs/bibles/api-bible.md` §3.14. Projections → `docs/bibles/data-bible.md` §6. Vector → `docs/bibles/ai-bible.md` §4.3. Infra → `docs/bibles/infra-bible.md` §6.
## Hard rules
- Search runs over permission/consent-tagged PROJECTIONS; results respect requester scope (a filter can never widen visibility).
- Start with Postgres FTS + pgvector; extract to OpenSearch [W2] behind the interface. Recommendations are Graph-served (consent-safe), not raw text.
## Definition of done
Search over permission-tagged projections only; scope-safe results; behind a swappable interface; recommendations consent-safe.
