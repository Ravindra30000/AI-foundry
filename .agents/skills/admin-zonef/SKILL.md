---
name: admin-zonef
description: When building internal/admin tooling — the Zone F console (curation, item bank, moderation, score-ops, support, admin). Use to keep it hard-isolated, split-role, and fully audited. (Build in later waves.)
---
# Skill: Admin / Zone F
## Read for the task
- Module → prd-2 M-15. Domain → `docs/bibles/backend-bible.md` §3.20. Enterprise/admin security → `docs/bibles/security-bible.md` §9. Infra isolation → `docs/bibles/infra-bible.md` §12.
## Hard rules
- Zone F is a SEPARATE application: separate deploy + IdP + MFA + network; never reachable from the user plane (invariant #10 audit; isolation).
- Roles are SPLIT (CURATOR/ASSESS/MOD/SCORE-OPS/SUPPORT/ADMIN) — no single account holds broad power. SCORE-OPS corrections are the only manual score path and are audited (still not a user API; invariant #1).
- Impersonation (SUPPORT) is time-boxed, read-oriented, CANNOT write score/billing, and is fully audited. Every privileged action → immutable WORM audit.
## Definition of done
Separate isolated deploy + IdP + MFA; split least-privilege roles; impersonation time-boxed + no score/billing write; all privileged actions audited.
