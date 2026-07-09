---
name: settings-privacy
description: When building settings (account, security, notifications, profile) or the PRIVACY DASHBOARD, data export, or account deletion. Use to make privacy transparent and self-serve, with bounded deletion.
---
# Skill: Settings & Privacy
## Read for the task
- Flow → prd-2 UF-19; module M-18. Screens → SCR-35–40. API → `docs/bibles/api-bible.md` §3.1. Consent/export/delete → `docs/bibles/security-bible.md` §4. Domain → `docs/bibles/backend-bible.md` §3.3.
## Hard rules
- Privacy Dashboard shows what's held, what's consented (per purpose + version, grant/revoke inline), what's shared — plus self-serve EXPORT and DELETE.
- Export is async + signed + expiring. Delete is a grace-period saga → purge/anonymize personal data ≤30 days; retain only anonymized aggregates + immutable audit (invariant #10). Destructive actions are clearly warned, never ember-styled.
## Definition of done
Privacy dashboard (held/consented/shared + export/delete); export async+expiring; delete bounded ≤30d + audited; sessions revocable.
