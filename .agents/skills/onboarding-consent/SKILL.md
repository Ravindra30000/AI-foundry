---
name: onboarding-consent
description: When building onboarding (profession select, profile setup) or the CONSENT flow. Use to capture versioned, append-only, fail-closed consent and enforce privacy-by-construction before any Graph use.
---
# Skill: Onboarding & Consent
## Read for the task
- Flow → `docs/bibles/prd-2.md` UF-03; modules M-01/M-18. Screens → `docs/ux/screens/` SCR-11/12/13.
- Consent model (layers a/b, versioned, append-only, fail-closed, revocable) → `docs/bibles/security-bible.md` §4.
- Domain → `docs/bibles/backend-bible.md` §3.3; ConsentRecord (append-only) → `docs/bibles/data-bible.md`.
## Hard rules
- Two clearly separated layers: REQUIRED (minimal, disclosed) vs OPTIONAL Graph consent (default OFF). No dark patterns, no pre-checked opt-ins.
- Consent is versioned + append-only + revocable; revocation halts future Graph projection immediately (invariant #3, fail-closed).
- Profession set drives the assessment baseline. Handle uniqueness enforced. Progressive profiling — ask only what a step needs.
## Definition of done
Consent split into required/optional, optional default-OFF, versioned+append-only+revocable, honored fail-closed downstream; profile minimal; no dark patterns.
