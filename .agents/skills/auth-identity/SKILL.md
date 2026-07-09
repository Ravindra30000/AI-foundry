---
name: auth-identity
description: When building or changing authentication, login/signup, sessions, tokens, refresh rotation, MFA/passkeys, OAuth, password reset, or authorization (RBAC/ABAC, PEP→PDP, permissions). Use to load only the auth/identity sections and enforce zero-trust + client-holds-no-authority.
---

# Skill: Auth & Identity

> [!NOTE]
> MVP STACK NOTE (see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md)):
> Use Supabase Auth for signup, login, verification, password resets, MFA, and OAuth (do not hand-build custom credentials/sessions).

The client holds no authority (invariant #6). The server authenticates and the PDP authorizes every sensitive action. Zero trust: verify every request.

## Read for the task (chunks, not whole files)
- Wire contract (register/verify/login/refresh sequences, token model, reuse detection) → `docs/bibles/api-bible.md` §4.
- IAM design (authn methods, tokens, rotation, MFA, passkeys, RBAC+ABAC, roles) → `docs/bibles/security-bible.md` §2.
- Backend auth/authz (token strategy, PEP/PDP, Identity domain) → `docs/bibles/backend-bible.md` §6, §3.2, §3.3.
- Flows & screens → `docs/bibles/prd-2.md` (UF-01/02/18), `docs/ux/screens/` (SCR-04/05/06/07/08).

## Hard rules
- Authenticate and manage sessions using **Supabase Auth** JWTs and refresh tokens. Do not implement custom credential storage or JWT signers.
- RBAC and ABAC are implemented via PostgreSQL **Row Level Security (RLS) policies** combined with BFF (Next.js route handler) middleware validation.
- No user enumeration: generic errors on register/login/reset; 404 (not 403) for invisible resources.
- Authorization = RBAC (role) + ABAC (ownership/consent/org/plan/risk), fail-closed. **A score-write verb is in no role** and always denies.
- Tokens carry entitlement hints only — never a score-write capability. Never trust client-set roles/plans.

## Definition of done
signup→verify→login works via Supabase Auth; refresh rotates securely; generic non-enumerating errors; RLS policies enforce resource ownership; BFF middleware verifies JWTs and denies score-write verbs; sessions listable/revocable; all auth endpoints rate-limited.
