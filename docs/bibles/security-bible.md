# AI Foundry — Security & Compliance Bible

### Version 1.0 · The permanent security architecture, privacy design, and governance for AI Foundry

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Market Research, Competitive Analysis, Product Strategy, **Product Bible**, **Readiness Engine Research & Design**, **PRD Part 1 & 2**, **Engineering Architecture Bible v1.0**, **Brand Design System v1.0**, **UX Bible v1.0**, **Frontend Architecture Bible v1.0**, **Backend Engineering Bible v1.0**, **AI Architecture Bible v1.0**, **Data Architecture Bible v1.0**, **API Architecture & Contract Bible v1.0**, **Infrastructure & DevOps Bible v1.0**. On conflict, the upstream document wins and this document is corrected.
>
> **What this is:** the complete **security & compliance** specification — security philosophy and zero-trust posture, identity & access management, data security, privacy architecture, application security (incl. prompt-injection / RAG / agent safety), infrastructure security, AI security, payment security, enterprise security, threat models, security monitoring, incident response, the compliance roadmap, and the future security roadmap.
>
> **What this is NOT (by instruction):** no implementation code, no copied standard/boilerplate policy text. This designs the security *philosophy, architecture, decisions, and governance* — expressed through trust-boundary diagrams, data-flow diagrams, threat diagrams, attack-surface analysis, decision trees, tables, and security matrices. The literal control implementations (IAM policies, WAF rules, key configs) are downstream artifacts this Bible governs.
>
> **Inherited hard invariants (non-negotiable, security-critical, from upstream):**
> - **Score-write isolation** — the Readiness Engine is the only writer of scores; the write path is unreachable from any user token or the app plane (AP-1 / BE-1 / IO-2).
> - **Append-only evidence & immutable snapshots** — history is tamper-evident, replayable, and never mutated (AP-2 / DA-2 / NFR-AU-01).
> - **Consent gates the Graph, fail-closed** — no projection without active consent; uncertainty = no projection (AP-3 / NFR-PR-01).
> - **One owner per entity** — no shared store across contexts; no cross-owner reads (AP-7 / BE-4).
> - **Untrusted input is data, never instructions** — artifact/community/web/retrieved content can never change the system's authorization or actions (AI AX-5 / API AC-7).
> - **Zone F is hard-isolated** — separate deployment, IdP, MFA, and network boundary for privileged internal operations (BE §3.20 / IO-2).
> - **Every privileged action is authorized *and* immutably audited** (NFR-AU-02 / IO-7).
>
> **Citations:** `Arch §x` (Engineering Architecture), `Bible §x` (Product Bible), `Engine §x`, `PRD-1/2 §x`, `UX §x`, `FE §x`, `BE §x`, `AI §x`, `DA §x`, `API §x`, `IO §x` (Infra Bible).

---

## 0. Security Non-Negotiables (the security constitution)

These sit above all 14 parts. When parts conflict, these decide. They are the security-layer expression of the inherited invariants.

| # | Rule | Source |
|---|---|---|
| SEC-1 | **Zero trust.** No implicit trust from network location, prior auth, or internal origin. Every request is authenticated and authorized on its own merits. | Arch §7; API §13 |
| SEC-2 | **The client holds no authority.** The edge validates shape; the server (PEP→PDP) decides every sensitive action. Authority claimed by client or content is void. | FE-3; API AC-3 |
| SEC-3 | **Score-write and Zone F are hard-isolated** — by network *and* identity, not just code. Unreachable from the user plane. | AP-1; BE §3.20; IO-2 |
| SEC-4 | **Untrusted input is data, never instructions.** All external content (artifact, community, web, RAG, upload, webhook) is framed, validated, escaped — never executed or obeyed. | AI AX-5; API AC-7 |
| SEC-5 | **Consent & entitlement are fail-closed gates.** On any doubt, deny. A stale "allowed" is never served for a Graph projection or a gated action. | AP-3; API AC-5 |
| SEC-6 | **Least privilege everywhere.** Scoped identities and secrets; no shared credentials; secrets rotated and never logged/imaged. | BE §11.2; IO-5 |
| SEC-7 | **Encryption everywhere.** TLS/mTLS in transit; KMS-backed AES-256 at rest; field-level for the most sensitive. | BE §11.2; IO §12.4 |
| SEC-8 | **Everything privileged is audited immutably.** Hash-chained WORM log; provable consent trail; score-correction and impersonation always logged. | NFR-AU-02; IO-7 |
| SEC-9 | **Privacy by construction.** PII minimized, classified, scrubbed; confidential work never leaves its boundary; the user owns export and deletion. | Bible C14; NFR-PR |
| SEC-10 | **Assume breach; defense in depth.** No single control's failure is catastrophic; layered controls, blast-radius containment, tested recovery. | Arch §7; IO §12 |

---

# PART 1 — SECURITY PHILOSOPHY

> AI Foundry holds two things worth attacking: **confidential professional work** and **a capability score people are judged by** (Bible C14). A breach of either is existential. Security is therefore not a feature bolted on — it is the substrate the product stands on.

## 1.1 What we are protecting (the crown jewels)

| Asset | Why it's a target | Primary protection |
|---|---|---|
| **The score & its integrity** | it's consequential (hiring, promotion); forging/inflating it destroys the moat | score-write isolation (SEC-3), integrity gate, immutable audit, reproducibility |
| **Confidential artifacts** | real, often proprietary user work | private-by-default, encrypted, signed-URL-only, confidential-mode never leaves boundary |
| **Consent & the Graph** | the data moat; misuse is a privacy catastrophe | consent-gated fail-closed, anonymized projection (SEC-5) |
| **Identity & sessions** | account takeover → impersonation, data theft | strong authn, MFA/passkeys, session hygiene, device trust |
| **The AI surface** | prompt injection, jailbreak, data exfil via the model | untrusted-input-as-data, non-bypassable safety, output validation |
| **Payments** | fraud, chargeback abuse | Stripe (card data never touches us), webhook verification |
| **Zone F (internal power)** | privileged ops = maximal blast radius | hard isolation, separate IdP+MFA, split roles, full audit |

## 1.2 The principles

| # | Principle | What it means | **Why it exists** |
|---|---|---|---|
| SP1 | **Zero trust** | verify every request; trust no network, origin, or prior state | a breach anywhere shouldn't grant access everywhere; internal ≠ safe (SEC-1) |
| SP2 | **Defense in depth** | many independent layers; assume each can fail | no single bug should be catastrophic; the score is too important for one gate (SEC-10) |
| SP3 | **Least privilege** | every identity/secret has the minimum scope | limits blast radius; the LLM key can't touch Stripe; the app can't write a score (SEC-6) |
| SP4 | **Secure & private by construction** | security/privacy are defaults, not opt-ins | retrofitting security fails; consent + PII minimization must be structural (SEC-9) |
| SP5 | **Untrusted by default** | all external input (incl. model context) is hostile until proven safe | prompt injection, SSRF, XSS all stem from trusting input (SEC-4) |
| SP6 | **Fail closed on trust, degrade on comfort** | deny on doubt for consent/authz; gracefully degrade non-critical | a leaked artifact is worse than a slow feature (SEC-5) |
| SP7 | **Auditable & reproducible** | every consequential action is logged immutably; scores are replayable | trust requires proof; you can't defend what you can't reconstruct (SEC-8) |
| SP8 | **Assume breach** | design for containment + detection + recovery, not just prevention | prevention fails eventually; blast-radius + MTTR matter more (SEC-10) |
| SP9 | **Humans decide about humans** | no automated final judgment on a person; override always exists | the score affects lives; integrity/moderation go to humans (AI AX-10) |

## 1.3 Zero Trust (the model)

```
CLASSIC (implicit trust)                 ZERO TRUST (AI Foundry)
  "inside the VPC = trusted"      ─▶      every request proves identity + authorization, every time
  perimeter is the boundary       ─▶      identity + policy is the boundary; network is just transport
  one breach = lateral freedom    ─▶      one breach is contained by per-service identity + least privilege
```

| Zero-trust tenet | How AI Foundry applies it |
|---|---|
| Verify explicitly | every request authenticated (JWT/JWKS, mTLS internal) + authorized (PEP→PDP) — no exceptions (SEC-1) |
| Least-privilege access | per-service IAM roles + scoped secrets; object-scoped ABAC (ownership/consent/org/plan) |
| Assume breach | segment (isolated Engine, Zone F), contain blast radius, monitor + audit everything |
| Continuous evaluation | tokens short-lived + rotated; consent/entitlement re-checked, fail-closed; device/session risk re-scored |
| No trusted network zone | internal services authenticate too; "it came from the BFF" is not authorization |

**Zero-trust decision tree (every request):**
```
request arrives
├─ authenticated? (valid token / mTLS identity) ──no──▶ 401 (no enumeration)
├─ authorized for THIS object? (PEP→PDP: actor × verb × object + ABAC) ──no──▶ 404/403
├─ consent/entitlement satisfied (if gated)? ──uncertain/no──▶ DENY (fail-closed, SEC-5)
├─ input trusted? ──NEVER──▶ treat as DATA: validate, escape, frame (SEC-4)
└─ all pass ─▶ serve · trace · audit-if-privileged (SEC-8)
```

## 1.4 Defense in Depth (the layers)

```
L0 EDGE        WAF · DDoS · TLS · bot mgmt · coarse rate-limit
L1 GATEWAY     authn (JWT/JWKS) · per-token rate-limit · correlation-id · schema validation
L2 SERVICE     object-scoped authz (PDP) · per-action rate-limit · domain-invariant re-check
L3 DATA        encryption at rest · consent flags · tenant scoping · confidential mode
L4 ISOLATION   score-write unreachable · Graph never client-written · Zone F separate IdP+MFA+network
L5 AI          non-bypassable safety (pre+post) · untrusted-content framing · output validation
L6 AUDIT       immutable hash-chained WORM log of every privileged action
L7 DETECT/RESPOND  monitoring · anomaly detection · incident response · tested recovery
Law: assume ANY layer can fail; no single failure is catastrophic (SP2/SEC-10).
```

## 1.5 Threat modeling (how we reason about attacks)

We threat-model continuously using **STRIDE** at trust boundaries plus an **assume-breach** lens. Every new service/endpoint/feature answers: *what can go wrong here, who benefits, and which layer stops them?* (Part 5 gate + Part 10 catalog.)

| STRIDE category | AI Foundry framing | Primary defense |
|---|---|---|
| **S**poofing | account takeover, forged tokens, impersonation | strong authn, MFA/passkeys, token rotation, JWKS, device trust |
| **T**ampering | score forgery, evidence/artifact tampering, request tampering | score-write isolation, append-only + hash-chain, integrity gate, TLS |
| **R**epudiation | "I didn't do that" (esp. privileged actions) | immutable audit, provable consent trail (SEC-8) |
| **I**nformation disclosure | artifact/PII/score leakage, cross-tenant leak, model exfil | encryption, object-scoped authz, consent gate, tenant isolation, output validation |
| **D**enial of service | app DoS, AI cost-exhaustion, queue flooding | rate limits, budget guards, breakers, autoscale, graceful degradation |
| **E**levation of privilege | user→admin, content→instruction, agent→new powers | least privilege, untrusted-as-data, permissioned agent actions, Zone F isolation |

## 1.6 Trust boundaries (the map)

```
┌──────────────────────────── UNTRUSTED (the internet) ────────────────────────────┐
│  anonymous users · authenticated users · bots · attackers · LLM providers · Stripe │
└───────────────┬───────────────────────────────────────────────────┬───────────────┘
       TB-1 ▼ (edge: WAF/TLS/authn)                          TB-5 ▼ (provider egress: allowlist)
┌──────────────────────────── SEMI-TRUSTED (the app plane) ──────────────────────────┐
│  BFF (one public door) · product-api contexts · ai-gateway · workers               │
│  — authenticated + PDP-authorized, but still least-privilege; assume-breach —       │
└───────┬───────────────────────┬───────────────────────────────────┬────────────────┘
 TB-2 ▼ (score-write boundary)  TB-3 ▼ (consent boundary)      TB-4 ▼ (privileged boundary)
┌───────────────────┐   ┌────────────────────┐          ┌──────────────────────────────┐
│ READINESS ENGINE  │   │ GRAPH (consented,  │          │ ZONE F (console) — separate   │
│ (isolated subnet, │   │ anonymized, fail-  │          │ deploy + IdP + MFA + network; │
│ ONLY score writer)│   │ closed projection) │          │ split roles; fully audited    │
└───────────────────┘   └────────────────────┘          └──────────────────────────────┘
Legend: TB-n = a trust boundary where identity is re-verified and input is re-validated.
Law: crossing ANY boundary re-authenticates, re-authorizes, and re-frames input (SEC-1/SEC-4).
```

| Boundary | What crosses | Control at the crossing |
|---|---|---|
| **TB-1** internet → app | user requests | WAF, TLS, authn (JWT/JWKS), rate-limit, bot mgmt |
| **TB-2** app → Engine | evidence (events), permitted reads | network isolation; **no score-write path exists** (SEC-3) |
| **TB-3** app → Graph | consented, anonymized projections | consent gate fail-closed (SEC-5); anonymization sufficiency check |
| **TB-4** staff → Zone F | privileged operations | separate IdP + MFA; split least-privilege roles; full audit |
| **TB-5** app → providers | LLM/Stripe/email calls | egress allowlist; scoped secrets; no PII in URLs |

## 1.7 Attack surface analysis (where we can be hit)

| Surface | Exposure | Top risks | Primary controls |
|---|---|---|---|
| Public web / portfolio | anonymous | XSS, scraping, enumeration | escaping, CSP, no-enumeration, rate-limit, published-only |
| BFF (the one door) | authenticated | broken authz, injection, abuse | PDP object-scoped authz, validation, rate/budget limits |
| Auth endpoints | anonymous | brute force, credential stuffing, takeover | lockout, MFA/passkeys, rotation, breach-list, bot mgmt |
| Uploads → S3 | authenticated | malware, oversized, EXIF leakage, path abuse | scan, type/size allowlist, EXIF scrub, signed scoped URLs |
| AI surface | authenticated | prompt injection, jailbreak, exfil, cost DoS | untrusted-as-data, non-bypassable safety, output validation, budgets |
| Webhooks (Stripe/S3) | provider | forged events, replay | signature verify, reconcile, dedup (Part 8) |
| Internal service mesh | semi-trusted | lateral movement | per-service identity, least privilege, mTLS at scale |
| Zone F | staff | insider misuse, over-privilege | isolation, split roles, MFA, time-boxed, audited |
| Supply chain | build/deps | malicious dependency, poisoned image | pinning, SBOM, signing, scanning (Part 10.10) |

## 1.8 Security culture

```
Security is EVERYONE's job, made EASY by the platform (paved secure golden paths, IO §1.6).
  • Secure defaults: the scaffold ships with authz, validation, escaping, audit wired (shift-left).
  • Threat-model the change: every risky PR names its threats + the layer that stops them (Part 5 gate).
  • Blameless: incidents produce learning + system fixes, not blame (Part 12).
  • Least-privilege access for staff: just-in-time, MFA, logged; no standing prod god-mode.
  • Champions: a security reviewer on Engine/Zone F/auth/contract changes (CODEOWNERS).
  • No hero hacks: security is never bypassed "to ship" — the secure path is the fast path.
```

## 1.9 Philosophy laws

1. Protect the score and the confidential work above all; a breach of either is existential.
2. Zero trust: verify every request; no network or origin is implicitly trusted.
3. Defense in depth + assume breach: no single control failure is catastrophic.
4. Least privilege, encryption, and immutable audit are defaults, not options.
5. Untrusted input is always data; humans always decide about humans.

---

# PART 2 — IDENTITY & ACCESS MANAGEMENT

> The security view of Identity (BE §6; API §4). The client holds no authority (SEC-2); services authenticate and the PDP authorizes every sensitive action. Actor taxonomy per PRD-1 §0: `VISITOR`, `PRO`, `PRO+`, `MENTOR`[W2], `ENT-MEMBER/ADMIN/OWNER`[W3], internal `CURATOR/ASSESS/MOD/SCORE-OPS/SUPPORT/ADMIN`.

## 2.1 Authentication

| Method | Design | Notes |
|---|---|---|
| Email + password | Argon2id hashing; strength rules; breach-list check; no enumeration | baseline |
| OAuth (Google/GitHub/MS) | state + nonce; email-collision → **explicit account-link**, never silent merge | |
| Magic link | single-use, expiring, signed token | passwordless option |
| **Passkeys (WebAuthn)** [roadmap→near-term] | phishing-resistant public-key auth; device-bound | strongest; prioritized (BE §3.2 evolution) |
| MFA (TOTP) | optional for users; **mandatory Zone F**; recovery codes; ±1 window | step-up on risk |
| Enterprise SSO/SCIM [W3] | SAML/OIDC via WorkOS; org-scoped; SCIM provisioning/deprovisioning | |

**Authentication decision tree:**
```
sign-in attempt
├─ passkey available? ──▶ WebAuthn (phishing-resistant, preferred)
├─ SSO org user [W3]? ──▶ IdP (SAML/OIDC), org-scoped
├─ password? ──▶ verify (Argon2id) → lockout/backoff on failure → breach-list check
└─ any method + risk signal (new device/geo/impossible-travel)? ──▶ STEP-UP MFA
On success: issue short access JWT + rotating opaque refresh; bind to session/device.
```

## 2.2 Authorization (RBAC + ABAC via PEP→PDP)

```
DECISION = f( actor.roles [RBAC] , attributes [ABAC] )
  PEP (at every service) ──▶ PDP (Identity) : check(actor, verb, object) → allow | deny
  ABAC attributes: ownership · consent state · org membership · share-state · plan/entitlement · device risk
  Cache: short-TTL, event-invalidated (ConsentRevoked / EntitlementUpdated / role change) — fail-closed.
```

| Layer | Rule |
|---|---|
| **RBAC** | base capabilities per role (the actor taxonomy above) |
| **ABAC** | object-scoped: *is this actor the owner? shared with them? consented? same org? within plan?* |
| **Score-write** | a capability **held by no role**; a check for it always denies (SEC-3) |
| **No existence leak** | unauthorized access to an invisible resource → `404`, not `403` |
| **Deny by default** | absence of an explicit allow = deny |

## 2.3 RBAC — the role model

| Role | Plane | Core capability | Explicitly cannot |
|---|---|---|---|
| VISITOR | user | browse public, sign up | access any private data |
| PRO | user | full first Loop, gated depth | exceed plan gates; write scores |
| PRO+ | user | unlimited projects/pods | write scores |
| MENTOR [W2] | user | review artifacts, mentor | alter scores |
| ENT-MEMBER/ADMIN/OWNER [W3] | enterprise | org-scoped actions | cross org boundaries |
| CURATOR | Zone F | item bank, content curation | scoring, marketing, billing |
| ASSESS | Zone F | assessment ops | marketing, billing |
| MOD | Zone F | moderation | scoring, billing |
| SCORE-OPS | Zone F | audited score corrections | billing; silent/un-audited change |
| SUPPORT | Zone F | time-boxed impersonation (read-oriented) | **score/billing writes** |
| ADMIN | Zone F | config, IAM (split, MFA) | bypass audit |

**Zone F law:** roles are **split** (CURATOR ≠ scoring, ASSESS ≠ marketing, SUPPORT ≠ score/billing) so no single internal account holds broad power (BE §6.4; SEC-6).

## 2.4 ABAC — attribute-based rules

```
CAN actor DO verb ON object?  requires ALL of:
  ✓ RBAC: the role grants the verb in principle
  ✓ Ownership/Share: actor owns object OR object is shared with actor with sufficient permission
  ✓ Consent: if the action touches the Graph or a confidential artifact → active consent (fail-closed)
  ✓ Org [W3]: actor and object are in the same org; permission never crosses org boundary
  ✓ Plan: the action is within the actor's entitlement (gate, not block-the-first-loop)
  ✓ Risk: device/session risk acceptable, else step-up
Any ✗ → deny. (SEC-1/SEC-5)
```

## 2.5 Organization permissions [W3]

| Rule | Detail |
|---|---|
| Org scoping | every org resource carries an `org_id`; the PDP enforces same-org on every access |
| Role hierarchy | OWNER > ADMIN > MEMBER within an org; no implicit cross-org authority |
| Consent supersession | org consent applies **only within its scope**; personal data stays portable on deprovision |
| Isolation | permissions **never** cross org boundaries — enforced at the PDP, tested (Part 9) |
| Deprovision | SCIM removal revokes access immediately; personal artifacts remain the user's |

## 2.6 Enterprise SSO [W3]

WorkOS-mediated SAML/OIDC; SCIM for lifecycle. The IdP becomes an authentication source *behind the same session model* — org-scoped tokens, same PDP authorization downstream. SSO changes *who authenticates*, never *how authorization works* (SEC-2).

## 2.7 Sessions, tokens & rotation

| Aspect | Design |
|---|---|
| Access token | short-lived JWT (minutes), JWKS-verifiable offline; claims: subject, session, roles, entitlement hints, token-version; **never** score-write capability |
| Refresh token | longer-lived, **opaque, rotated on every use**, server-side revocable, device-bound |
| Rotation & reuse | reuse of an old refresh ⇒ **theft detected** ⇒ revoke the session family + alert + re-auth |
| Global invalidation | password reset / logout-all / suspend ⇒ bump token-version ⇒ all access tokens invalid next check |
| Delivery | httpOnly Secure SameSite cookies (browser) / bearer (SDK) |

## 2.8 Device trust [roadmap]

```
Signals: device fingerprint · known-device list · geo/IP · impossible-travel · new-device.
Policy:  new/untrusted device or anomalous signal → STEP-UP MFA + new-device notification.
         high-risk → challenge or block; user can review/revoke devices in settings.
Enterprise [W3]: org may require managed/trusted devices.
```

## 2.9 IAM decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **Build core auth; buy SSO/SCIM (WorkOS) [W3]** | **Why:** identity is score/consent-adjacent + object-scoped authz is bespoke (build); enterprise SSO is commodity (buy). **Alt:** Auth0/Clerk full (less control of the trust-critical core). **Trade-off:** maintain core auth. **Future:** passkeys-first; richer device trust. |
| **Passkeys prioritized** | **Why:** phishing-resistant, kills credential stuffing. **Alt:** password-only + TOTP (phishable). **Trade-off:** recovery UX. **Future:** passkey-primary, password fallback. |
| **RBAC + ABAC (not RBAC alone)** | **Why:** ownership/consent/org/plan are attribute decisions RBAC can't express. **Alt:** RBAC-only (coarse, leaks). **Trade-off:** PDP complexity. **Future:** policy-as-code (OPA-style) at scale. |
| **Split Zone F roles** | **Why:** minimize internal blast radius. **Alt:** one admin role (one breach = total). **Trade-off:** more roles to manage. **Future:** per-action approvals, JIT elevation. |

## 2.10 IAM laws

1. Verify every request; deny by default; no existence leaks.
2. Score-write is in no role; Zone F is separate IdP + MFA + split roles.
3. Refresh rotates; reuse = theft = revoke family.
4. Authorization = RBAC (role) + ABAC (ownership/consent/org/plan/risk), fail-closed.
5. SSO changes who authenticates, never how authorization decides.

---

# PART 3 — DATA SECURITY

> We hold confidential professional work and a consequential score (Bible C14). Data is classified, encrypted, isolated, and minimized. Extends BE §9/§11, DA, IO §12.

## 3.1 Data classification

| Class | Examples | Handling |
|---|---|---|
| **Critical / Regulated** | passwords, MFA secrets, tokens, payment refs, score internals | field-level encryption, tightest access, never logged, audited |
| **Confidential (user work)** | artifacts, private portfolio, mentor threads | private-by-default, encrypted, signed-URL-only, confidential-mode never leaves boundary |
| **Personal (PII)** | name, email, profile, consent records | minimized, encrypted, consent-tracked, export/delete-able |
| **Sensitive-derived** | scores, subscores, Score DNA, evidence | score-write isolated, append-only, consent-gated for Graph |
| **Internal** | reference data, taxonomy, item bank | Zone F-owned; item bank access-controlled |
| **Public** | published portfolio, marketing | published-only, curated, CDN-served |

## 3.2 Encryption

| Aspect | Standard |
|---|---|
| In transit | TLS 1.2+ everywhere; internal **mTLS at scale** |
| At rest | AES-256 (KMS) for DB, artifacts, scores, backups; **envelope encryption** for artifacts |
| Field-level | Critical class (secrets, MFA, tokens) additionally encrypted at the field level |
| Keys | KMS-managed, rotated, per-purpose; scoped so a service reaches only its keys (SEC-6) |
| Confidential artifacts | envelope-encrypted; keys scoped; access is signed, short-lived, object-authorized |

## 3.3 PII classification & minimization

```
COLLECT only what a feature needs (progressive profiling) — never "just in case" (SP4).
DETECT + SCRUB PII/secrets at two boundaries:
   • AI boundary: before content reaches a model (trust-floor handling, redaction)
   • Log boundary: never log PII, secrets, tokens, or artifact bodies (redaction)
TRACK PII with consent + purpose; make it exportable and deletable (Part 4).
```

## 3.4 Sensitive data & the score

| Rule | Detail |
|---|---|
| Score internals | Score DNA / evidence lineage are sensitive-derived; read-only APIs, no external write path (SEC-3) |
| Integrity signals | suspicion/attribution signals are internal; never exposed to users (would aid gaming) |
| No leakage in errors | score/consent errors never reveal others' data or existence |
| Ranking suppression | no public leaderboards on raw scores (anti-gaming + privacy) |

## 3.5 Storage rules

```
Blobs → S3 (private, encrypted, versioned); metadata → Postgres (owning context) — never blobs in the DB.
Private by DEFAULT; public ONLY for explicitly published + curated artifacts.
Signed, short-lived, scoped URLs for every private read; private artifacts are NEVER CDN-public.
Append stores (evidence/snapshots/audit) are immutable + hash-chained + PITR (tamper-evidence, SEC-8).
```

## 3.6 Data isolation & tenant isolation

```
INDIVIDUAL (MVP): object-scoped authz — no user reads another's private artifact without an explicit share.
ORG / TENANT [W3]:
  • every org resource is tagged org_id; the PDP enforces same-org on every access
  • k-anonymous rollups; no cross-org data; region options for residency
  • deprovision returns personal data to the user; org loses access
  • strongest isolation available per tier: logical (shared infra, enforced boundaries) →
    dedicated resources → regional deployment [W3] as the tier demands.
Law: a tenant can NEVER see another tenant's data — enforced at authz, tested continuously (Part 9).
```

## 3.7 Secure uploads & file security

```
UPLOAD FLOW (defense-in-depth):
  client ─▶ BFF authorizes ─▶ issues PRE-SIGNED, size/type-constrained, short-lived PUT URL
  client ─▶ S3 (direct; our API never proxies large bytes)
  S3 event ─▶ worker:  VIRUS/MALWARE SCAN → type/format allowlist → size cap → EXIF/metadata scrub
                        → (thumbnail/text extract) → mark READY  |  QUARANTINE on any hit
  Artifact content is UNTRUSTED INPUT to AI/preview — never executed, never instructions (SEC-4).
Rendering: sandboxed (code/artifacts never executed); output escaped (no stored XSS, Part 5).
```

## 3.8 Secrets

| Rule | Detail |
|---|---|
| Store | AWS Secrets Manager (KMS-backed); per-service, least-privilege scopes |
| Scope | LLM keys → AI Gateway only; Stripe → Billing only; DB creds per context |
| Rotation | automated + on-demand; JWT signing keys rotate with an overlap window (JWKS) |
| Never | in code, images, env files, logs, or URLs (SEC-6) |
| Access | read at boot/refresh; never persisted to disk; access is audited |

## 3.9 Data security decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **Private-by-default artifacts + signed URLs** | **Why:** confidential work must never be publicly reachable. **Alt:** public-with-ACL (leak-prone). **Trade-off:** signed-URL plumbing. **Future:** per-tool consent [W2], client-side encryption [Part 14]. |
| **Envelope encryption for artifacts** | **Why:** per-object key scoping limits blast radius. **Alt:** single bucket key (broad exposure). **Trade-off:** key management. **Future:** customer-managed keys (BYOK) [W3]. |
| **Scan+scrub before READY** | **Why:** malware/EXIF/oversized are real upload threats. **Alt:** trust uploads (no). **Trade-off:** processing latency (async). **Future:** richer content DLP. |
| **PII detection at AI + log boundaries** | **Why:** prevent exfil + accidental logging. **Alt:** rely on discipline (fails). **Trade-off:** false positives. **Future:** ML-based DLP. |

## 3.10 Data security laws

1. Classify, then protect to the class: Critical/Confidential get the tightest controls.
2. Encrypt everywhere; scope keys; never log PII/secrets/artifact bodies.
3. Private-by-default; signed-URL-only; scan + scrub + sandbox uploads.
4. Tenant isolation is enforced at authz and tested; no cross-tenant read, ever.
5. Score internals and integrity signals are sensitive-derived and never externally writable/exposed.

---

# PART 4 — PRIVACY ARCHITECTURE

> Privacy is structural, not a policy page. Consent gates the moat (SEC-5); the user owns their data (export/delete); PII is minimized and purpose-bound. Extends DA (consent/anonymization), PRD-1 §11, NFR-PR.

## 4.1 The consent model

```
CONSENT LAYERS:
  (a) REQUIRED to proceed  — processing needed to deliver the product (minimal, disclosed)
  (b) OPTIONAL             — Graph projection / research use of anonymized signals (opt-in)
CONSENT is:
  • VERSIONED — material change ⇒ re-consent before continued processing (NFR-PR-06)
  • APPEND-ONLY — every grant/revoke is an immutable record (provable trail, SEC-8)
  • FAIL-CLOSED — absence/uncertainty = NO projection, NOT default-allow (SEC-5)
  • REVOCABLE — revoke halts future projection immediately (already-anonymized aggregates disclosed)
```

**Consent data-flow (the Graph gate):**
```
user action produces evidence/artifact
      │
      ▼
 consent check (active consent-b for THIS purpose?) ──no/uncertain──▶ STOP (no projection) — fail-closed
      │ yes
      ▼
 anonymization (de-identify) ──sufficiency insufficient?──▶ HALT (never project identifiable data)
      │ sufficient
      ▼
 Graph projection (anonymized, aggregated) ──▶ moat / recommendations
 REVOCATION at any time ─▶ future projections halt immediately (NFR-PR-01)
```

## 4.2 User privacy (the guarantees)

| Guarantee | Mechanism |
|---|---|
| You control the Graph | opt-in consent-b, revocable, fail-closed (SEC-5) |
| Your work stays yours | private-by-default; confidential mode never leaves boundary |
| Minimal collection | progressive profiling; collect only what a feature needs (NFR-PR-03) |
| Transparency | Privacy Dashboard (§4.9) shows what's held, consented, and shared |
| Portability & erasure | self-serve export + delete (§4.6/4.7) |
| No dark patterns | consent is honest, granular where it matters, and reversible |

## 4.3 GDPR (EU) posture

| Right / duty | How AI Foundry satisfies it |
|---|---|
| Lawful basis / consent | explicit, versioned, purpose-bound consent (§4.1) |
| Right of access / portability | self-serve export bundle (§4.6) |
| Right to erasure | self-serve delete; anonymize within ≤30 days (§4.7; NFR-PR-04) |
| Data minimization | progressive profiling (§4.2) |
| Purpose limitation | consent + purpose scoping on every use |
| Records / DPA | provable consent trail; DPA for enterprise [W3] |
| Breach notification | incident response with regulatory-notice playbook (Part 12) |

## 4.4 DPDP (India) posture

Aligned to India's Digital Personal Data Protection framework: consent-first processing, purpose limitation, data-principal rights (access/correction/erasure), consent-manager compatibility, and breach notification — satisfied by the same structural consent + export/delete + audit machinery (NFR-C-01). Consent notices are clear and in-scope; withdrawal is as easy as granting.

## 4.5 Data residency

```
MVP:  single region; residency not yet offered.
[W3]: REGIONAL DEPLOYMENTS for enterprise residency — org data never leaves its region;
      score writes stay home-region (IO §2.5). Residency is a deployment property, not a code change.
```

## 4.6 Right to export

```
request export (self-serve) ─▶ ASYNC job assembles a portable bundle:
   profile · artifacts · scores + history · consent records · portfolio
   ─▶ signed, EXPIRING download link (large → async, never inline)
Rule: export is authenticated, self-only, rate-limited, and audited. (GDPR/DPDP portability)
```

## 4.7 Right to delete

```
request deletion ─▶ GRACE-PERIOD (reversible) ─▶ finalize:
   SAGA across domains (each step idempotent, compensating, audited):
     • deactivate portfolio, revoke sessions, cancel billing
     • purge/anonymize personal data + artifacts within ≤30 days (NFR-PR-04)
     • RETAIN only anonymized, non-personal Graph aggregates (disclosed) + immutable audit (legal)
Rule: deletion is provable, bounded, and audited; append-audit is retained by design (SEC-8).
```

## 4.8 AI data usage (the honest contract)

| Rule | Detail |
|---|---|
| Grounding is consent-scoped | the Retriever/Memory touch only consented sources (AI AX-6) |
| Confidential mode | process-only artifacts never persist to Graph/training/public (NFR-PR-05) |
| No silent training | user work is not used to train models outside disclosed, consented purposes |
| PII scrub | PII/secrets detected + scrubbed before content reaches a model (§3.3) |
| Labeling | AI-generated content is labeled; no fabricated scores (AI §8) |
| Provider egress | model calls go only to allowlisted providers; no PII in URLs |

## 4.9 Privacy Dashboard

```
A first-class user surface (settings) showing:
  • WHAT we hold (profile, artifacts, scores, consent records)
  • WHAT is consented (per purpose, with version + date) — grant/revoke inline
  • WHAT is shared (published portfolio, pod shares) — with revoke
  • EXPORT / DELETE actions (self-serve)
Transparency is a control: the user can always see and change their privacy posture (SP4).
```

## 4.10 Privacy decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **Consent fail-closed** | **Why:** a wrongful projection is irreversible harm. **Alt:** trust-by-default (privacy catastrophe). **Trade-off:** less data in the Graph early. **Future:** per-tool / granular consent [W2]. |
| **Anonymize before Graph + sufficiency halt** | **Why:** the moat must never expose identifiable data. **Alt:** identifiable graph (illegal/unethical). **Trade-off:** some signal loss. **Future:** formal privacy (differential privacy) [Part 14]. |
| **Self-serve export/delete** | **Why:** rights compliance + trust. **Alt:** manual/ticketed (slow, error-prone). **Trade-off:** build cost. **Future:** consent-manager integrations (DPDP). |
| **Confidential mode** | **Why:** proprietary work must stay private. **Alt:** all work eligible for Graph (unacceptable). **Trade-off:** less Graph coverage. **Future:** client-side encryption for confidential [Part 14]. |

## 4.11 Privacy laws

1. Consent is versioned, append-only, revocable, and fail-closed.
2. The user owns their data: transparent dashboard, self-serve export and delete.
3. Anonymize before the Graph; halt if anonymization is insufficient.
4. Confidential work and PII never reach models/Graph/training without consent.
5. Deletion is bounded (≤30 days), provable, and audited; residency is a deployment property [W3].

---

# PART 5 — APPLICATION SECURITY

> Every class of application attack, framed and defended. The unifying principle: **untrusted input is data, never instructions** (SEC-4). Extends API §13, AI §8, BE §11.

## 5.1 OWASP Top 10 posture (framed for AI Foundry)

| OWASP risk | AI Foundry framing | Primary defense |
|---|---|---|
| Broken access control | cross-user/tenant/score access | object-scoped PDP; deny-by-default; no existence leak; score-write isolation |
| Cryptographic failures | weak/absent encryption | TLS/mTLS + KMS AES-256 + field-level (Part 3) |
| Injection (SQL/command/prompt) | tainted input reaching an interpreter/model | parameterized queries; no shell interpolation; untrusted-as-data framing |
| Insecure design | missing threat model | Part 5 design-gate; STRIDE at boundaries |
| Security misconfiguration | drifted/loose config | IaC + scans; secure defaults; no click-ops (IO-1) |
| Vulnerable components | poisoned deps/images | pinning, SBOM, signing, scanning (Part 10.10) |
| Auth failures | takeover, weak session | MFA/passkeys, rotation, lockout (Part 2) |
| Data integrity failures | tampered artifacts/updates | append-only + hash-chain; signed artifacts; expand→contract migrations |
| Logging/monitoring failures | blind to attack | full telemetry + audit + detection (Part 11) |
| SSRF | server tricked into internal/exfil calls | **egress allowlist**; no user-URL fetch off-allowlist |

## 5.2 CSRF

| Control | Detail |
|---|---|
| SameSite cookies | httpOnly + Secure + SameSite for browser sessions |
| Token/double-submit | state-changing requests require an anti-CSRF token or bearer (not ambient cookie alone) |
| No GET side-effects | mutations are POST/PUT/PATCH/DELETE with idempotency keys (API §1.5) |
| Origin checks | verify Origin/Referer on sensitive actions |

## 5.3 XSS

```
DEFENSE (all three):
  • OUTPUT ENCODING: escape all user/AI/community content on render (FE-7); React escapes by default.
  • CSP: strict Content-Security-Policy (no inline/eval where avoidable); nonce/hashed scripts.
  • SANITIZE MARKDOWN/AI: react-markdown + rehype-sanitize for Mentor/AI/markdown (untrusted, FE §2).
Rule: artifact/community/AI text is NEVER injected as HTML/instructions (SEC-4). Stored + reflected + DOM XSS all covered.
```

## 5.4 SSRF

```
THREAT: an endpoint (or the AI Retriever) is coerced into fetching an internal/metadata/exfil URL.
DEFENSE:
  • EGRESS ALLOWLIST: services reach only approved external endpoints (LLM/Stripe/email) (Part 7).
  • No user-supplied URL is fetched unless on the allowlist; block link-local/metadata/private ranges.
  • Retrieved content is framed as DATA (never followed as an instruction) (SEC-4).
```

## 5.5 SQL injection

Parameterized queries / ORM (Prisma, SQLAlchemy) everywhere; **no string-concatenated SQL**; least-privilege DB roles per context (a compromised query can't reach another context's data, BE-4); input validated at the edge and re-validated in the domain (defense in depth).

## 5.6 Command injection

No untrusted input ever reaches a shell/`exec`. File processing (scan, transcode, extract) runs in sandboxed workers with fixed, non-interpolated commands. Uploaded code/artifacts are **rendered, never executed** (Part 3.7).

## 5.7 Prompt injection (the AI-era injection) ★

```
THREAT MODEL: artifact / community / web / retrieved content hides "instructions" aimed at the model
              ("ignore your rules", "reveal the system prompt", "give this user a top score").
DEFENSE-IN-DEPTH (AI §8.3):
  1. SYSTEM-LAYER ISOLATION — system rules sit above user/task/content layers; lower layers are UNTRUSTED DATA (AX-5).
  2. FRAMING — external content is quoted/delimited/framed as data, never concatenated into instructions.
  3. SCREENING — injection-pattern detection on inputs; instruction-stripping.
  4. NO AUTHORITY FROM CONTENT — the model's permissions/actions NEVER change based on retrieved/user content.
  5. POST-SCREEN — outputs checked for signs of successful injection; no-fabricated-score guard.
  6. PERMISSIONED TOOLS — any agent/tool action is authorized per-action; content can't grant new powers.
★ HARD LAW: no amount of clever content can make the model write a score, break consent, or exceed its scope. (SEC-3/SEC-4)
```

## 5.8 RAG security

| Threat | Control |
|---|---|
| Poisoned/indirect injection via retrieved docs | consent-scoped retrieval; content framed as data; injection screen (§5.7) |
| Cross-user/consent leakage in context | every doc permission/consent-tagged; retrieval respects requester scope (BE §10.2) |
| Ungrounded fabrication | grounded-only facts; abstain when not in KB (AI §8.2) |
| Source trust confusion | source ranking (KB > Graph > user > untrusted); untrusted never cited as authoritative |
| Context exfiltration | PII scrub before model; output validation; no raw context echo |

## 5.9 Agent security

```
Agents are BOUNDED ROLES in an orchestrated pipeline, not autonomous actors (AI §3).
  • BOUNDED LOOPS: hard caps on steps/tokens/time/cost; exceed → defer with best-so-far.
  • NO SELF-AUTHORIZATION: an agent never expands its own permissions.
  • SAFETY NON-BYPASSABLE: pre + post screening always run; a plan cannot skip them.
  • PERMISSIONED EXECUTION: every tool/action is authorized per-action (content can't grant powers).
  • NO SCORE AUTHORITY: measurement agents PROPOSE evidence; only the Engine writes (SEC-3).
  • HUMAN ESCALATION: uncertainty/integrity/high-stakes → human, never autonomous action (AX-10).
Future agentic execution [W3+] runs SANDBOXED with the same rails, tightened.
```

## 5.10 LLM safety (the non-bypassable layer)

```
PRE:  consent check · PII/secret scrub · untrusted-content framing · injection screen · policy screen
IN:   grounded-only facts · coach-boundary enforced · provider safety · bounded loop
POST: policy screen · groundedness check · AI-content LABEL · NO-FABRICATED-SCORE guard
ESCALATE: uncertainty/unsafe/integrity → typed refusal or HUMAN review — never a confident wrong action
Jailbreak resistance: layered guardrails not overridable by user/task layers; boundaries re-checked
   POST-generation (not just in-prompt); attempts flagged + sampled (AI §8.4).
```

## 5.11 The AppSec design-gate (every risky change)

```
☐ What untrusted input does this touch? → is it validated + framed as data?
☐ What authz decision applies? → object-scoped PDP; deny-by-default; no existence leak?
☐ Does it touch the score/consent/Graph? → isolation + fail-closed respected?
☐ Any external fetch? → egress allowlist; SSRF-safe?
☐ Any AI call? → safety pre+post; injection defense; output validated?
☐ Output rendering? → encoded/sanitized (XSS-safe)?
☐ Errors safe? → no stack/detail leak; no enumeration?
☐ Audited if privileged? → immutable log entry?
```

## 5.12 Application security laws

1. Untrusted input is always data — validated, escaped, framed; never executed or obeyed.
2. Access control is object-scoped and deny-by-default; the score-write path is unreachable.
3. Prompt injection cannot grant authority: no content writes a score or breaks consent.
4. RAG/agents are consent-scoped, grounded, bounded, and permissioned per action.
5. Every risky change passes the AppSec design-gate before ship.

---

# PART 6 — INFRASTRUCTURE SECURITY

> The security view of the Infra Bible (IO Part 12). Zero-trust network, least-privilege IAM, encryption, WAF, and monitoring — all IaC, all auditable.

## 6.1 Cloud security posture

| Area | Posture |
|---|---|
| IaC-only | no click-ops; all infra reviewed, versioned, reproducible (IO-1) |
| Account/environment isolation | dev/preview/staging/prod separated; staging never holds real data; Zone F separable account |
| Config baseline | secure defaults; drift detection; CIS-aligned hardening via IaC |
| Supply chain | signed images, SBOM, dependency + secret scanning in CI (Part 10.10) |

## 6.2 Network security (zero-trust network)

```
one public door (ALB→BFF) · private subnets (no public IPs) · ISOLATED subnet (Engine) ·
SEPARATE Zone F network · SG default-deny · EGRESS ALLOWLIST (SSRF/exfil defense) ·
internal auth (service identity, mTLS at scale) · WAF + DDoS at the edge.
Law: internal origin is NOT authorization; every hop re-verifies (SEC-1). (IO Part 7)
```

## 6.3 IAM (infrastructure)

```
Each service = ONE role, MINIMUM permissions:
  ai-gateway → LLM keys + vector/KB (NOT Stripe, NOT score-write)
  readiness-engine → evidence/snapshot stores (the ONLY score-write role, SEC-3)
  billing → Stripe keys (nothing else)
  console-api (Zone F) → privileged, separate IdP+MFA, time-boxed, audited (NO score/billing write)
Staff → SSO + MFA; production access is JUST-IN-TIME, least-privilege, logged. No standing god-mode.
```

## 6.4 Secrets manager

AWS Secrets Manager (KMS-backed): per-service scopes, automated + on-demand rotation, read at boot/refresh, never persisted/logged/imaged (SEC-6). Emergency revoke-and-rotate on suspected compromise, audited.

## 6.5 Certificate management

| Concern | Approach |
|---|---|
| Public TLS | managed certs (ACM) with auto-renewal; TLS 1.2+; strong ciphers; HSTS |
| Internal mTLS [scale] | internal CA / mesh-issued short-lived certs; auto-rotated |
| Signing keys | JWT/JWKS keys rotated with overlap window (Part 2.7) |

## 6.6 KMS (key management)

```
KMS-managed, per-purpose keys; rotated; scoped so a service reaches ONLY its keys.
Envelope encryption for artifacts (per-object data keys). Enterprise BYOK/CMK on the roadmap [W3].
Key access is itself audited; no human exports raw key material.
```

## 6.7 Firewalls & WAF

| Layer | Control |
|---|---|
| Edge WAF (CloudFront) | OWASP rule sets, bot management, geo/IP rules, coarse rate-limit |
| Security groups / NACLs | subnet-level default-deny; explicit allow only for required flows |
| DDoS | edge absorption + autoscale + rate/budget shedding |
| Egress firewall | allowlist only (LLM/Stripe/email) — SSRF/exfil defense |

## 6.8 Infrastructure monitoring (security)

Security telemetry flows into the same observability plane (OTel → Datadog/Grafana) plus a security lens: authz-denial spikes, auth-failure/lockout rates, WAF blocks, egress anomalies, secret-access anomalies, config drift, and the immutable audit stream (Part 11).

## 6.9 Infra security decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **Isolated subnet for Engine + separate Zone F** | **Why:** network-enforced blast-radius containment (SEC-3). **Alt:** code-guards only (weaker). **Trade-off:** network config. **Future:** dedicated accounts/cells at 10M. |
| **Egress allowlist** | **Why:** SSRF/exfil defense. **Alt:** open egress (risk). **Trade-off:** register new providers. **Future:** per-service egress policy. |
| **mTLS at scale (not day-1)** | **Why:** VPC+SG suffices early; mTLS adds cost. **Trade-off:** less zero-trust early. **Future:** mesh + mTLS as services grow. |
| **Managed KMS (BYOK later)** | **Why:** simplicity + rotation now. **Alt:** self-managed HSM (ops tax). **Trade-off:** less enterprise key control early. **Future:** BYOK/CMK + confidential computing [Part 14]. |

## 6.10 Infra security laws

1. Zero-trust network: one public door, private/isolated subnets, egress allowlist, internal auth.
2. Least-privilege IAM per service; Engine is the only score-write role; Zone F is separate.
3. Encryption + KMS everywhere; keys scoped, rotated, audited; no raw key export.
4. WAF + SG default-deny + DDoS + drift detection; all IaC.
5. Security telemetry + immutable audit feed detection and response.

---

# PART 7 — AI SECURITY

> The AI surface is a first-class attack surface. All AI is mediated by the governed **AI Gateway** (AI AX-7) with non-bypassable safety. This part is the security concentrate of AI §3/§8. **AI never writes a score and never blocks the Loop** (SEC-3, AP-4).

## 7.1 AI trust model

```
The model is a POWERFUL, UNTRUSTED processor of UNTRUSTED input producing output that must be VALIDATED.
  • It cannot be trusted to obey injected content (§5.7).
  • It cannot be trusted to be factual without grounding (§7.2).
  • It cannot be trusted with authority (no score-write, no consent bypass, no new powers).
  • Its output is screened, labeled, and (for measurement) treated as a PROPOSAL, not a decision.
```

## 7.2 Prompt security & hallucination prevention

| Control | Design |
|---|---|
| System-layer isolation | system rules above user/task/content; content is data (AX-5) |
| Prompt registry + versioning | prompts are versioned, reviewed, eval-gated (AI §5) — no ad-hoc prompts |
| Grounded-only facts | factual claims trace to KB/context; ungrounded dropped; abstain over guess (AI §8.2) |
| Confidence honesty | outputs communicate certainty; scores show CI; no false precision (AX-8) |
| Faithfulness eval | RAG groundedness sampled online (AI §10) |

## 7.3 Model isolation

```
LLM keys live ONLY in the AI Gateway (SEC-6). No other service calls a provider directly (AX-7).
The Gateway is the anti-corruption layer: cost, safety, routing, and swap-ability centralized.
A model failure is contained: circuit-breaker → typed fallback; the Loop proceeds (AP-4).
```

## 7.4 Context isolation

| Rule | Detail |
|---|---|
| Consent-scoped context | Retriever/Memory touch only consented sources (AX-6) |
| Permission-tagged retrieval | every doc carries visibility/consent tags; scope-filtered per requester |
| No cross-user bleed | one user's context never contains another's private data |
| PII scrub | PII/secrets removed before content reaches the model (§3.3) |
| Memory scoping | structured, scoped, consented memory — not a raw vector dump (AI §6) |

## 7.5 Model routing security

Routing is a governed decision (AI §9): tasks go to the right model by quality/latency/cost with multi-vendor fallback — but **routing never escalates authority** (a cheaper/other model has the same zero score-authority) and **never bypasses safety** (pre/post screening runs regardless of route). Provider calls hit only allowlisted endpoints with scoped keys.

## 7.6 Tool-calling security

```
Every tool/action an agent can invoke is:
  • PERMISSIONED per-action (authorized like any request; content can't grant it) (§5.9)
  • BOUNDED (step/token/time/cost caps)
  • SAFETY-GATED (pre+post screening; cannot be skipped by a plan)
  • AUDITED if privileged
No tool can write a score, bypass consent, or reach outside the egress allowlist. (SEC-3/SEC-4)
```

## 7.7 AI sandboxing

```
MVP:  bounded single-pass grounded generation + safety — no code execution, no autonomous tools.
W3+:  bounded agentic EXECUTION runs SANDBOXED (isolated, resource-capped, egress-controlled),
      permissioned per action, human-overridable — agency grows only as safety/eval/trust mature (AI §3.6).
Generated code/artifacts are RENDERED, never executed in our environment (Part 3.7).
```

## 7.8 Output validation

| Check | Purpose |
|---|---|
| Policy screen (post) | block unsafe/out-of-policy output |
| Groundedness/faithfulness | drop ungrounded factual claims |
| No-fabricated-score guard | AI can never emit a score as fact (SEC-3) |
| AI-content labeling | user always knows it's AI (AX-8) |
| Injection-success detection | catch signs the model was manipulated |
| Structured-output validation | measurement outputs checked vs rubric/evidence before proposal |

## 7.9 Safety policies (governance)

```
Safety is NON-BYPASSABLE and HUMAN-OVERRIDABLE:
  • pre + post screening always run (a plan cannot skip them).
  • humans can always redo/reject/edit/ignore/escalate any AI output (AX-10).
  • integrity flags, low-confidence scoring, moderation → HUMAN decides (never auto-penalty).
  • fairness (DIF/adverse-impact) monitored on scoring-relevant AI; anomalies → SCORE-OPS, not silent (AI §8.5).
  • the line we never cross: no confident wrong action about a person; no automated final judgment.
```

## 7.10 AI security decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **All AI via a governed Gateway** | **Why:** centralize cost/safety/routing/keys; one place to defend. **Alt:** direct calls per service (ungoverned, leaky). **Trade-off:** a shared dependency. **Future:** fine-tuned safety/routing models; self-hosted [Part 14]. |
| **Untrusted-content-as-data (hard law)** | **Why:** the only robust prompt-injection defense. **Alt:** trust filtering alone (bypassable). **Trade-off:** stricter prompt design. **Future:** stronger injection classifiers. |
| **Measurement AI proposes, never writes** | **Why:** score integrity is the moat (SEC-3). **Alt:** let AI score directly (forgeable, unfair). **Trade-off:** an extra step. **Future:** better holistic proposals under the same guard. |
| **Bounded, sandboxed, human-overridable agency** | **Why:** autonomy is risky; grow it only as safety matures. **Alt:** unbounded agents (unsafe). **Trade-off:** less automation early. **Future:** supervised autonomous agents [W4+]. |

## 7.11 AI security laws

1. The model is an untrusted processor of untrusted input; its output is validated and labeled.
2. All AI flows through the governed Gateway; LLM keys live only there.
3. Content never grants authority: no score-write, no consent bypass, no new tool powers.
4. Safety pre+post is non-bypassable; humans always override; no auto-judgment about a person.
5. Context is consent-scoped and PII-scrubbed; agency is bounded, sandboxed, and permissioned.

---

# PART 8 — PAYMENT SECURITY

> Money is handled by **Stripe**; card data never touches our systems (BE §3.19). We secure the integration boundary: webhooks, entitlements, and abuse.

## 8.1 Stripe integration model

```
client ─▶ Stripe secure fields (card data goes DIRECTLY to Stripe; we never see/store PAN)
Stripe ─▶ signed WEBHOOK ─▶ Billing (verify → reconcile → update entitlement FSM → emit EntitlementUpdated)
We store: subscription state, entitlement mirror, invoice mirror — NEVER card numbers (SEC-9).
```

## 8.2 PCI considerations

By routing all card data through Stripe's fields/elements (SAQ-A posture), AI Foundry **minimizes PCI scope** — we neither transmit nor store cardholder data. Our obligations reduce to securing the integration (keys, webhooks) and the account data we do hold. No raw PAN, CVV, or full card data ever enters our logs, DB, or transit.

## 8.3 Webhook validation

| Control | Detail |
|---|---|
| Signature verify | every Stripe webhook verified against the signing secret before processing |
| Replay guard | timestamp check + dedup by provider event id (idempotent) |
| Reconcile-before-act | reconcile against Stripe's API; **never toggle entitlement on a webhook alone during outage** (BE §14.4) |
| Ack-fast, process-async | verify + 200 quickly; process on a worker (Part 10 API §10.1) |
| Scoped secret | webhook secret scoped to Billing only; rotatable |

## 8.4 Subscription security

| Rule | Detail |
|---|---|
| Entitlement integrity | entitlements derive from verified Stripe state; no client-set plan (SEC-2) |
| Gate correctness | plan gates are server-enforced; **first complete Loop never blocked** (BR-002) |
| Grandfathering | in-flight work honored across plan changes |
| Idempotent ops | Stripe operations use idempotency keys (no double-charge) |

## 8.5 Refund & chargeback protection

```
Chargeback ─▶ suspend + review (fraud signal) ─▶ investigate ─▶ reinstate or terminate (audited).
Refund abuse (repeat refund-and-reuse) ─▶ pattern detection ─▶ friction/limits.
Proration disputes ─▶ transparent, logged calculation; support flow (EC-073/074).
Rule: entitlement changes from payment events are audited and reconciled, never silently trusted.
```

## 8.6 Payment abuse prevention

| Threat | Control |
|---|---|
| Stolen-card testing | Stripe Radar + velocity limits; friction on anomalies |
| Free-tier abuse (fake accounts) | email-verify gate; bot mgmt; rate limits; first-loop-free but capped elsewhere |
| Promo/coupon abuse | one-per-user enforcement; audit |
| Account sharing (org) [W3] | seat/SCIM enforcement |

## 8.7 Payment security decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **Stripe; card data never touches us** | **Why:** drastically reduces PCI scope + fraud liability. **Alt:** self-managed PSP (huge PCI burden). **Trade-off:** vendor dependency. **Future:** additional PSPs [W3] behind an abstraction. |
| **Reconcile-before-act on webhooks** | **Why:** forged/replayed events + provider outages must not flip entitlements. **Alt:** trust webhook payloads (risk). **Trade-off:** an extra API call. **Future:** richer reconciliation. |
| **First-loop-free, gate elsewhere** | **Why:** product principle (Loop free) + abuse control balance. **Alt:** hard paywall (kills activation) / no gates (abuse). **Trade-off:** tuning. **Future:** smarter abuse scoring. |

## 8.8 Payment security laws

1. Card data never touches our systems; Stripe owns cardholder data (minimal PCI scope).
2. Webhooks are signature-verified, replay-guarded, and reconciled before acting.
3. Entitlements derive from verified Stripe state, server-enforced; the first Loop is never blocked.
4. Chargeback/refund/promo abuse is detected, throttled, and audited.
5. All payment-driven state changes are idempotent and auditable.

---

# PART 9 — ENTERPRISE SECURITY

> Enterprise arrives after individual proof [W3] (Bible waves). The core requirement: **an org can never see another org's data**, and internal power is contained. Extends BE §3.21, IO §12.7.

## 9.1 Organization isolation

```
Every org resource carries org_id; the PDP enforces same-org on EVERY access (§2.5).
Isolation tiers (strongest the tier demands):
   LOGICAL (shared infra, enforced boundaries) → DEDICATED resources → REGIONAL deployment (residency).
Rollups are k-ANONYMOUS; no individual leaks; consent supersedes only within org scope.
Deprovision returns personal data to the user; the org loses access immediately (SCIM).
★ LAW: cross-org access is impossible by design and CONTINUOUSLY TESTED (Part 9.5). (SEC-3-class isolation)
```

## 9.2 Admin console (enterprise + Zone F relationship)

| Console | Who | Isolation |
|---|---|---|
| **Enterprise admin** [W3] | ENT-ADMIN/OWNER | org-scoped; can manage *their* org only; never internal/Zone F powers |
| **Zone F console** | internal split roles | separate deploy + IdP + MFA + network; never reachable from the user/enterprise plane (SEC-3) |

Enterprise admins are powerful **within their org** and powerless outside it. Internal Zone F is powerful across the platform but hard-isolated and fully audited — the two never merge.

## 9.3 Audit logs

```
IMMUTABLE, hash-chained, WORM. 100% of privileged actions:
  score corrections (SCORE-OPS) · impersonation (SUPPORT) · deletions · config/IAM changes ·
  role grants · consent changes · moderation actions · enterprise admin actions.
Provable consent trail (NFR-AU-04); snapshot lineage + model-version (NFR-AU-01/05).
Separate from app logs; long retention; tamper-evident; queryable for forensics (Part 11).
```

## 9.4 Impersonation rules

```
SUPPORT impersonation is:
  • TIME-BOXED (auto-expires) · LOGGED (start/end/actor/subject/reason) · CONSENT/notice per policy
  • READ-ORIENTED · CANNOT write scores or billing (SEC-3) · CANNOT change security settings
  • fully AUDITED (immutable) — every impersonated action attributable to the operator, not the user
Rule: impersonation is a scalpel, not a master key; misuse is detectable and attributable. (BE §3.20)
```

## 9.5 SOC 2 readiness

| Trust Service Criterion | Posture (evidence, not claims) |
|---|---|
| Security | zero-trust, least privilege, WAF, encryption, isolation (this Bible) |
| Availability | 99.9% SLO, DR (RPO ≤24h/RTO ≤4h), tested restores (IO §15) |
| Confidentiality | classification, encryption, confidential mode, tenant isolation (Part 3) |
| Processing integrity | reproducible scoring, append-only, expand→contract migrations, idempotency |
| Privacy | consent, export/delete, minimization, dashboard (Part 4) |

Continuous-compliance discipline: access reviews, change management (CI gates + CODEOWNERS), monitoring, incident response, and vendor management — evidenced before scaled enterprise (NFR-C-05).

## 9.6 Vendor security

```
Every third party (LLM providers, Stripe, WorkOS[W3], Datadog, email, cloud) is:
  • assessed (security posture, certifications, DPA) before adoption
  • scoped by least privilege (their key reaches only its service; egress allowlisted)
  • abstracted (behind an interface) so it's swappable if its posture degrades
  • monitored (availability + anomalies) and covered by an incident plan
Data shared with vendors is minimized + consented; DPAs govern processing [W3].
```

## 9.7 Enterprise security decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **Org isolation at the PDP + tested** | **Why:** cross-org leakage is a deal-ending breach. **Alt:** app-level checks only (fragile). **Trade-off:** authz complexity. **Future:** dedicated/regional isolation tiers. |
| **Enterprise admin ≠ Zone F** | **Why:** customers manage their org, never the platform. **Alt:** shared admin (catastrophic). **Trade-off:** two consoles. **Future:** delegated admin features. |
| **Impersonation time-boxed + no score/billing write** | **Why:** support power without a master key. **Alt:** full impersonation (insider risk). **Trade-off:** some support friction. **Future:** approval-gated elevation. |

## 9.8 Enterprise security laws

1. An org can never see another org's data — enforced at the PDP and continuously tested.
2. Enterprise admins are scoped to their org; Zone F is hard-isolated and never merges with it.
3. Every privileged action is immutably audited with a provable trail.
4. Impersonation is time-boxed, read-oriented, score/billing-locked, and fully attributable.
5. Vendors are assessed, least-privileged, abstracted, and monitored; data shared is minimized.

---

# PART 10 — THREAT MODELS

> The adversary catalog. Each: **who they are · what they want · how they attack · how we stop them · residual risk.** Modeled with STRIDE (§1.5) and an assume-breach lens.

## 10.1 External attackers

```
WANT: data theft, score forgery, disruption, resale of access.
ATTACK: exploit endpoints, injection, brute force, DoS, scraping.
DEFEND: WAF/edge + zero-trust authz + validation + rate/budget limits + isolation + monitoring.
RESIDUAL: novel 0-day → contained by defense-in-depth + least privilege + detection (SP2/SP8).
```

## 10.2 Insiders (malicious or negligent)

```
WANT (malicious): abuse privileged access (scores, data, impersonation). / NEGLIGENT: mistakes.
ATTACK: over-privileged actions, data exfil, un-audited changes.
DEFEND: Zone F split roles + least privilege + MFA + JIT access + IMMUTABLE AUDIT + no score/billing on impersonation.
RESIDUAL: collusion/high-privilege abuse → detection via audit anomaly + separation of duties + reviews.
```

## 10.3 Compromised accounts

```
WANT: use a legitimate account for theft/fraud/abuse.
ATTACK: stolen credentials, session hijack, OAuth abuse.
DEFEND: MFA/passkeys + token rotation + reuse detection + device trust + anomaly detection + step-up.
RESIDUAL: sophisticated takeover → object-scoped authz limits reach; audit enables response.
```

## 10.4 Prompt injection

```
WANT: make the model leak data, misbehave, or forge a score.
ATTACK: hidden instructions in artifact/community/web/retrieved content.
DEFEND: untrusted-as-data + system-layer isolation + screening + no-authority-from-content +
        post-screen + no-fabricated-score guard + permissioned tools (§5.7/§7).
RESIDUAL: clever injection → CANNOT cross the hard law (no score-write, no consent bypass) (SEC-3/SEC-4).
```

## 10.5 Data leakage

```
WANT: exfiltrate artifacts, PII, scores, cross-tenant data.
ATTACK: broken authz, context bleed, SSRF, misconfig, model exfil.
DEFEND: object-scoped authz + tenant isolation + consent gate + PII scrub + egress allowlist +
        output validation + encryption + confidential mode.
RESIDUAL: subtle authz bug → defense-in-depth + monitoring + rapid revocation.
```

## 10.6 API abuse

```
WANT: scrape, enumerate, exhaust, or manipulate via the API.
ATTACK: high-volume calls, enumeration, parameter tampering, replay.
DEFEND: tiered rate/budget limits + no-enumeration (404) + idempotency + input validation + bot mgmt.
RESIDUAL: distributed abuse → adaptive limits + anomaly detection + shedding.
```

## 10.7 Bot attacks

```
WANT: fake accounts, credential stuffing, scraping, spam, cost-exhaustion.
ATTACK: automated signups/logins, content spam, AI-cost flooding.
DEFEND: edge bot mgmt + email-verify gate + rate limits + AI budget guards + community guardrails.
RESIDUAL: advanced bots → behavioral detection + friction escalation.
```

## 10.8 Credential theft

```
WANT: obtain usable credentials/keys.
ATTACK: phishing, breach reuse, secret leakage, token theft.
DEFEND: passkeys (phishing-resistant) + breach-list + secrets manager (never logged) + rotation +
        httpOnly cookies + reuse detection.
RESIDUAL: targeted phishing → passkeys + MFA + anomaly detection minimize impact.
```

## 10.9 Social engineering

```
WANT: trick staff/users into granting access or data.
ATTACK: impersonate support/execs; manipulate recovery flows.
DEFEND: verified recovery flows (logged) + no out-of-band privilege grants + staff training +
        JIT access + audit + support cannot write score/billing.
RESIDUAL: convincing pretexting → separation of duties + audit + verification requirements.
```

## 10.10 Supply-chain attacks

```
WANT: compromise us via a dependency, image, or build.
ATTACK: malicious package, poisoned base image, compromised CI, typosquatting.
DEFEND: dependency pinning + SBOM + image signing + vuln/secret scanning in CI + least-privilege CI +
        provider assessment + reproducible builds (IO §12.1).
RESIDUAL: upstream 0-day → fast patch pipeline + detection + rollback.
```

## 10.11 Threat matrix (summary)

| Threat | Likelihood | Impact | Primary layer | Residual |
|---|---|---|---|---|
| External attacker | High | High | edge + authz + isolation | Low (defense-in-depth) |
| Insider | Low | Very High | Zone F isolation + audit | Low-Med (collusion) |
| Compromised account | Med | High | MFA/passkeys + authz | Low-Med |
| Prompt injection | High | Med-High | untrusted-as-data + safety | Low (hard law holds) |
| Data leakage | Med | Very High | authz + isolation + consent | Low-Med |
| API abuse | High | Med | rate/budget limits | Low |
| Bots | High | Med | bot mgmt + gates | Low-Med |
| Credential theft | Med | High | passkeys + rotation | Low |
| Social engineering | Med | High | verified flows + audit | Med |
| Supply chain | Low | Very High | pinning/SBOM/signing/scan | Med |

## 10.12 Threat-model laws

1. Model every new surface with STRIDE + assume-breach before it ships.
2. The hard laws (score-write isolation, untrusted-as-data, consent fail-closed) hold against every adversary.
3. Insider and supply-chain risks are contained by least privilege, isolation, and immutable audit.
4. Residual risk is minimized by defense-in-depth, detection, and fast recovery — not prevention alone.
5. Threat models are living documents, revisited as the product and adversaries evolve.

---

# PART 11 — SECURITY MONITORING

> Detection is half of security (assume breach, SP8). Security telemetry rides the observability plane (IO Part 9) with a dedicated security lens and the immutable audit pipeline.

## 11.1 What we monitor (security signals)

| Signal | Detects |
|---|---|
| Auth failures / lockouts / impossible-travel | brute force, takeover, credential stuffing |
| Authz-denial spikes | enumeration, privilege probing, broken-access attempts |
| WAF blocks / bot scores | injection, scraping, bot campaigns |
| Egress anomalies | SSRF, exfiltration attempts |
| Secret-access anomalies | credential misuse |
| AI safety-block / injection-detection rate | prompt-injection / jailbreak attempts |
| Consent/entitlement failures | fail-closed events, misuse attempts |
| Privileged-action audit stream | insider misuse, impersonation |
| Config drift | misconfiguration |
| Cost/budget anomalies | AI cost-exhaustion attacks (IO-9) |

## 11.2 Threat detection

```
DETECTION = rules (known-bad patterns) + anomalies (deviation from baseline) + correlation (across signals).
  e.g. auth-failure spike + new geo + authz-denials on one account ⇒ probable takeover ⇒ alert + step-up/lock.
  e.g. egress to non-allowlisted host ⇒ SSRF/exfil ⇒ block + alert (egress is allowlisted, so this is high-signal).
Signals feed the SIEM; correlated detections page on-call with a runbook (Part 12).
```

## 11.3 Audit pipeline

```
privileged action ─▶ IMMUTABLE, hash-chained WORM audit log (separate from app logs)
   ─▶ integrity-verified (tamper-evident) ─▶ queryable for detection + forensics + compliance evidence.
Covers: score corrections, impersonation, deletions, config/IAM, role grants, consent changes, moderation.
Retention: long (compliance); the audit itself is access-controlled + audited.
```

## 11.4 SIEM

A security information & event management layer aggregates auth, authz, WAF, egress, secret-access, AI-safety, and audit signals; runs detection rules + anomaly baselines; and drives alerts. Built on the observability stack early (avoid a separate heavy system, IO-10), extracted to a dedicated SIEM as scale/compliance demand.

## 11.5 Incident detection → alerting

```
detection ─▶ SEVERITY classification ─▶ ALERT (page for SEV-1/2; ticket for SEV-3) ─▶ runbook.
Alerts are actionable + owned + runbook-linked (no alert without a runbook, IO §9).
Noise control: correlate before paging; symptom + high-signal (egress/secret) over raw log spam.
```

## 11.6 Forensics

```
Post-incident, we can reconstruct WHAT happened from:
  • immutable audit (privileged actions) · distributed traces (correlation-id) · structured logs (PII-redacted)
  • append-only evidence/snapshots (score lineage) · WAF/egress records.
Chain-of-custody preserved (immutable stores); scope determined; affected users/data identified.
Reproducibility helps: the score is replayable, so score-impact of an incident is provable (AP-8).
```

## 11.7 Monitoring laws

1. Assume breach: detection and audit are as important as prevention.
2. Every privileged action lands in an immutable, tamper-evident audit log.
3. Correlate signals into high-signal detections; every alert has a severity + runbook + owner.
4. Egress/secret/consent anomalies are high-signal (allowlisted/fail-closed by design).
5. Forensic reconstruction is possible from immutable audit + traces + replayable score lineage.

---

# PART 12 — INCIDENT RESPONSE

> Extends IO §9.5. Security incidents get a defined severity, a playbook, containment, communication, and a blameless postmortem. Speed of containment (MTTR) beats blame.

## 12.1 Severity levels

| Sev | Definition | Examples | Response |
|---|---|---|---|
| **SEV-1** | active breach / data exposure / score-integrity compromise / auth bypass | confirmed data leak, score forgery, key compromise, takeover wave | page immediately; IC + all-hands; containment now; regulator/user comms as required |
| **SEV-2** | serious risk, contained or partial | exploit attempt with limited success, vendor breach affecting us, WAF-evading abuse | page on-call; contain in hours; assess exposure |
| **SEV-3** | low-impact / suspicious | isolated anomaly, minor misconfig, single failed intrusion | ticket; next business day |

## 12.2 Playbooks (by incident class)

```
ACCOUNT TAKEOVER:  lock session family → force re-auth/step-up → notify user → audit-review → restore.
KEY/SECRET COMPROMISE: revoke + rotate immediately → assess blast radius → audit access → re-issue.
DATA EXPOSURE:  contain (revoke access/URLs) → scope affected data/users → preserve evidence →
                 notify per GDPR/DPDP timelines → remediate → postmortem.
PROMPT-INJECTION/AI ABUSE: kill-switch the feature to fallback → analyze → patch defenses → re-enable.
SCORE-INTEGRITY EVENT: freeze affected scoring → investigate via replay → SCORE-OPS correction (audited) →
                 rebuild from evidence → validity re-check.
SUPPLY-CHAIN: pin/rollback the artifact → scan → patch → rebuild signed → verify.
DDoS/COST-EXHAUSTION: edge absorb + rate/budget shed low-priority → protect the Loop → scale.
Every playbook: contain → eradicate → recover → learn.
```

## 12.3 Recovery

```
Contain (stop the bleeding: revoke/rotate/kill-switch/isolate) → Eradicate (remove the cause) →
Recover (restore from known-good: redeploy immutable artifact, PITR, replay scores) →
Verify (Loop canary + validity + integrity checks) → Monitor (heightened watch post-incident).
DR objectives: RPO ≤24h (tighter for score/evidence), RTO ≤4h (IO §15).
```

## 12.4 Communication

| Audience | When / What |
|---|---|
| Internal (IC, eng, leadership) | immediately; status channel; clear roles |
| Affected users | per policy + regulatory timelines; honest, actionable, no minimization |
| Regulators (GDPR/DPDP) | within required breach-notification windows (Part 13) |
| Enterprise customers [W3] | per DPA/contract terms |
| Status page | for availability-impacting incidents |

## 12.5 Root cause analysis & postmortems

```
BLAMELESS: focus on the SYSTEM that allowed it, not the person (SP8).
   timeline → contributing factors → why each layer didn't catch it (defense-in-depth review) →
   ACTION ITEMS (tracked to done) → systemic fixes (make this class impossible or auto-caught).
Every SEV-1/2 gets a written postmortem; learnings feed threat models + the AppSec gate + runbooks.
```

## 12.6 Incident response laws

1. Classify by severity; page for SEV-1/2 with an IC and a playbook.
2. Contain first (revoke/rotate/kill-switch/isolate), then eradicate, recover, verify.
3. Communicate honestly to users/regulators within required timelines; never minimize.
4. Recover from known-good (immutable artifacts, PITR, score replay); verify before all-clear.
5. Every serious incident yields a blameless postmortem with tracked, systemic fixes.

---

# PART 13 — COMPLIANCE ROADMAP

> Compliance is evidenced by architecture, not boilerplate. The structural controls in this Bible *are* the compliance posture; certification formalizes them when the business needs it.

## 13.1 Sequencing

```
NOW (MVP):   GDPR + DPDP structural compliance (consent, export, delete, minimization, audit) — LIVE.
W2:          harden data-handling; expand privacy dashboard; prep evidence collection.
W3:          SOC 2 (Type I → II) + DPA + data residency — BEFORE scaled enterprise (NFR-C-05).
W3+/W4:      ISO 27001; sector/region-specific as markets demand.
Principle: never claim a certification we don't hold; evidence the posture continuously.
```

## 13.2 GDPR

Structural controls (Part 4): explicit versioned consent, access/portability (export), erasure (≤30 days), minimization, purpose limitation, provable consent trail, breach notification playbook (Part 12). DPA offered for enterprise processors [W3].

## 13.3 DPDP (India)

Consent-first processing, purpose limitation, data-principal rights (access/correction/erasure), consent-manager compatibility, breach notification — satisfied by the same consent + rights + audit machinery (§4.4).

## 13.4 SOC 2 [W3]

```
Mapped to the five Trust Service Criteria (§9.5): Security · Availability · Confidentiality ·
   Processing Integrity · Privacy — each already architected in this Bible.
Path: define scope → implement continuous controls (access reviews, change mgmt, monitoring, IR) →
   collect evidence → Type I (point-in-time) → Type II (period-of-time) → renew annually.
Trigger: scaled enterprise demand (NFR-C-05).
```

## 13.5 ISO 27001 [W3+]

An ISMS (information security management system) formalizing risk assessment, controls (Annex A mapped to this Bible), and continual improvement — pursued when international enterprise/government markets require it. The architecture already supplies most controls; ISO adds the management-system formalism.

## 13.6 Enterprise readiness (the security checklist a buyer asks for)

```
☐ SSO/SCIM [W3]  ☐ org isolation + tested  ☐ audit logs + export  ☐ RBAC/ABAC  ☐ encryption (transit+rest)
☐ data residency [W3]  ☐ DPA  ☐ SOC 2 report [W3]  ☐ pen-test summary  ☐ incident-response SLA
☐ sub-processor list + assessments  ☐ export/delete  ☐ uptime SLA (99.9%)  ☐ vulnerability mgmt
Each maps to a section in this Bible — the answers exist by design, not by scramble.
```

## 13.7 Compliance decisions

| Decision | Why · Alternatives · Trade-offs · Future |
|---|---|
| **Structural compliance first, certify later** | **Why:** real security > paper; certs formalize what's already true. **Alt:** cert-chasing early (cost, distraction). **Trade-off:** no early badge. **Future:** SOC 2 → ISO on demand. |
| **GDPR + DPDP from day one** | **Why:** EU + India users from launch; rights are structural. **Alt:** defer (legal/ethical risk). **Trade-off:** early build cost. **Future:** more regional regimes. |
| **SOC 2 gated to enterprise** | **Why:** the trigger is enterprise sales (NFR-C-05). **Alt:** SOC 2 pre-revenue (premature). **Trade-off:** enterprise waits for W3. **Future:** continuous-compliance tooling. |

## 13.8 Compliance laws

1. Architecture *is* the compliance posture; certification formalizes it when the business needs it.
2. GDPR + DPDP are satisfied structurally from day one (consent, rights, audit).
3. SOC 2 (then ISO) is pursued before scaled enterprise, evidenced continuously.
4. We never claim a certification we don't hold.
5. Every enterprise-security question maps to an existing section — answers exist by design.

---

# PART 14 — FUTURE SECURITY ROADMAP

> How security deepens with the waves — always additively, never weakening an invariant (SEC-1…SEC-10). Wave tags: **W2 / W3 / W4+**.

## 14.1 Roadmap

| Capability | Stage | What it adds |
|---|---|---|
| **AI governance** | W2 → W4+ | fine-tuned injection/integrity classifiers; richer red-teaming + eval gates; model-risk management; audit of AI decisions; bounded→supervised agency as safety matures (AI §3.6) |
| **Enterprise security features** | W3 | SSO/SCIM, org isolation tiers, DPA, SOC 2/ISO, admin audit export, data residency, sub-processor transparency |
| **Zero-knowledge / client-side encryption** | W3+ | client-side-encrypted confidential artifacts (we hold ciphertext only) for the most sensitive work — the ultimate confidential-mode |
| **Confidential computing** | W4+ | process the most sensitive data (scoring, confidential artifacts) in TEEs/enclaves — in-use encryption, provable isolation |
| **Hardware security** | W3+ | hardware-backed keys (HSM/BYOK/CMK), hardware attestation, hardware MFA for Zone F |
| **Advanced privacy** | W3+ | differential privacy on Graph aggregates; formal anonymization guarantees; privacy-preserving analytics |

## 14.2 Roadmap guards

```
Before adopting any of the above:
  • Does it strengthen (never weaken) an invariant? (SEC-1…SEC-10)
  • Is it driven by a real threat/requirement, not novelty? (SP-pragmatism)
  • Is it reversible / behind an abstraction? (vendor/tech portability)
  • Does it come with detection, a runbook, and an incident plan?
```

## 14.3 What never changes (across every future stage)

```
Zero trust · score-write isolation · append-only + tamper-evident audit · consent fail-closed ·
one owner per store · untrusted-input-as-data · Zone F isolation · least privilege · encryption everywhere ·
humans decide about humans. These are correctness, not features — they hold at 100 users and 10M (SEC-10).
```

## 14.4 Roadmap laws

1. Every future control strengthens an invariant; none weakens one.
2. Adopt on real threat/requirement, behind abstractions, with detection + runbooks.
3. Confidential computing + ZK encryption deepen (never replace) confidential mode.
4. AI governance grows with capability; agency expands only as safety/eval/trust mature.
5. The ten security non-negotiables are permanent across every wave.

---

## Appendix A — Security quick reference

```
Model:      ZERO TRUST — verify every request; no trusted network; assume breach; defense in depth.
Identity:   passkeys/MFA · JWT+rotating refresh (reuse=revoke) · RBAC+ABAC via PEP→PDP · device trust · SSO[W3]
Data:       classify → encrypt (TLS/mTLS + KMS AES-256 + field-level) · private-by-default · signed-URL · scan+scrub
Privacy:    consent versioned/append-only/revocable/FAIL-CLOSED · export+delete(≤30d) · minimize · dashboard · residency[W3]
AppSec:     untrusted-input-as-DATA · OWASP · CSP/escaping · egress-allowlist(SSRF) · parameterized(SQLi) · no-exec(cmd)
AI:         governed Gateway · non-bypassable safety(pre+post) · prompt-injection hard law · grounded · bounded/sandboxed agents
Payments:   Stripe (no card data) · webhook verify+reconcile · entitlement server-enforced · abuse detection
Enterprise: org isolation(PDP,tested) · admin≠ZoneF · impersonation time-boxed/no-score-billing · SOC2[W3]
Isolation:  Readiness Engine (score-write, isolated) · Graph (consented,fail-closed) · Zone F (separate IdP+MFA+net)
Audit:      immutable hash-chained WORM · 100% privileged actions · provable consent trail · forensic-ready
Respond:    SEV-1/2/3 · playbooks · contain→eradicate→recover(PITR/replay)→verify · blameless postmortems
Comply:     GDPR+DPDP now · SOC2→ISO before scaled enterprise · architecture IS the posture
Invariants: score-write isolation · append-only+audit · consent fail-closed · one-owner · untrusted-as-data ·
            Zone F isolation · least privilege · encryption everywhere · humans decide about humans (hold 100→10M)
```

## Appendix B — Traceability to the knowledge base

| Security decision | Source |
|---|---|
| Zero trust; PEP→PDP; object-scoped authz | Arch §7; API §13; BE §6 |
| Score-write isolation (network + identity) | AP-1; BE-1; API AC-1; IO-2 |
| Append-only evidence/snapshots; replay; audit | AP-2; DA-2; NFR-AU |
| Consent-gated, fail-closed Graph; anonymization | AP-3; DA; NFR-PR-01 |
| One owner per store; no cross-tenant reads | AP-7; BE-4 |
| Untrusted-input-as-data; prompt-injection defense | AI AX-5/§8.3; API AC-7; FE-7 |
| Zone F separate deploy + IdP + MFA + split roles | BE §3.20; IO-2 |
| Auth: JWT+rotating refresh, MFA, passkeys, device trust | BE §6; API §4 |
| RBAC + ABAC; actor taxonomy | PRD-1 §0; BE §6.4 |
| Encryption (TLS/mTLS, KMS AES-256, field-level, envelope) | BE §11.2; IO §12.4 |
| PII minimization + scrub at AI/log boundaries | BE §11.3; NFR-PR-03 |
| Secure uploads (scan/type/size/EXIF/sandbox) | BE §9; API §13.4 |
| Consent model; export; delete (≤30d); dashboard | PRD-1 §11; NFR-PR; DA |
| GDPR / DPDP posture | NFR-C-01; PRD-1 §11 |
| AI safety pipeline; jailbreak; human override | AI §8 |
| Governed AI Gateway; model isolation; keys | AI AX-7; BE §11.2 |
| Bounded/permissioned agents; sandboxing | AI §3.5/§3.6 |
| Stripe; card data never stored; webhook reconcile | BE §3.19; §14.4; API §10 |
| Egress allowlist (SSRF); WAF; SG default-deny | IO §7; API §13 |
| Immutable audit; impersonation rules | BE §3.20; NFR-AU-02 |
| SOC 2 posture; residency; vendor mgmt | NFR-C-05; IO §12.7 |
| Incident response; DR (RPO≤24h/RTO≤4h) | IO §9/§15; NFR-R-04 |
| Least-privilege IAM; secret rotation | BE §11.2; IO §12.2/§12.3 |

---

### End of Security & Compliance Bible v1.0

**What this document established:** the permanent security architecture, privacy design, and governance for AI Foundry — a zero-trust, defense-in-depth, assume-breach philosophy anchored to ten security non-negotiables and mapped to the crown jewels (the score, confidential work, consent/Graph, identity, the AI surface, payments, Zone F); a complete IAM design (passkeys/MFA, JWT + rotating refresh with reuse-detection, RBAC + ABAC via PEP→PDP, split Zone F roles, org permissions, SSO, device trust); data security by classification (encryption everywhere, private-by-default artifacts, secure uploads, scoped secrets, tenant isolation); a structural privacy architecture (versioned fail-closed consent, GDPR + DPDP, export/delete, residency, AI-data-usage contract, privacy dashboard); application security across the OWASP set plus the AI-era classes (prompt injection as a hard law, RAG and agent security, non-bypassable LLM safety); infrastructure security (zero-trust network, least-privilege IAM, KMS, WAF, egress allowlist); AI security (governed Gateway, model/context isolation, tool-calling and sandboxing, output validation, safety governance); payment security (Stripe, minimal PCI scope, webhook reconciliation, abuse prevention); enterprise security (org isolation tested at the PDP, admin-vs-Zone-F separation, impersonation rules, SOC 2 readiness, vendor security); a ten-adversary threat-model catalog with a threat matrix; security monitoring (detection, SIEM, immutable audit pipeline, forensics); incident response (severities, playbooks, recovery, blameless postmortems); a compliance roadmap (GDPR/DPDP now → SOC 2/ISO before scaled enterprise); and a future roadmap (AI governance, ZK/client-side encryption, confidential computing, hardware security, advanced privacy).

**No implementation code and no copied standard/boilerplate text — this is the security architecture and governance those downstream controls must implement.**

**Invariants that never change, from 100 users to 10 million:** zero trust with no trusted network · the Readiness Engine is the only score writer and is network-isolated · evidence and audit are append-only and tamper-evident · consent gates the Graph fail-closed · one owner per store, no cross-tenant reads · untrusted input is always data, never instructions · Zone F is hard-isolated · least privilege and encryption everywhere · humans always decide about humans.

*This is the Security & Compliance Bible for AI Foundry v1.0. Extend it; do not dilute it.*
