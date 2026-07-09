---
name: portfolio
description: When building the private portfolio editor or the public portfolio page, publishing, or employer verification. Use to keep artifacts private-by-default and require re-consent for confidential work.
---
# Skill: Portfolio (proof)
## Read for the task
- Flow → prd-2 UF-11; module M-10. Screens → SCR-33 (private editor), SCR-09 (public). API → `docs/bibles/api-bible.md` §7. Domain → `docs/bibles/backend-bible.md` §3.13. Storage/visibility → `docs/bibles/security-bible.md` §3.5.
## Hard rules
- Private by default. `GET /p/{handle}` returns 404 unless published + curated. Verify-before-publish.
- Confidential artifacts CANNOT be published without explicit re-consent (invariant #3). Public page is CDN-fronted + purged on publish.
- Readiness badge shows provisional honestly (tilde/muted). Private artifacts are signed-URL only, never CDN-public.
## Definition of done
Private by default; unpublished → 404; confidential needs re-consent; public page CDN-purged on publish; badge honest.
