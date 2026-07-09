---
name: graph-consent
description: When building the Skill/Workflow Graph, recommendations, or any projection of user signals into the moat. Use to enforce consent-gated, anonymized, fail-closed projection.
---
# Skill: Graph (the moat)
## Read for the task
- The moat → `docs/bibles/product-bible.md` §7. Graph projection → `docs/bibles/data-bible.md` §7. Domain → `docs/bibles/backend-bible.md` §3.17. RAG use → `docs/bibles/ai-bible.md` §4. Consent → `docs/bibles/security-bible.md` §4.
## Hard rules
- NO projection to the Graph without active, current consent (invariant #3, fail-closed — deny on doubt).
- Anonymize before projecting; if anonymization is insufficient, HALT — never project identifiable data. Revocation halts future projection immediately.
- The Graph is never client-written. Recommendations come from the Graph domain (consent-safe), not raw text indexes.
## Definition of done
No projection without consent (tested); anonymize-before-project with sufficiency halt; revocation honored; Graph never client-written.
