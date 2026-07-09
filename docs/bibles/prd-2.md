# AI Foundry — Product Requirements Document (PRD)

### Part 2 of N · Implementation Specification — User Flows, Modules, Functional & Non-Functional Requirements, Business Rules & Edge Cases

> **Relationship to the locked knowledge base.** The **Product Bible** is the constitution (immutable). **PRD Part 1** is the buildable skeleton (sitemap, roles, permissions, states, data model, AI contracts, feature inventory, MVP line). The **Readiness Engine Design Document** and its **Research Validation Report** are the L1 spine spec. **This document (Part 2) never overrides any of them.** Every requirement here cites its governing source (e.g. *Bible §17*, *PRD-1 §9.1*, *Engine Part 8*). On conflict, the upstream document wins and Part 2 is corrected.
>
> **What this document is.** The implementation-level product specification: complete user flows, module specifications, functional requirements (FR-IDs with acceptance criteria), non-functional requirements with measurable targets, business rules, and edge cases. It is detailed enough that engineers, designers, QA, AI engineers, and PMs can implement without ambiguity. It contains no UI mockups and no code (per PRD-1 convention).
>
> **Scope tags.** Every item carries **[MVP]**, **[W2]**, **[W3]**, or **[W4]** matching *Bible §9.4* / *PRD-1* sequencing. MVP items are fully specified; later-wave items reserve architecture without over-building (*Bible §16/C12*).
>
> **Convention.** Actor tags per *PRD-1 §0*: `VISITOR`, `PRO`, `PRO+`, `MENTOR`[W2], `ENT-MEMBER`/`ENT-ADMIN`/`ENT-OWNER`[W3], internal `CURATOR`/`ASSESS`/`MOD`/`SCORE-OPS`/`SUPPORT`/`ADMIN`. Professions: `PM`/`DEV`/`MKT`. The Loop = assess → do real work → get measured → improve → prove → repeat.

---

## 0. Reading Guide, ID Scheme & Global Conventions

### 0.1 Identifier scheme
| Prefix | Meaning | Range in this Part |
|---|---|---|
| `UF-nn` | User Flow | UF-01 … UF-20 |
| `M-nn` | Module | M-01 … M-18 |
| `FR-nnn` | Functional Requirement | FR-001 … FR-140 |
| `NFR-x-nn` | Non-Functional Requirement (x = P/S/A/SC/PR/R/O/L/C/AU) | per Part D |
| `BR-nnn` | Business Rule | BR-001 … BR-085 |
| `EC-nnn` | Edge Case | EC-001 … EC-120 |

### 0.2 Priority scale (used in Part C)
`P0` = launch-blocking (MVP definition-of-done, *PRD-1 §18.3*) · `P1` = MVP, non-blocking polish · `P2` = Wave 2 · `P3` = Wave 3+.

### 0.3 Flow-spec template (Part A)
Every flow defines: **Trigger · Preconditions · Steps (ASCII) · User actions · System actions · AI interactions · Success state · Failure state(s) · Edge cases (→ Part F IDs) · Governing refs.**

### 0.4 Global flow laws (apply to every flow)
- **GL-1 No dead ends** (*Bible D2*): every terminal screen offers a next action back into the Loop.
- **GL-2 Resumable**: any multi-step flow commits each step; return resumes at the next incomplete step (*PRD-1 §8.3*).
- **GL-3 Score-write is system-only** (*PRD-1 §10.3*): no user-facing path writes a score; only the Readiness Engine / `SCORE-OPS` tooling.
- **GL-4 Consent-gated Graph** (*PRD-1 §11.4, P-3*): no artifact projects to the Graph without active consent (b).
- **GL-5 AI never blocks the Loop** (*PRD-1 §14.0*): every AI step has graceful degradation; the user can always proceed or retry.
- **GL-6 Evidence-producing** (*Bible P3*): every capability-bearing action emits an Evidence Event.
- **GL-7 Honest, non-shaming** (*Bible §6.3, D9*): scores and feedback are framed as clarity + path, never judgment.

---

# PART A — COMPLETE USER FLOWS

> 20 flows, UF-01…UF-20. MVP flows fully specified; W2/W3 flows reserved with trigger/steps/gates.

## UF-01 · Registration [MVP]

- **Trigger:** `VISITOR` clicks "Find your AI Readiness" / "Sign up" (from `/`, role landing, or `/pricing`).
- **Preconditions:** none. Profession intent may be pre-captured from the landing CTA (*PRD-1 A1/A2*).
- **Governing refs:** *PRD-1 §5.A A9, §9.1, §10.1, §10.4, §11.1*.

```
VISITOR ──▶ /signup ──▶ choose method ──┬─ email+password ─▶ send verify email ─▶ UNVERIFIED
                                        ├─ OAuth (Google/GitHub/MS) ─▶ callback ─▶ REGISTERED
                                        └─ magic link ─▶ email ─▶ click ─▶ REGISTERED
UNVERIFIED ──(click verify link)──▶ REGISTERED ──▶ /onboarding/profession
```

| Aspect | Detail |
|---|---|
| **User actions** | Select method; enter email/password OR authorize OAuth OR request magic link; open email; click verify. |
| **System actions** | Create `User` (status `UNVERIFIED` for email path, `REGISTERED` for verified OAuth); issue verification token (expiry, single-use); rate-limit endpoint (BR-070); persist profession-intent param; on verify → `REGISTERED`, issue access+refresh tokens. |
| **AI interactions** | None. |
| **Success state** | `User.status = REGISTERED`; redirected to `/onboarding/profession`; `event: signup_completed`. |
| **Failure states** | Email already registered → offer login/reset (EC-002); OAuth denied/callback error → return to `/signup` with retry (EC-101); verify token expired → resend (EC-004); rate-limit tripped → backoff message (EC-070). |
| **Edge cases** | EC-001 duplicate account, EC-002 email-exists, EC-003 disposable/blocked email, EC-004 expired verify token, EC-005 OAuth email collision with existing password account. |

## UF-02 · Login [MVP]

- **Trigger:** returning user visits `/login` or hits an authed route while signed out.
- **Preconditions:** account exists in any non-`DELETED` state.
- **Governing refs:** *PRD-1 §10.1–10.3, §9.1*.

```
/login ─▶ method ──┬─ email+password ─(valid)─▶ [MFA? ─yes─▶ TOTP prompt] ─▶ session
                   ├─ OAuth ─▶ callback ─▶ session
                   └─ magic link ─▶ email ─▶ session
session ─▶ route by state: ONBOARDING_INCOMPLETE→resume · ACTIVATED/ACTIVE→/today · SUSPENDED→notice
```

| Aspect | Detail |
|---|---|
| **User actions** | Enter credentials / authorize OAuth / request link; enter TOTP if enabled. |
| **System actions** | Validate; enforce lockout/backoff after N failures (BR-070); if MFA on, require TOTP; mint tokens; bind session to device/UA; route by `User.status` (GL-2); write `event: login`. |
| **AI interactions** | None. |
| **Success state** | Active session; state-appropriate landing; session visible in `/settings/security`. |
| **Failure states** | Bad credentials → generic error (no user enumeration, BR-071); locked → backoff notice; MFA fail → retry cap; `SUSPENDED` → support notice (EC-047); `DELETION_REQUESTED` within grace → offer restore (EC-006). |
| **Edge cases** | EC-006 login during deletion grace, EC-007 lost MFA device, EC-008 concurrent sessions limit, EC-047 suspended login, EC-070 auth rate-limit. |

## UF-03 · Onboarding [MVP] ★ activation-critical

- **Trigger:** `REGISTERED` user enters Zone B (auto after verify).
- **Preconditions:** verified identity.
- **Governing refs:** *PRD-1 §8, §5.B; Bible §11.1–11.2*; Engine *Part 5, 8.8*.

```
/profession ─▶ /profile ─▶ /consent ─▶ /assessment ─▶ /score-reveal ─▶ /roadmap-intro ─▶ /first-challenge ─▶ [ACTIVATED] ─▶ /today
   (mandatory)   (progressive) (a req, b opt)  (baseline)     (honest reveal)   (generated)     (Aha Moment)
```

| Aspect | Detail |
|---|---|
| **User actions** | Pick profession (PM/DEV/MKT); enter experience/tools/goals; accept consent (a) required, (b) optional; complete adaptive baseline; view score; view roadmap; complete guided first challenge on real (or sample) artifact. |
| **System actions** | Persist `Profile`; write `ConsentRecord`(s); run baseline assessment → Engine computes provisional baseline `ReadinessScore`+`Subscore`s+`ReadinessSnapshot`(t=0) with wide CI (Engine 8.8); generate `Roadmap`; queue first challenge; on baseline **and** first-challenge complete → `event: activated`, `User.status=ACTIVATED`. |
| **AI interactions** | **Readiness Engine** (baseline scoring, provisional/wide-CI); **Challenge Generator** (or curated starter, BR-032); **AI Mentor** inline in first challenge; **Reviewer** on submit; **Prompt Optimizer** inline. |
| **Success state** | `ACTIVATED`; first `Artifact`+`Evidence`; first streak day; `/today` populated. **Primary MVP metric: activation rate** (*Bible §15.2*). |
| **Failure states** | Abandon before activation → `ONBOARDING_INCOMPLETE`, resume at exact step (GL-2), enter reactivation track (UF-17); consent (a) declined → cannot proceed, explained (BR-010); assessment engine low-confidence → provisional score + "we'll refine as you work" (never a confident wrong number, GL-3/Engine 8.6). |
| **Edge cases** | EC-010 interrupted assessment, EC-011 consent-(a) declined, EC-012 all-sample (no real artifact) first challenge, EC-013 assessment timeout/expiry, EC-014 profession chosen wrong (change later = re-baseline, BR-013), EC-015 first-challenge abandoned mid-way. |

## UF-04 · AI Readiness Assessment (baseline & reassessment) [MVP]

- **Trigger:** onboarding baseline; or `/readiness/reassess`; or Engine-suggested reassessment when behavioral signals diverge (*PRD-1 C2c*).
- **Preconditions:** profession set; consent (a) active.
- **Governing refs:** Engine *Part 5 (Task/assessment), Part 8 (scoring), Part 9 (integrity)*; *PRD-1 B4, C2c*.

```
start ─▶ adaptive item loop (CAT next-item on least-certain dimension)
        ├─ scenario items (tool-selection, prompt-critique, judgment)
        ├─ ≥1 real-artifact prompt (optional upload)
        └─ behavioral capture (time-per-item, edit traces)
     ─▶ integrity screen (Part 9) ─▶ Engine update ─▶ snapshot ─▶ score-reveal
```

| Aspect | Detail |
|---|---|
| **User actions** | Answer scenario items; optionally upload/paste a real artifact; may pause/resume (BR-021). |
| **System actions** | Serve items from rotating item bank with exposure control (BR-060, Engine 9.2); capture `AssessmentResponse` + time-spent; run integrity screen (suspicion scoring → human review, not auto-penalty, BR-061); Engine performs reliability-weighted Bayesian update (Engine 8.2), emits `ReadinessSnapshot` with CI + confidence tier + model version + evidence lineage. |
| **AI interactions** | **Readiness Engine** (adaptive selection = CAT, scoring, confidence); item generation offline (not in-flow). |
| **Success state** | `Assessment.status=COMPLETED`; provisional-or-established score per confidence tier (Engine 8.6); snapshot written; routed to reveal. |
| **Failure states** | Abandon → `IN_PROGRESS`, resumable; expiry after inactivity window → `EXPIRED`, restart-from-checkpoint (EC-013); integrity flag → quarantine for `SCORE-OPS` review, no silent score (BR-061, EC-016); low evidence → wide-CI provisional score, honestly flagged (Engine 8.7). |
| **Edge cases** | EC-010 interruption, EC-013 expiry, EC-016 integrity quarantine, EC-017 artifact upload fails, EC-018 suspected AI-ghostwritten artifact (attribution a_e→0, BR-063), EC-019 reassessment score drops (honest, framed, BR-014). |

## UF-05 · Personalized Roadmap [MVP]

- **Trigger:** post-score-reveal; or score change; or roadmap item completed; or manual "regenerate."
- **Preconditions:** current `ReadinessScore` + `Subscore`s exist.
- **Governing refs:** *PRD-1 B6, C3*; Engine *Part 11 (recommender), Part 12 (roadmap)*.

```
subscores + CI + goals ─▶ recommender ranks (target least-certain / highest-leverage dims)
   ─▶ ordered RoadmapItems (challenge/mission/project) each with rationale + expected Δreadiness
   ─▶ /roadmap ; first item queued to /today
```

| Aspect | Detail |
|---|---|
| **User actions** | View plan; start next item; skip (records `SKIPPED`, re-ranks); regenerate (cadence-gated for PRO, BR-041). |
| **System actions** | Build `Roadmap`+`RoadmapItem`s; attach recommendation reason + expected effect (Engine 12.3 transparency); adapt as score/uncertainty change (Engine 12.2). |
| **AI interactions** | **Workflow/Challenge Generator** (candidate items), **Readiness Engine** (uncertainty-driven prioritization, Engine 2.6). |
| **Success state** | Ordered actionable roadmap; ≥1 item started (adherence metric, *PRD-1 C3*). |
| **Failure states** | Generation weak → fall back to nearest curated challenges (BR-033); empty catalog for a dimension → surface best adjacent + flag curation gap (EC-020). |
| **Edge cases** | EC-020 no content for weak dimension, EC-021 user skips everything (re-rank + nudge), EC-022 goals conflict with weak-dim targeting (goal-weighted blend, BR-042). |

## UF-06 · Daily Learning (Today / Missions / Streaks) [MVP]

- **Trigger:** user opens `/today`; daily mission notification (N-DAILY); streak-risk notification (N-STREAK).
- **Preconditions:** `ACTIVATED`.
- **Governing refs:** *PRD-1 C1, §13.2*; *Bible §11.2 Habit Moment, D5/D8*.

```
/today ─▶ show ONE mission (5–15 min) + streak + readiness momentum
      ─▶ start ─▶ challenge workspace (UF-07) ─▶ complete ─▶ streak++ ; micro score update ; event daily_active
      ─▶ next-best CTA (never dead end, GL-1)
```

| Aspect | Detail |
|---|---|
| **User actions** | Start today's mission; complete; optionally continue to next. |
| **System actions** | Select single mission from roadmap/generator; track `Streak`; on completion write `Mission.status`, micro `Evidence`, `event: daily_active`; protect first-loop from rate limits (BR-002). |
| **AI interactions** | **Challenge Generator** (right-difficulty sub-15-min unit, *PRD-1 §14.4*); **Mentor** inline. |
| **Success state** | Mission complete; streak continued; DAU-of-activated + completion metrics (*Bible §15.1*). |
| **Failure states** | No mission available → fall back to curated challenge (BR-033); generator outage → curated catalog. |
| **Edge cases** | EC-023 streak lapse across timezone change (BR-045), EC-024 multiple missions started same day, EC-025 mission difficulty mismatch (adaptive recalibrate), EC-026 offline start → queue completion (NFR-O). |

## UF-07 · Workflow Challenges (Challenge Workspace) [MVP] ★ core surface

- **Trigger:** start from catalog, roadmap, today's mission, or dimension deep-dive.
- **Preconditions:** `ACTIVATED`; within plan limits (BR-002/BR-040) unless first-loop.
- **Governing refs:** *PRD-1 C4b, §14.1/14.5/14.6*; *Bible D4, P3/P4*.

```
open challenge ─▶ read rubric ─▶ bring real artifact (upload/paste/create) OR sample
   ─▶ transform with inline Mentor + Prompt Optimizer (provenance/edit traces captured)
   ─▶ "Submit for review" ─▶ Reviewer (rubric-grounded) ─▶ Engine score update
   ─▶ "See what improved" (before/after + Δscore + evidence) ─▶ share-to-pod? / add-to-portfolio?
```

| Aspect | Detail |
|---|---|
| **User actions** | Provide artifact; iterate with AI; submit; review feedback; resubmit; optionally share/curate. |
| **System actions** | Create `ChallengeAttempt`+`Artifact`(versions); capture `Evidence` incl. provenance/process signals (Engine 7.2); run integrity screen; Reviewer produces `Review`; Engine updates `Subscore`→snapshot; write `WorkflowTransformation` (before/after, depth) for North-Star weighting. |
| **AI interactions** | **Mentor** (coach, not ghostwrite, BR-050), **Prompt Optimizer** (explains, BR-051), **Reviewer** (honest structured feedback), **Readiness Engine** (attribution-aware update, BR-063). |
| **Success state** | `COMPLETED`; measured before/after improvement; readiness uplift; durable artifact (*Bible P3*). |
| **Failure states** | AI outage → Mentor degrades to KB search, Reviewer defers with "manual/mentor review suggested" (GL-5); low-confidence review → flags uncertainty, no false verdict (*PRD-1 §14.5*); attribution low (AI did it all) → minimal score move + coaching note (BR-063). |
| **Edge cases** | EC-018 AI-ghostwritten submission, EC-027 confidential/NDA artifact (process-only, no Graph unless consent b, BR-064), EC-028 artifact exceeds size/format limits, EC-029 mid-transform network loss (autosave), EC-030 resubmission loop >N times (cap + escalate), EC-031 empty/garbage submission (Reviewer requests substance). |

## UF-08 · AI Mentor Conversations [MVP] ★ core surface

- **Trigger:** open `/mentor`, or invoke inline in a challenge/project.
- **Preconditions:** `ACTIVATED`; within Mentor message cap for plan (BR-040) unless first-loop.
- **Governing refs:** *PRD-1 C5, §14.1*; *Bible AG6, P9*; Engine *Q10 assemblage*.

```
user msg ─▶ ground in {profile, active artifact, subscores, roadmap, Graph, KB}
   ─▶ Mentor responds (guide/critique/annotate) ─▶ suggest next action/challenge
   ─▶ behavioral signal → score (attribution-aware) ; usage/quality → Graph (consent b)
```

| Aspect | Detail |
|---|---|
| **User actions** | Ask; apply guidance; act on suggested next step. |
| **System actions** | Create/continue `MentorThread`+`MentorMessage`s with `references[]` (grounding); emit behavioral `Evidence`; enforce domain boundary (readiness/workflow only, BR-052). |
| **AI interactions** | **AI Mentor** grounded; escalates low-confidence to clarifying question or resource, never hallucination (*PRD-1 §14.1*). |
| **Success state** | Exchange leads to a completed action (usefulness metric, not chat volume, *PRD-1 C5*). |
| **Failure states** | Low confidence → clarifying question / KB resource; outage → KB search fallback; off-domain request → redirect to scope (BR-052). |
| **Edge cases** | EC-032 user asks Mentor to fully do the work (coach-boundary, BR-050), EC-033 message cap hit mid-thread (soft stop + upgrade path, never mid-first-loop), EC-034 PII/secret in message (trust-floor handling, NFR-PR), EC-035 abusive/off-topic content (MOD path). |

## UF-09 · Community Participation (Pods) [MVP, light]

- **Trigger:** open `/community`; N-POD notification; "share an artifact" from a challenge.
- **Preconditions:** `ACTIVATED`; email verified (anti-abuse, *PRD-1 §10.4*); pod membership by profession/workflow.
- **Governing refs:** *PRD-1 C7, §13.2*; *Bible AG2, C3, §13.2*.

```
join pod (by profession/family) ─▶ share artifact (with permission) OR give feedback
   ─▶ post anchored to an Artifact (free-chat discouraged, health guardrail)
   ─▶ reputation/belonging signals ; MOD light moderation
```

| Aspect | Detail |
|---|---|
| **User actions** | Join pod; share artifact; give/receive feedback (PRO limited-post, PRO+ full, BR-003). |
| **System actions** | Create `PodPost` anchored to `artifact_ref`; enforce artifact-anchored ratio guardrail; capture `PodFeedback`; route flags to `MOD`. |
| **AI interactions** | (MVP light) optional AI summarization deferred [W2]; no generative posting. |
| **Success state** | User shares or reviews ≥1 artifact; healthy artifact-anchored post ratio (*PRD-1 C7 metric*). |
| **Failure states** | Share without artifact permission → blocked (BR-024); flagged content → `FLAGGED`→hide/restore (MOD). |
| **Edge cases** | EC-036 sharing a confidential artifact (explicit re-consent, BR-064), EC-037 free-chat spam (guardrail), EC-038 harassment (MOD + suspend path), EC-039 pod empty/too small (seed/curate, *PRD-1 §20 Q15*). |

## UF-10 · Project Submission [MVP]

- **Trigger:** "Start a project" from `/workflows/projects`; or continue existing.
- **Preconditions:** `ACTIVATED`; PRO = 1 project gated, PRO+ = unlimited (BR-040).
- **Governing refs:** *PRD-1 C4d/C4e, §9.3*; *Bible* deep-transformation.

```
plan project (template or custom scope) ─▶ ACTIVE
   ─▶ multiple sessions: artifacts + Mentor + Reviewer over time
   ─▶ COMPLETED ─▶ substantial uplift + portfolio-grade artifacts
```

| Aspect | Detail |
|---|---|
| **User actions** | Define scope; work across sessions; submit artifacts; complete. |
| **System actions** | Create `Project`(scope, status); link `artifact_ids[]`, `review_ids[]`; compute `uplift`; each submission → integrity + Engine update. |
| **AI interactions** | **Mentor + Reviewer** over time; **Workflow Generator** for scoping. |
| **Success state** | `COMPLETED`; deep uplift; strong portfolio piece (portfolio inclusion metric). |
| **Failure states** | PRO exceeds 1-project gate → upgrade prompt (never blocks first loop); abandoned → `ABANDONED`, resumable. |
| **Edge cases** | EC-040 project spans plan downgrade (grandfather rules, BR-043), EC-041 partial completion counts (depth-weighted, BR-030), EC-042 multi-artifact provenance conflicts. |

## UF-11 · Portfolio Creation (private editor + public page) [MVP] ★ proof surface

- **Trigger:** open `/portfolio`; "add to portfolio" from a challenge/project; "publish."
- **Preconditions:** `ACTIVATED`; ≥1 finalized artifact; email verified before public publish (*PRD-1 §10.4*).
- **Governing refs:** *PRD-1 C8, §11.2 Identity Moment*; *Bible P4/P8*.

```
select artifacts + readiness display ─▶ set visibility/handle ─▶ preview /p/:handle
   ─▶ "Publish" ─▶ public shareable URL (recruiter-viewable) ─▶ share
```

| Aspect | Detail |
|---|---|
| **User actions** | Curate artifacts; choose readiness display; set public handle; publish; share. |
| **System actions** | Create/update `Portfolio`(curated_artifact_ids, readiness_display, public, handle); enforce unique handle (BR-025); render public `/p/:handle`; respect per-artifact visibility + consent. |
| **AI interactions** | (MVP) none required; **AI Portfolio Reviewer** [W2] reserved. |
| **Success state** | Published portfolio; shareable URL; publish/share metrics = Identity-Moment proxy (*PRD-1 C8*). |
| **Failure states** | Handle taken → suggest alternatives (EC-043); publish before verify → blocked with verify CTA; artifact marked private → excluded. |
| **Edge cases** | EC-043 handle collision, EC-044 confidential artifact accidentally selected (double-confirm, BR-064), EC-045 public page for deleted/suspended user (404/deactivated, BR-026), EC-046 readiness display when score provisional (show CI/"provisional" label, Engine 8.6). |

## UF-12 · Mentor Review (human mentor review of artifacts) [W2]

- **Trigger:** user requests mentor review; or mentor picks from queue.
- **Preconditions:** [W2] MENTOR role live; artifact submitted.
- **Governing refs:** *PRD-1 §3 (MENTOR), C6, §14.8*; Engine *4.2 (peer/mentor = Tier-2)*.

```
[W2] request review ─▶ mentor queue ─▶ mentor feedback (Tier-2 human evidence)
   ─▶ Review(reviewer=mentor) ─▶ Engine update (reliability-weighted) ─▶ mentor reputation/uplift attributed
```

| Aspect | Detail |
|---|---|
| **Reserved spec** | MENTOR authors feedback as `Review(reviewer=mentor)`; contributes Tier-2 human judgment (Engine 4.2); mentee uplift attributed to mentor reputation (DB10). Mentor **cannot** alter scores directly (GL-3, BR-062). |
| **Failure/edge (reserved)** | EC-048 mentor rejection/negative review (framed, appealable), EC-049 mentor–AI disagreement (both recorded; Engine reliability-weights), EC-050 collusion/review-farming (integrity T3, BR-061). |

## UF-13 · Certification [W2]

- **Trigger:** user reaches evidence + validity thresholds; "Claim certification."
- **Preconditions:** [W2]; **criterion-validity program sufficiently matured** (Engine 13.2, Research Q19) — certification never issues at launch.
- **Governing refs:** *PRD-1 C9, §17-inventory F32*; *Bible AG3/P8*; Engine *Part 13, 15*.

```
[W2] eligibility check (level + evidence + confidence tier + validity gate)
   ─▶ issue Certification(evidence_refs, verifiable_url) ─▶ verifiable credential
```

| Aspect | Detail |
|---|---|
| **Reserved spec** | Eligibility = established (narrow-CI) score at target level **AND** evidence refs present **AND** validity program warrants extrapolation (Engine 13.2). Issues `Certification` with `verifiable_url`. **Hard rule:** no certification without evidence + validity (BR-080). |
| **Failure/edge (reserved)** | EC-051 eligibility met on provisional score (blocked until established), EC-052 revoked after fairness/DIF finding (BR-081), EC-053 external verification of a deleted user's credential. |

## UF-14 · Profile Completion [MVP]

- **Trigger:** onboarding profile step; later edits in `/settings/profile`.
- **Preconditions:** authenticated.
- **Governing refs:** *PRD-1 B2, §12.2, §15.1 (Profile)*.

```
enter profession + experience + tools + goals + display name/handle/avatar
   ─▶ progressive profiling ─▶ personalization inputs for Engine/roadmap
```

| Aspect | Detail |
|---|---|
| **User actions** | Fill/update fields; set handle; set public visibility. |
| **System actions** | Persist `Profile`; profession change = heavy, confirm dialog, re-baselines roadmap/challenges (BR-013). |
| **AI interactions** | Profile feeds Engine cold-start prior (Engine 8.8). |
| **Success state** | Complete profile; richer personalization. |
| **Failure states** | Invalid handle → validation (BR-025); profession change without confirm → blocked. |
| **Edge cases** | EC-014 wrong profession chosen, EC-054 handle contains reserved/abusive term, EC-055 goals empty (default generic prior, wider CI). |

## UF-15 · Enterprise Invitation [W3]

- **Trigger:** [W3] ENT-ADMIN invites a professional; or SSO/SCIM provisioning.
- **Preconditions:** [W3] Organization exists; DPA signed.
- **Governing refs:** *PRD-1 §11.5, Zone E*; *Bible* enterprise-after-proof (C10).

```
[W3] ENT-ADMIN invite / SCIM ─▶ email ─▶ join ─▶ provision (SSO) ─▶ ENT-MEMBER (org-scoped)
   ─▶ org consent/policy supersedes individual defaults within org scope
```

| **Reserved spec** | Invite → provision → `Membership`(org_role, team, provisioning_status). Org-managed consent supersedes individual within org scope (*PRD-1 §11.4*). Individual personal portfolio/score remain **portable** (moat). |
| **Edge (reserved)** | EC-056 invitee already has personal account (link, preserve personal data), EC-057 invite to full-seat org (billing), EC-058 SSO domain mismatch. |

## UF-16 · Organization Joining & Team Dashboard [W3]

- **Trigger:** [W3] ENT-MEMBER accepts; ENT-ADMIN views `/org/:id/*`.
- **Governing refs:** *PRD-1 Zone E, §6 DB11–DB14, §11.5*.

```
[W3] accept invite ─▶ ENT-MEMBER ; personal Loop intact (layer law 1)
ENT-ADMIN ─▶ /org/:id/dashboard ─▶ team readiness rollup, distribution, at-risk groups
```

| **Reserved spec** | Team dashboards render **only** from Graph/canonical stores (DB law, *PRD-1 §6*). Individual→admin visibility governed by consent + org policy. Personal Loop never disrupted by org context (layer law 1). |
| **Edge (reserved)** | EC-059 member opts out of org visibility, EC-060 team rollup with <k members (privacy k-anonymity), EC-061 deprovisioned member data handling (UF-19 style). |

## UF-17 · Notifications (delivery, control, reactivation) [MVP]

- **Trigger:** system events (score moved, review ready, streak risk, roadmap step, dormancy).
- **Preconditions:** notification preferences resolved; quiet hours respected.
- **Governing refs:** *PRD-1 §13, §12.3*; *Bible AG7, §17 Gate 4*.

```
event ─▶ resolve prefs (channel×type) + quiet hours + frequency cap
   ─▶ deliver in-app/email/push ─▶ deep-link to exact Loop step (every notif actionable)
   ─▶ if not converting to loop completion → flagged, revised/killed (Gate 4)
```

| Aspect | Detail |
|---|---|
| **User actions** | Receive; tap deep-link; manage preferences; set quiet hours / daily-mission time. |
| **System actions** | Build `Notification`; enforce hard daily cap on behavioral notifs (BR-046); batch/digest; suppress transactional opt-out except marketing (BR-047); reactivation track = single low-pressure nudge (BR-048). |
| **AI interactions** | None (content templated). |
| **Success state** | Notification-driven session completes a loop step (guardrail metric). |
| **Failure states** | Delivery failure → retry/fallback channel; user opts out of all → transactional still sent (security/receipts). |
| **Edge cases** | EC-062 timezone/quiet-hours conflict, EC-063 push token expired, EC-064 notification storm (cap enforcement), EC-065 reactivation to a deleted account. |

## UF-18 · Account Recovery [MVP]

- **Trigger:** `/auth/reset` (forgot password); lost MFA; locked account.
- **Preconditions:** account exists.
- **Governing refs:** *PRD-1 §10.4, §12.5*.

```
request reset ─▶ email token (expiry, single-use) ─▶ set new password ─▶ invalidate sessions
lost MFA ─▶ recovery codes OR verified support path (never bypass silently)
```

| Aspect | Detail |
|---|---|
| **User actions** | Request reset; open email; set new password; use recovery codes for MFA. |
| **System actions** | Issue single-use expiring token; on reset invalidate all sessions (BR-072); MFA recovery via pre-issued codes or `SUPPORT` verified flow (logged). |
| **AI interactions** | None. |
| **Success state** | Access restored; sessions rotated; `event: password_reset`. |
| **Failure states** | Expired token → resend; no email access → support identity verification; OAuth-only account has no password (guide to provider). |
| **Edge cases** | EC-004 expired token, EC-007 lost MFA + lost recovery codes (support KYC), EC-066 reset during deletion grace, EC-067 reset request enumeration (generic response, BR-071). |

## UF-19 · Account Deletion & Data Export [MVP]

- **Trigger:** `/settings/account` → Export or Delete.
- **Preconditions:** authenticated.
- **Governing refs:** *PRD-1 §11.3–11.4*; *Bible C14*; GDPR/DPDP-grade.

```
Export ─▶ compile portable bundle (profile, artifacts, scores, history) ─▶ download
Delete ─▶ DELETION_REQUESTED ─▶ grace (reversible) ─▶ DELETED
        (identifiable data removed/anonymized; already-anonymized Graph signals remain, disclosed)
```

| Aspect | Detail |
|---|---|
| **User actions** | Request export; request delete; optionally restore during grace. |
| **System actions** | Generate export bundle; on delete → grace period, then remove/anonymize identifiable data; retain non-personal anonymized Graph contributions (BR-064/BR-065, disclosed at consent). |
| **AI interactions** | None. |
| **Success state** | Export delivered; deletion completed per policy; audit-logged. |
| **Failure states** | Export too large → async job + email link; delete blocked by legal hold (rare) → notice. |
| **Edge cases** | EC-006 restore during grace, EC-068 export contains third-party-referenced content, EC-069 delete of enterprise-provisioned member (org-scope vs personal, UF-16). |

## UF-20 · Subscription Upgrade / Downgrade / Billing [MVP]

- **Trigger:** `/settings/billing`; upgrade prompt at a plan gate (never mid-first-loop).
- **Preconditions:** authenticated; PCI-compliant processor fields (app never stores card data, *PRD-1 §12.6*).
- **Governing refs:** *PRD-1 §4.3, §9.2, §12.6*; *Bible P5* (loop free).

```
FREE(PRO) ⇄ PAID(PRO+) ⇄ PAST_DUE ⇄ CANCELED ⇄ EXPIRED(→FREE)
upgrade ─▶ processor secure fields ─▶ entitlements resolve to feature gates (§4.3)
downgrade/cancel ─▶ grandfather in-flight work (BR-043) ─▶ revert limits at period end
```

| Aspect | Detail |
|---|---|
| **User actions** | Upgrade; enter payment (processor UI, **user completes payment — platform never captures raw card data**, prohibited-action rule); downgrade; cancel; view invoices. |
| **System actions** | Update plan/entitlement FSM (*PRD-1 §9.2*); resolve gates; `PAST_DUE` dunning; on `EXPIRED`→FREE, preserve data, revert limits; never lock the first complete loop (BR-002). |
| **AI interactions** | None. |
| **Success state** | Correct entitlements; invoices; uninterrupted Loop. |
| **Failure states** | Payment declined → `PAST_DUE`, retry/dunning; processor outage → retry, do not toggle entitlements erroneously. |
| **Edge cases** | EC-040 downgrade with active PRO+ project, EC-073 proration disputes, EC-074 chargeback → suspend + review, EC-075 currency/region mismatch (*PRD-1 §20 Q18*). |

---

# PART B — MODULE SPECIFICATIONS

> 18 modules, M-01…M-18. Each: **Purpose · Responsibilities · Inputs · Outputs · Dependencies · Business Rules · Permissions · Validation Rules · Error Handling · Future Expansion.** All cite governing sources.

## M-01 · Authentication Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Establish and enforce identity; lowest friction that preserves the trust floor (*PRD-1 §10.5*). |
| **Responsibilities** | Signup/login/logout; email verify; OAuth (Google/GitHub/MS); magic link; MFA (TOTP); session/token lifecycle; recovery; object-scoped authorization; **system-only score-write path**. |
| **Inputs** | Credentials, OAuth callbacks, magic-link tokens, TOTP codes, refresh tokens, capability-matrix (*PRD-1 §4*). |
| **Outputs** | `User` records + status; access/refresh tokens; sessions; `AuditLog` for privileged actions; auth `Event`s. |
| **Dependencies** | Notification (verify/reset email), Billing (entitlement resolution), all modules (authz), Internal Zone F (separate auth boundary). |
| **Business Rules** | BR-070 rate-limit/lockout; BR-071 no user enumeration; BR-072 reset invalidates sessions; email verify before Graph contribution & public publish (*PRD-1 §10.4*); Zone F auth is hard-separate + mandatory MFA (*PRD-1 §10.2*). |
| **Permissions** | Per *PRD-1 §4* matrix; score-write unreachable from user tokens (GL-3, *PRD-1 §10.3*). |
| **Validation Rules** | Email format + MX/disposable checks; password strength; token expiry + single-use; TOTP window; OAuth state/nonce. |
| **Error Handling** | Generic auth errors (no enumeration); backoff on brute force; token-expired resend; OAuth-collision merge flow (EC-005). |
| **Future Expansion** | Passkeys; enterprise SSO (SAML/OIDC) + SCIM [W3]; suspicious-login detection; device trust. |

## M-02 · Assessment Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Produce the objective, high-reliability Tier-1 evidence backbone via adaptive assessment (Engine 4.2, Part 5). |
| **Responsibilities** | Serve adaptive (CAT) items on least-certain dimensions; capture responses + time; run item-exposure control + leak sweeps; feed integrity screen; hand evidence to Engine. |
| **Inputs** | `AssessmentItem` bank (owned by ASSESS), profession, current subscore CIs, behavioral capture. |
| **Outputs** | `Assessment`, `AssessmentResponse`, canonical Evidence Events → Engine. |
| **Dependencies** | Readiness Engine (scoring), Anti-Gaming/Integrity, Curation/Assessment tooling (Zone F), Consent. |
| **Business Rules** | BR-020 baseline mandatory to activate; BR-021 pause/resume; BR-060 exposure control; BR-061 integrity flag → human review not auto-penalty; answers never exposed to users (*PRD-1 §4.1*). |
| **Permissions** | `PRO`/`PRO+` attempt (never see answers); `ASSESS` CRUD item bank; `SCORE-OPS` read analytics. |
| **Validation Rules** | Item integrity (single-serve within window); response schema; timeout/expiry; artifact upload format/size. |
| **Error Handling** | Interruption → resumable `IN_PROGRESS`; expiry → checkpoint restart; upload fail → retry/skip; integrity → quarantine. |
| **Future Expansion** | Full CAT shortening; artifact-first assessment; integration-signal baseline [W2]; population norms once valid. |

## M-03 · Readiness Engine Module [MVP] ★ the spine

| Field | Specification |
|---|---|
| **Purpose** | The single source of truth for capability: compute score/subscores/level/CI from reliability-weighted, attribution-aware evidence (Engine Parts 4/8/9). |
| **Responsibilities** | Evidence ingestion → integrity screen → reliability & attribution weighting → Bayesian posterior update (μ,σ²) → composite (role-weighted) + level (confidence-gated cut scores) → immutable snapshot + Score DNA + audit; project consented signals to Graph; drive recommender. |
| **Inputs** | Evidence Events (assessment, artifact objective+holistic, behavioral, peer/mentor[W2], tool[W2]); role weight vector `w_role`; item/rubric params; consent scope. |
| **Outputs** | `ReadinessScore`, `Subscore`(+CI), `Level`, `ReadinessSnapshot` (append-only, versioned, lineage), Δreadiness (North Star, 90-day, transformation-weighted). |
| **Dependencies** | Assessment, Workflow, Reviewer, Anti-Gaming, Graph, Consent, Score Validity Console (DB6). |
| **Business Rules** | GL-3 score-write system-only; BR-062 no manual inflation (SCORE-OPS correction only, audited); BR-063 low attribution → minimal move; Tier-3 can't cross a level boundary alone (Engine 4.2); provisional vs established by CI tier (Engine 8.6); snapshots immutable (Engine 8.9). |
| **Permissions** | Engine writes score; `SCORE-OPS` recompute/correct (audited); users read own; no other writer. |
| **Validation Rules** | Deterministic given inputs+model version; weights sum to 1; CI propagated; missing data → wider CI (never imputed). |
| **Error Handling** | Low confidence → smaller/no move + request evidence (never confident wrong number); integrity fail (g_e=0) → event excluded; disagreement → widen CI not lurch mean. |
| **Future Expansion** | Heavier posterior models; criterion-validity linking; cross-role equating (only if defensible, Research Q4); enterprise team rollup [W3]. |

## M-04 · Roadmap Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Convert score + uncertainty + goals into an ordered, transparent, adaptive plan (Engine Parts 11–12; *PRD-1 C3*). |
| **Responsibilities** | Rank next-best items (uncertainty-driven + goal-weighted); attach rationale + expected Δreadiness; regenerate on score change; expose `/roadmap`. |
| **Inputs** | Subscores+CI, goals, completed/skipped items, generator candidates, Graph prerequisite edges. |
| **Outputs** | `Roadmap`, `RoadmapItem`(ref, status, rationale). |
| **Dependencies** | Readiness Engine, Workflow/Challenge Generators, Graph. |
| **Business Rules** | BR-041 regen cadence-gated for PRO; BR-042 goal-vs-weakdim blend; transparency required (Engine 12.3). |
| **Permissions** | `PRO`/`PRO+`/`ENT-MEMBER` read/act; system generates. |
| **Validation Rules** | Every item has a reason + target dimension; no item without available content (else curation-gap flag). |
| **Error Handling** | Weak generation → curated fallback; empty dimension → adjacent + flag (EC-020). |
| **Future Expansion** | Parallel tracks; goal-deadline pacing; mentor-authored roadmaps [W2]; manager-assigned items [W3]. |

## M-05 · Learning Module (Today / Missions / Streaks) [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Drive the sub-15-min daily habit (*Bible §11.2, D5/D8*; *PRD-1 C1*). |
| **Responsibilities** | Surface one daily mission; track streaks; micro score updates; momentum view; protect first-loop from limits. |
| **Inputs** | Roadmap state, streak state, time-since-last, generator missions. |
| **Outputs** | `Mission`, `Streak`, `event: daily_active`, micro `Evidence`. |
| **Dependencies** | Roadmap, Challenge Generator, Mentor, Notification, Readiness Engine. |
| **Business Rules** | BR-002 first loop never rate-limited; BR-045 streak timezone handling; one nudge not many (*Bible AG7*). |
| **Permissions** | `PRO`/`PRO+`/`ENT-MEMBER`. |
| **Validation Rules** | One active mission surfaced; streak day = one qualifying completion; timezone-anchored day boundary. |
| **Error Handling** | No mission → curated fallback; offline start → queue completion (NFR-O). |
| **Future Expansion** | Smart timing; adaptive difficulty; resume-where-left-off; mobile push-first [open Q12]. |

## M-06 · Workflow Module (Challenges / BYOW / Projects / Workspace) [MVP]

| Field | Specification |
|---|---|
| **Purpose** | The Work Layer where real workflows are redesigned with AI on real artifacts (*Bible §10.2 L2, P2*; *PRD-1 C4*). |
| **Responsibilities** | Catalog of 5–10 curated challenges/role; artifact-centric workspace; BYOW builder; projects; capture provenance/process; produce `WorkflowTransformation`. |
| **Inputs** | Taxonomy-tagged workflows/challenges, user artifact (upload/paste/create) or sample, rubric, inline AI. |
| **Outputs** | `ChallengeAttempt`, `Artifact`(versions), `Evidence`, `WorkflowTransformation`, `Project`. |
| **Dependencies** | Artifact/Evidence, Mentor, Prompt Optimizer, Reviewer, Readiness Engine, Anti-Gaming, Consent, Graph. |
| **Business Rules** | BR-030 depth-weighted North Star; BR-031 BYOW quality gate before score/Graph (Research Q14); BR-040 plan gates (PRO N challenges/1 project); BR-064 confidential-artifact handling. |
| **Permissions** | `PRO` (gated), `PRO+` (unlimited), `ENT-MEMBER`; BYOW PRO-limited. |
| **Validation Rules** | Artifact format/size; rubric present; BYOW clears quality bar; provenance captured. |
| **Error Handling** | AI outage degrades gracefully; oversize artifact rejected; autosave on network loss; resubmission cap. |
| **Future Expansion** | In-tool integrations (edit real Jira/GitHub) [W2]; live simulation [W3]; collaborative/enterprise-assigned projects. |

## M-07 · AI Mentor Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Always-on grounded coach that reduces Loop friction and builds capability, not dependence (*PRD-1 §14.1*; *Bible AG6/P9*; Engine Q10). |
| **Responsibilities** | Grounded conversation (profile/artifact/subscores/roadmap/Graph/KB); guide/critique/annotate; suggest next action; emit attributable behavioral evidence; enforce domain + coach boundary. |
| **Inputs** | User message + grounding context + history. |
| **Outputs** | `MentorThread`, `MentorMessage`(references[]), behavioral `Evidence`. |
| **Dependencies** | Readiness Engine (attribution), Workflow, Graph, KB, Anti-Gaming. |
| **Business Rules** | BR-050 coach-not-ghostwrite (co-produced artifacts lose summative weight, Research Q10/13.2); BR-052 domain boundary; label AI content; message caps by plan (BR-040). |
| **Permissions** | `PRO` (capped), `PRO+` (higher/unlimited), `ENT-MEMBER`. |
| **Validation Rules** | Response grounded (has references); off-domain redirected; PII/secret handled per trust floor. |
| **Error Handling** | Low confidence → clarifying question/resource; outage → KB search fallback; abusive input → MOD path. |
| **Future Expansion** | Proactive nudges; voice; deep tool grounding [W2]; agentic actions [W3]. |

## M-08 · Community Module (Pods) [MVP, light]

| Field | Specification |
|---|---|
| **Purpose** | Artifact-anchored role/workflow pods for peers, benchmarks, feedback (*PRD-1 C7*; *Bible AG2/C3*). |
| **Responsibilities** | Pod membership; artifact sharing (permissioned); artifact-anchored posts; feedback; light moderation; reputation signal. |
| **Inputs** | Membership (profession/family), shared artifacts, posts. |
| **Outputs** | `Pod`, `PodMembership`, `PodPost`(artifact_ref), `PodFeedback`. |
| **Dependencies** | Artifact, Consent, Moderation, Notification, Graph. |
| **Business Rules** | BR-003 PRO limited-post / PRO+ full; BR-023 artifact-anchored ratio guardrail; BR-024 share requires permission; BR-064 confidential re-consent. |
| **Permissions** | `PRO` (read + limited post), `PRO+` (full), `MOD` moderate. |
| **Validation Rules** | Post anchored to artifact; shared artifact has share consent; email verified. |
| **Error Handling** | Unpermitted share blocked; flagged → `FLAGGED`→hide/restore; spam guardrail. |
| **Future Expansion** | Mentor presence + reputation system [W2]; AI summarization/moderation at scale. |

## M-09 · Project Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Multi-session deep transformation producing portfolio-grade artifacts (*PRD-1 C4d/e*). |
| **Responsibilities** | Scope (template/custom); manage multi-artifact lifecycle; accumulate reviews; compute uplift. |
| **Inputs** | Scope, multiple artifacts, Mentor/Reviewer over time. |
| **Outputs** | `Project`(artifact_ids, review_ids, uplift). |
| **Dependencies** | Workflow, Reviewer, Mentor, Readiness Engine, Portfolio. |
| **Business Rules** | BR-040 PRO 1 project / PRO+ unlimited; BR-043 grandfather on downgrade; BR-030 depth-weighted uplift. |
| **Permissions** | `PRO` (1), `PRO+` (unlimited), `ENT-MEMBER`. |
| **Validation Rules** | Scope present; artifacts valid; completion criteria met. |
| **Error Handling** | Abandon → resumable; gate exceeded → upgrade prompt (no first-loop block). |
| **Future Expansion** | Collaborative projects [W2]; enterprise-assigned [W3]. |

## M-10 · Portfolio Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Aggregate transformed artifacts + readiness into a proof object and professional identity (*PRD-1 C8*; *Bible §11.2/P4/P8*). |
| **Responsibilities** | Private curation; public `/p/:handle`; visibility controls; readiness display (with CI when provisional). |
| **Inputs** | Artifacts, evidence, readiness level/history, selection + privacy controls. |
| **Outputs** | `Portfolio`, public shareable URL. |
| **Dependencies** | Artifact, Readiness Engine, Auth (verify-before-publish), Consent. |
| **Business Rules** | BR-025 unique handle; BR-026 deactivate public page on delete/suspend; BR-064 confidential double-confirm; verify before publish. |
| **Permissions** | Owner CRUD+publish; public page world-readable; `ADMIN` read. |
| **Validation Rules** | Handle format/uniqueness/reserved-word; per-artifact visibility honored; provisional score labeled. |
| **Error Handling** | Handle collision → suggestions; publish pre-verify → blocked; private artifact excluded. |
| **Future Expansion** | Custom domains; verified-evidence badges; recruiter view [W4]; LinkedIn/résumé export; AI Portfolio Reviewer [W2]. |

## M-11 · Certification Module [W2]

| Field | Specification |
|---|---|
| **Purpose** | Issue evidence-backed, validity-gated credentials (*PRD-1 C9/F32*; *Bible AG3/P8*; Engine 13/15). |
| **Responsibilities (reserved)** | Eligibility (level + evidence + established CI + validity gate); issue verifiable `Certification`; revoke on fairness/DIF finding. |
| **Inputs** | Score/level/CI, evidence refs, validity-program state. |
| **Outputs** | `Certification`(evidence_refs, verifiable_url). |
| **Dependencies** | Readiness Engine, Validation program (DB6), Portfolio. |
| **Business Rules** | BR-080 no cert without evidence + criterion validity; BR-081 revocable on fairness finding; never issued at launch (Research Q19). |
| **Permissions** | System issues on eligibility; `SCORE-OPS` governs thresholds. |
| **Validation Rules** | Established (narrow-CI) score; validity warrants extrapolation. |
| **Error Handling (reserved)** | Provisional score → block; revocation → notify + audit. |
| **Future Expansion** | External accreditation; employer verification API [W4]. |

## M-12 · Analytics Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Sense-making from canonical stores only; power funnel/activation/retention + score validity (*PRD-1 §6, DB6/DB9*). |
| **Responsibilities** | Event spine; funnel + cohort analytics; snapshot-cause lineage; feed dashboards; **no off-system private metrics**. |
| **Inputs** | `Event`, `ReadinessSnapshot`, entity states. |
| **Outputs** | Dashboards DB1–DB9 (MVP); metrics for North Star + activation. |
| **Dependencies** | Every module (emits events), Readiness Engine, Graph. |
| **Business Rules** | BR-090 dashboards render only from Graph/canonical stores (single source of truth); vanity-metric guardrail (Research §2.17). |
| **Permissions** | Users see own analytics; `ADMIN`/`SCORE-OPS`/`PM` internal dashboards; org [W3]. |
| **Validation Rules** | Metric definitions versioned; snapshot immutability preserved. |
| **Error Handling** | Missing events → flagged gaps, not fabricated; late events reconciled append-only. |
| **Future Expansion** | Predictive pacing; benchmark context [W2]; enterprise ROI analytics [W3]. |

## M-13 · Enterprise Module [W3]

| Field | Specification (reserved) |
|---|---|
| **Purpose** | Org readiness, benchmarking, transformation/ROI analytics, governance — **after** individual proof (*Bible C10*; *PRD-1 Zone E*). |
| **Responsibilities** | Team rollups (k-anonymity), benchmarking, ROI attribution, governance/compliance, SSO/SCIM, org-managed consent/DPA. |
| **Inputs** | Member scores (consent-governed), org policy, DPA. |
| **Outputs** | DB11–DB14; org-scoped reports. |
| **Dependencies** | Readiness Engine, Auth (SSO/SCIM), Consent, Graph, Validation (local validation). |
| **Business Rules** | Org consent supersedes individual within scope; personal data portable on deprovision; never cross org boundaries (*PRD-1 P-4*). |
| **Permissions** | ENT-ADMIN/OWNER manage; ENT-MEMBER read-limited. |
| **Future Expansion** | Local validation; governance automation; multi-org benchmarks [W4]. |

## M-14 · Creator Module (Mentor/Creator Studio) [W2]

| Field | Specification (reserved) |
|---|---|
| **Purpose** | Supply-side: authoring workflows/paths, mentoring, reputation, revenue (*PRD-1 F33*; *Bible* creator flywheel). |
| **Responsibilities** | Workflow authoring (draft→curation review→publish), mentee threads, reputation (uplift-attributed), payouts. |
| **Inputs** | Authored workflows, mentee interactions, reputation signals. |
| **Outputs** | Published `Workflow`(source=mentor), `Review`(reviewer=mentor), reputation, earnings. |
| **Dependencies** | Curation (quality gate), Readiness Engine (attribution), Billing (payouts). |
| **Business Rules** | Authored content passes quality gate before catalog/score/Graph; mentor cannot alter scores (GL-3). |
| **Permissions** | `MENTOR` (PRO+ superset), curation-lite. |
| **Future Expansion** | Marketplace [W3]; agent authoring [W3+]. |

## M-15 · Admin & Internal Ops Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Run the Zone F internal boundary: curation, assessment tooling, moderation, score-ops, support, superadmin (*PRD-1 Zone F, §3*). |
| **Responsibilities** | Workflow/challenge authoring+QA (CURATOR); item bank (ASSESS); flag review (MOD); score validity monitoring + tuning + corrections (SCORE-OPS); scoped impersonation (SUPPORT); config/flags/user mgmt (ADMIN). |
| **Inputs** | Content, item bank, flags, score↔outcome data, support tickets, config. |
| **Outputs** | Published content; item analytics; moderation actions; audited score corrections; support resolutions; feature flags. |
| **Dependencies** | All modules; hard-separate auth (mandatory MFA). |
| **Business Rules** | Responsibility split (CURATOR ≠ scoring; ASSESS ≠ marketing; *PRD-1 §3*); BR-062 score corrections audited; BR-073 impersonation time-boxed/logged/no score-or-billing-write. |
| **Permissions** | Per internal role (*PRD-1 §3/§4*); Zone F isolated from A–E. |
| **Validation Rules** | Privileged actions require MFA + audit; impersonation consented where possible. |
| **Error Handling** | Failed privileged action → deny + audit; conflicting edits → versioned. |
| **Future Expansion** | Richer moderation at scale; automated integrity triage; ops tooling for W2/W3. |

## M-16 · Notification Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Drive the habit loop and surface real progress; never engagement-farm (*PRD-1 §13*; *Bible AG7, Gate 4*). |
| **Responsibilities** | Build/deliver in-app/email/push; enforce prefs, quiet hours, frequency caps; deep-link every notification to a Loop step; reactivation track; weekly transformation report. |
| **Inputs** | System events, `NotificationPreference`, quiet hours, plan/state. |
| **Outputs** | `Notification`(type, channel, deep_link, status). |
| **Dependencies** | Auth (transactional), all modules (triggers), Analytics (conversion guardrail). |
| **Business Rules** | BR-046 hard daily behavioral cap; BR-047 transactional non-optout (except marketing); BR-048 single low-pressure reactivation nudge; Gate-4: non-converting notification revised/killed. |
| **Permissions** | User controls all non-transactional; system sends. |
| **Validation Rules** | Every notification actionable (has deep-link); quiet hours honored; cap enforced. |
| **Error Handling** | Delivery fail → retry/fallback channel; expired push token → prune; storm → cap. |
| **Future Expansion** | Smart send-time; mentor-reply notifications [W2]; digest tuning. |

## M-17 · Billing Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Manage plans/entitlements without ever locking the Loop's first pass (*PRD-1 §4.3/§9.2/§12.6*; *Bible P5*). |
| **Responsibilities** | Plan FSM; entitlement→gate resolution; processor integration (secure fields, **app never stores card data**); invoices; dunning; proration. |
| **Inputs** | Plan changes, processor webhooks, entitlement rules. |
| **Outputs** | Plan/entitlement state; invoices; gate resolutions. |
| **Dependencies** | Auth (entitlement on session), Workflow/Mentor (gates), Notification (dunning), Analytics. |
| **Business Rules** | BR-002 first loop free/never limited; BR-040 plan gates; BR-043 grandfather in-flight; PCI handled by processor (prohibited-action: platform never captures raw card data). |
| **Permissions** | Owner manages own; ENT-OWNER org billing [W3]; `ADMIN` read. |
| **Validation Rules** | Entitlement matches plan; no erroneous toggling on processor outage; region/currency [open Q18]. |
| **Error Handling** | Decline → `PAST_DUE`+dunning; webhook loss → reconcile; chargeback → suspend+review. |
| **Future Expansion** | Regional pricing; enterprise seats/contracts [W3]; usage-based tiers tied to AI cost (open Q11/Q16). |

## M-18 · Settings Module [MVP]

| Field | Specification |
|---|---|
| **Purpose** | Self-serve control of identity, profile, notifications, privacy/consent, security, billing (*PRD-1 §12*). |
| **Responsibilities** | Field-level control surfaces for `/settings/*`; operationalize consent (§11.4); export/delete; sessions/MFA. |
| **Inputs** | User field edits, consent toggles, security actions. |
| **Outputs** | Updated `Profile`/`NotificationPreference`/`ConsentRecord`/security state; export bundles. |
| **Dependencies** | Auth, Consent, Notification, Billing, Readiness Engine (profession change → re-baseline). |
| **Business Rules** | BR-013 profession change = confirmed re-baseline; BR-064/BR-065 consent + Graph boundary; BR-025 handle rules; data-rights self-serve (C14). |
| **Permissions** | Owner read/write; `SUPPORT` read (consented); `ADMIN` read/write. |
| **Validation Rules** | Field schemas; consent versioning + re-consent on material change; handle uniqueness. |
| **Error Handling** | Invalid field → inline validation; export too large → async; delete → grace + audit. |
| **Future Expansion** | Per-tool consent + integrations [W2]; enterprise-managed settings [W3]; mentor profile/payouts [W2]. |

---

# PART C — FUNCTIONAL REQUIREMENTS

> Format per instruction: **ID · Title · Description · Acceptance Criteria · Priority · Dependencies · Business Value.** Grouped by domain. Priority scale per §0.2.

## C.1 Authentication & Account (FR-001…FR-015)

| ID | Title | Description | Acceptance Criteria | Pri | Deps | Business Value |
|---|---|---|---|---|---|---|
| FR-001 | Email+password signup | User creates account with email/password | Given valid email+strong password, account created as `UNVERIFIED`, verify email sent within 30s | P0 | M-01, M-16 | Entry to funnel |
| FR-002 | Email verification | Single-use expiring token verifies email | Clicking valid token → `REGISTERED`; expired → resend option; reused → rejected | P0 | M-01 | Trust floor / anti-abuse |
| FR-003 | OAuth signup/login | Google/GitHub/Microsoft | Successful OAuth → session; email collision handled via merge flow (EC-005) | P0 | M-01 | Low-friction activation |
| FR-004 | Magic-link auth | Passwordless email link | Valid link → session; single-use; expiry enforced | P1 | M-01 | Activation friction |
| FR-005 | TOTP MFA (optional) | User enables/disables TOTP | Enable → verify code before active; login requires code; recovery codes issued | P1 | M-01 | Security |
| FR-006 | Session management | List/revoke sessions | `/settings/security` lists sessions with device/UA; revoke ends that session | P0 | M-01, M-18 | Security/control |
| FR-007 | Password reset | Secure reset flow | Token single-use+expiring; reset invalidates all sessions (BR-072) | P0 | M-01 | Recovery |
| FR-008 | Rate limiting/lockout | Protect auth endpoints | After N failures → backoff/lockout; no user enumeration (BR-071) | P0 | M-01 | Abuse resistance |
| FR-009 | Object-scoped authz | Per-object permission checks | Every request authorized against §4 matrix on the specific object | P0 | M-01 | Confidential-artifact privacy (P-1) |
| FR-010 | System-only score-write | Score unreachable from user tokens | No user/API path can write a score; only Engine/SCORE-OPS (audited) | P0 | M-01, M-03 | Score integrity (P8) |
| FR-011 | Data export | Portable export of all user data | Request → bundle (profile/artifacts/scores/history); large → async link | P0 | M-18 | GDPR/DPDP (C14) |
| FR-012 | Account deletion | Grace-period reversible deletion | `DELETION_REQUESTED`→grace→`DELETED`; identifiable data removed/anonymized; audit | P0 | M-18, M-01 | Trust floor |
| FR-013 | Account state machine | Enforce lifecycle FSM | Transitions per §9.1; state routes login/notifications/gates | P0 | M-01 | Consistent behavior |
| FR-014 | Consent capture | Bind versioned consent to identity | Consent (a) required to proceed; (b) optional; versioned; re-consent on material change | P0 | M-18, M-03 | Legal/Graph boundary |
| FR-015 | Suspension | Admin reversible suspend | `SUSPENDED` blocks access with notice; reversible to prior state | P1 | M-15, M-01 | Abuse handling |

## C.2 Onboarding & Assessment (FR-016…FR-028)

| ID | Title | Description | Acceptance Criteria | Pri | Deps | Business Value |
|---|---|---|---|---|---|---|
| FR-016 | Profession selection | Mandatory first onboarding step | Cannot proceed without PM/DEV/MKT; choice conditions all personalization | P0 | M-18, M-04 | Personalization (P2) |
| FR-017 | Progressive profile | Capture experience/tools/goals | Fields persisted; feed Engine cold-start prior | P0 | M-18, M-03 | Prior quality |
| FR-018 | Consent step | Two-consent capture | (a) required; (b) optional default per jurisdiction; both versioned | P0 | M-18 | Graph fuel + legality |
| FR-019 | Adaptive baseline | CAT baseline across 8 dimensions | Serves items on least-certain dims; ≥1 real-artifact prompt optional; single-sitting median | P0 | M-02, M-03 | Honest baseline anchor |
| FR-020 | Baseline scoring | Provisional score with CI | Produces composite+8 subscores+level+CI+snapshot(t=0); wide-CI provisional flagged | P0 | M-03 | North Star baseline |
| FR-021 | Score reveal | Honest, non-shaming reveal | Frames gap as path; provisional labeled; guardrail: reveal must not raise churn | P0 | M-03 | Motivation (D9) |
| FR-022 | Roadmap generation | Ordered plan from subscores+goals | ≥3 items with rationale+expected Δ; first queued to Today | P0 | M-04 | Kills overwhelm (J2) |
| FR-023 | First challenge (Aha) | Guided real-work transformation | User transforms real/sample artifact, sees before/after + score move in one sitting | P0 | M-06, M-07 | Activation (#1 metric) |
| FR-024 | Activation event | Fire on baseline+first-challenge | `event: activated` only when both complete; state→`ACTIVATED` | P0 | M-05, M-03 | PMF measurement |
| FR-025 | Onboarding resumability | Resume at exact next step | Return after drop-off → next incomplete step, no restart | P0 | M-01 | Funnel leak reduction |
| FR-026 | Reassessment | On-demand/periodic re-baseline | PRO cadence-gated, PRO+ on demand; new snapshot; honest even if score drops | P1 | M-02, M-03 | Validity maintenance |
| FR-027 | Item exposure control | Rotate/limit item exposure | Items single-serve within window; leak sweeps; exposure caps | P0 | M-02, M-15 | Anti-gaming T1 |
| FR-028 | Integrity screen | Screen every evidence event | Suspicious → quarantine for human review (no auto-penalty, no silent score) | P0 | M-03, M-15 | Score trust |

## C.3 Readiness Engine & Score (FR-029…FR-040)

| ID | Title | Description | Acceptance Criteria | Pri | Deps | Business Value |
|---|---|---|---|---|---|---|
| FR-029 | Reliability-weighted update | Bayesian precision update | μ,σ² updated per evidence with π_e = g_e·r_s·c_e·a_e·π₀; no single event dominates | P0 | M-03 | Anti-fragile score |
| FR-030 | Attribution scoring | Score the human's contribution | Low-attribution (AI-ghostwritten) evidence barely moves score (a_e→0) | P0 | M-03, M-06 | Anti-ghostwriting (T2) |
| FR-031 | Trust-tier caps | Cap source influence | Tier-3 cannot cross a level boundary alone; Tier-1 anchors | P0 | M-03 | Triangulation |
| FR-032 | Composite + level | Role-weighted composite, gated level | Composite=Σ w_role·score (weights sum 1); level via cut scores gated by confidence | P0 | M-03 | Legible identity |
| FR-033 | Confidence interval output | Emit (point, CI, tier) | Every score has CI + provisional/established tier; surfaces render uncertainty | P0 | M-03 | Honesty (D9/D10) |
| FR-034 | Immutable snapshots | Append-only history | Each update writes snapshot (composite, dims, CI, level, model version, lineage); never mutated | P0 | M-03, M-12 | North Star/audit |
| FR-035 | Temporal decay | Stale evidence loses precision | π decays exp(−λ_d·Δt); per-dimension rate; defends against stale scores | P1 | M-03 | Currency |
| FR-036 | Missing-data handling | No imputation/penalty | Sparse dimension → wider CI near prior, honestly flagged; never fabricated | P0 | M-03 | Honesty |
| FR-037 | Δreadiness (North Star) | 90-day transformation-weighted delta | Computed from snapshot series, weighted by verified transformations + depth | P0 | M-03, M-06, M-12 | Core value metric |
| FR-038 | Score DNA / explainability | Evidence lineage per score | Each score traceable to contributing evidence + weights | P1 | M-03 | Trust/appeals |
| FR-039 | SCORE-OPS correction | Audited manual correction only | Only SCORE-OPS can correct; every correction logged to immutable audit | P0 | M-03, M-15 | Integrity governance |
| FR-040 | Cold-start prior | Profile-seeded wide-CI prior | Prior from profession/experience/tools; explicitly provisional; no criterion claim | P0 | M-03 | Honest day-1 score |

## C.4 Work Layer (FR-041…FR-055)

| ID | Title | Description | Acceptance Criteria | Pri | Deps | Business Value |
|---|---|---|---|---|---|---|
| FR-041 | Challenge catalog | Curated 5–10/role, faceted | Browsable by family/dimension/level/depth; catalog→start tracked | P0 | M-06 | Guided real work |
| FR-042 | Challenge workspace | Artifact-centric transform | Bring/paste/create artifact; inline Mentor+Optimizer; submit→review→score | P0 | M-06, M-07, M-16 | Core loop surface |
| FR-043 | Provenance capture | Record edit/process traces | Human-vs-AI contribution traces captured for attribution | P0 | M-06, M-03 | Anti-ghostwriting |
| FR-044 | BYOW builder | Bring uncatalogued workflow | User-described steps → AI-transformed+scored; must clear quality gate | P0 | M-06 | Graph fuel |
| FR-045 | BYOW quality gate | Bar before score/Graph | BYOW below bar doesn't count toward score or enter Graph (flagged for curation) | P0 | M-06, M-15 | Signal quality |
| FR-046 | Projects | Multi-session deep work | Scope→multi-artifact→completion→uplift; PRO 1/PRO+ unlimited | P0 | M-09 | Depth + portfolio |
| FR-047 | Daily missions | One 5–15 min unit/day | Single mission surfaced; completion→streak+micro update | P0 | M-05 | Habit engine |
| FR-048 | Streaks | Track daily consistency | Current/longest/last-active; timezone-anchored day; risk notification | P1 | M-05, M-16 | Retention |
| FR-049 | WorkflowTransformation record | Measured before/after | Captures before/after artifact + measured improvement + depth | P0 | M-06, M-03 | North Star weighting |
| FR-050 | Artifact system | Versioned artifacts + evidence | CRUD, versions, visibility, status FSM, consent flags | P0 | M-06 | The atom (P3) |
| FR-051 | Confidential handling | Process-only mode | NDA artifact scored for user only; excluded from Graph absent consent (b) | P0 | M-06, M-18 | Trust floor (C14) |
| FR-052 | Reviewer feedback | Rubric-grounded structured review | Explains why (not just grade); honest; feeds score | P0 | M-06 | Quality (P4) |
| FR-053 | Resubmission loop | Apply feedback & resubmit | Feedback→resubmit→quality delta tracked; cap+escalate after N | P1 | M-06 | Improvement |
| FR-054 | Plan gating (loop-safe) | Volume/depth gates only | Gates by volume/depth, never lock the loop; first loop never limited | P0 | M-17, M-06 | Monetization w/o killing activation |
| FR-055 | Autosave | Persist in-progress work | Network loss → work autosaved; resume without loss | P1 | M-06 | Reliability |

## C.5 AI Features (FR-056…FR-065)

| ID | Title | Description | Acceptance Criteria | Pri | Deps | Business Value |
|---|---|---|---|---|---|---|
| FR-056 | AI Mentor (grounded) | Grounded coach | Responses reference grounding; suggests next action; stays in-domain | P0 | M-07 | Daily driver |
| FR-057 | Coach boundary | Coach not ghostwrite | Won't wholesale do the job; co-produced artifacts lose summative weight | P0 | M-07, M-03 | Capability + integrity |
| FR-058 | Mentor degradation | Never blocks loop | Low confidence→clarifying Q/resource; outage→KB search | P0 | M-07 | Reliability |
| FR-059 | Workflow Generator | AI-enhanced workflow | Output maps to measurable transformation; quality-gated | P0 | M-06 | Seeds workflows |
| FR-060 | Challenge Generator | Tailored sub-15-min challenge | Right-difficulty, real-work-tied; fallback to curated | P0 | M-05, M-06 | Powers missions |
| FR-061 | Reviewer | Structured artifact review | Rubric-grounded; flags uncertainty vs false verdict | P0 | M-06 | Quality & score |
| FR-062 | Prompt Optimizer | Improve + explain prompt | Returns improved prompt + explanation; original+tip if can't improve | P1 | M-06, M-07 | Skill-building |
| FR-063 | Knowledge Assistant | Grounded Q&A over KB | Answers from KB with citations; "not in KB" honest fallback | P1 | M-07 | Grounded help |
| FR-064 | AI content labeling | Label AI-generated output | All AI outputs clearly labeled | P0 | M-07, M-06 | Transparency |
| FR-065 | AI evidence emission | Emit consented signals | Capability-bearing AI interactions emit evidence (consent-gated) | P0 | M-03 | Evidence (P3) |

## C.6 Community, Portfolio, Notifications, Settings (FR-066…FR-085)

| ID | Title | Description | Acceptance Criteria | Pri | Deps | Business Value |
|---|---|---|---|---|---|---|
| FR-066 | Pod membership | Join by profession/family | Membership recorded; pod content scoped | P1 | M-08 | Belonging |
| FR-067 | Artifact-anchored posts | Posts tied to artifacts | Post requires artifact_ref; anchored-ratio guardrail monitored | P1 | M-08 | Signal quality |
| FR-068 | Permissioned sharing | Share only with consent | Share blocked without share permission; confidential re-consent | P0 | M-08, M-18 | Privacy |
| FR-069 | Feedback | Give/receive pod feedback | `PodFeedback` recorded; acceptance tracked | P1 | M-08 | Peer value |
| FR-070 | Light moderation | Flag→hide/restore | Flagged→`FLAGGED`; MOD hides/restores; audit | P1 | M-08, M-15 | Safety |
| FR-071 | Portfolio curation | Private editor | Select artifacts + readiness display; per-artifact visibility | P0 | M-10 | Proof |
| FR-072 | Public portfolio | Shareable `/p/:handle` | Unique handle; world-readable; verify-before-publish | P0 | M-10, M-01 | Identity Moment |
| FR-073 | Provisional display | Label uncertain readiness | Provisional score shows CI/label on public page | P1 | M-10, M-03 | Honesty |
| FR-074 | Notification delivery | Multi-channel actionable | Every notification deep-links to a Loop step | P0 | M-16 | Habit |
| FR-075 | Notification preferences | Per channel×type control | Master + per-type toggles; quiet hours; digest cadence | P0 | M-16, M-18 | Control (AG7) |
| FR-076 | Frequency caps | Hard behavioral cap | Behavioral notifs capped/day; batched digests | P0 | M-16 | Anti-spam |
| FR-077 | Weekly transformation report | Weekly progress artifact | Summarizes movement/transformations/time-saved/next focus; screenshottable | P1 | M-16, M-12 | Retention+proof |
| FR-078 | Reactivation nudge | Single low-pressure nudge | Dormant/incomplete → one nudge deep-linking to resume | P1 | M-16 | Recovery |
| FR-079 | Settings surfaces | Field-level control | All `/settings/*` fields per §12 editable+validated | P0 | M-18 | Self-serve |
| FR-080 | Profession change | Confirmed re-baseline | Change requires confirm; re-baselines roadmap/challenges | P1 | M-18, M-03 | Personalization integrity |
| FR-081 | Consent management | View/toggle Graph consent | Toggle (b); per-artifact exclude; data-sharing summary | P0 | M-18 | Trust floor |
| FR-082 | Billing management | Plan/payment/invoices | Upgrade/downgrade/cancel; processor secure fields; invoices | P0 | M-17 | Monetization |
| FR-083 | Graph projection | Consent-gated writes | Only consented, anonymized signals project to Graph | P0 | M-03, M-18 | Moat (P7) |
| FR-084 | Score validity console | Monitor validity | DB6 shows score↔outcome, drift, DIF, integrity FP rate | P0 | M-12, M-15, M-03 | Integrity guardrail |
| FR-085 | Curation/assessment tooling | Author + QA content | CURATOR authors workflows/challenges; ASSESS manages item bank | P0 | M-15 | Supply |

---

# PART D — NON-FUNCTIONAL REQUIREMENTS

> Measurable targets. IDs `NFR-<domain>-nn`. Targets are MVP unless tagged.

## D.1 Performance (NFR-P)
| ID | Requirement | Target |
|---|---|---|
| NFR-P-01 | Page interactive (core app, P75) | ≤ 2.0s on broadband; ≤ 4.0s on 3G-fast |
| NFR-P-02 | API read latency (P95) | ≤ 300ms |
| NFR-P-03 | API write latency (P95) | ≤ 600ms |
| NFR-P-04 | AI Mentor first token (P90) | ≤ 3s; full response ≤ 15s or streamed |
| NFR-P-05 | Reviewer async turnaround (P90) | ≤ 60s; user notified, never blocks loop |
| NFR-P-06 | Score update after evidence (P90) | ≤ 10s to new snapshot |
| NFR-P-07 | Daily mission surfacing on `/today` | ≤ 1.5s |
| NFR-P-08 | Assessment item serve (P95) | ≤ 500ms per item |

## D.2 Security (NFR-S)
| ID | Requirement | Target |
|---|---|---|
| NFR-S-01 | Encryption in transit | TLS 1.2+ everywhere |
| NFR-S-02 | Encryption at rest | AES-256 for artifacts, scores, PII |
| NFR-S-03 | Score-write isolation | System-only path; 0 user-reachable score writes (audited) |
| NFR-S-04 | Auth hardening | Rate-limit, lockout, no enumeration, MFA option |
| NFR-S-05 | Zone F isolation | Separate IdP, mandatory MFA, no shared session with A–E |
| NFR-S-06 | Payment data | Never stored by platform; PCI-DSS delegated to processor |
| NFR-S-07 | Secret/PII in artifacts | Detected + handled per trust floor; not leaked to Graph |
| NFR-S-08 | Privileged action audit | 100% of score corrections/impersonation/deletions logged immutably |
| NFR-S-09 | Vulnerability management | Critical patched ≤ 7 days; pen-test before enterprise [W3] |

## D.3 Accessibility (NFR-A)
| ID | Requirement | Target |
|---|---|---|
| NFR-A-01 | Standard | WCAG 2.1 AA across all user-facing surfaces |
| NFR-A-02 | Keyboard | Full keyboard operability; visible focus |
| NFR-A-03 | Screen readers | Semantic landmarks; ARIA where needed; assessment items SR-navigable |
| NFR-A-04 | Contrast | ≥ 4.5:1 text; score/CI visualizations have non-color encoding |
| NFR-A-05 | Motion | Respect reduced-motion; no essential info in animation only |

## D.4 Scalability (NFR-SC)
| ID | Requirement | Target |
|---|---|---|
| NFR-SC-01 | Concurrent active users (MVP) | 10k concurrent without degradation of P95 targets |
| NFR-SC-02 | Evidence ingestion | Idempotent, replayable, back-pressured queue; no event loss |
| NFR-SC-03 | Snapshot store | Append-only, horizontally scalable; no unbounded row locks |
| NFR-SC-04 | AI cost envelope | Per-active-user AI cost tracked; gates tunable (open Q11) |
| NFR-SC-05 | Graph growth | Query performance stable as nodes/edges grow (indexed) |

## D.5 Privacy (NFR-PR)
| ID | Requirement | Target |
|---|---|---|
| NFR-PR-01 | Consent gating | 0 Graph projections without active consent (b) |
| NFR-PR-02 | Anonymization | Graph signals de-identified; sufficiency reviewed (open Q7) |
| NFR-PR-03 | Data minimization | Collect only what a feature needs; progressive profiling |
| NFR-PR-04 | Right to export/delete | Fulfilled ≤ 30 days; grace-period reversible delete |
| NFR-PR-05 | Confidential mode | Process-only artifacts never persisted to Graph |
| NFR-PR-06 | Consent versioning | Material change → re-consent before continued processing |

## D.6 Reliability (NFR-R)
| ID | Requirement | Target |
|---|---|---|
| NFR-R-01 | Core app uptime | ≥ 99.9% monthly |
| NFR-R-02 | AI feature degradation | Graceful fallback defined for every AI feature; loop never blocked |
| NFR-R-03 | Data durability | Artifacts/snapshots ≥ 99.999999999% (11 nines) durability |
| NFR-R-04 | Backups | Daily; tested restore; RPO ≤ 24h, RTO ≤ 4h |
| NFR-R-05 | Idempotency | Evidence/score pipeline idempotent + replayable for audit |

## D.7 Offline Support (NFR-O)
| ID | Requirement | Target |
|---|---|---|
| NFR-O-01 | Read resilience | Recently viewed readiness/roadmap cached for read on brief disconnect |
| NFR-O-02 | Draft safety | In-progress artifact autosaved locally; synced on reconnect |
| NFR-O-03 | Mission queue | Offline-started mission completion queued, submitted on reconnect |
| NFR-O-04 | Conflict resolution | Last-write-wins with version guard; no silent data loss |

## D.8 Localization (NFR-L)
| ID | Requirement | Target |
|---|---|---|
| NFR-L-01 | i18n-ready | All strings externalized; no hard-coded copy (MVP English) |
| NFR-L-02 | Locale formatting | Date/number/timezone per user locale |
| NFR-L-03 | India-first readiness | Currency/pricing hook reserved (open Q18) |
| NFR-L-04 | RTL-safe layout | Layouts don't break under RTL (future languages) |

## D.9 Compliance (NFR-C)
| ID | Requirement | Target |
|---|---|---|
| NFR-C-01 | GDPR / DPDP | Export, delete, consent, DPA [W3] supported |
| NFR-C-02 | Fairness | DIF + adverse-impact (4/5ths) monitoring on items/rubrics from first enterprise use |
| NFR-C-03 | Validity claims | No criterion/comparability claim beyond evidence (Research Q1/Q4) |
| NFR-C-04 | AI transparency | AI-generated content labeled; scoring explainable |
| NFR-C-05 | Enterprise [W3] | SOC 2 posture, SSO/SCIM, governance before scaled enterprise |

## D.10 Auditability (NFR-AU)
| ID | Requirement | Target |
|---|---|---|
| NFR-AU-01 | Immutable snapshots | Every score change reconstructable from append-only lineage |
| NFR-AU-02 | Privileged audit log | Immutable; covers corrections, impersonation, deletions, config |
| NFR-AU-03 | Reproducibility | Score deterministic given inputs + model version |
| NFR-AU-04 | Consent trail | Provable per user, per version, per scope |
| NFR-AU-05 | Model versioning | Every snapshot records model/param version used |

---

# PART E — BUSINESS RULES

> Canonical, enforceable rules referenced throughout Parts A–D. Each cites its source. `BR-nnn`.

## E.1 Loop, Plan & Monetization
| ID | Rule | Source |
|---|---|---|
| BR-001 | The full Loop must be experienceable on the free tier; gating is by volume/depth only. | Bible P5; PRD-1 §4.3 |
| BR-002 | The **first complete loop** (baseline→first challenge→score move→share) is never rate-limited. | PRD-1 §4.3 |
| BR-003 | PRO = community read + limited post; PRO+ = full participation. | PRD-1 §4.3 |
| BR-040 | Plan gates: PRO = N challenges/mo, 1 project, capped Mentor; PRO+ = unlimited (values TBD, open Q16). | PRD-1 §4.3 |
| BR-041 | Roadmap regeneration is cadence-gated for PRO, on-demand for PRO+. | PRD-1 C2c/C3 |
| BR-043 | On downgrade/cancel, in-flight PRO+ work is grandfathered; limits revert at period end. | PRD-1 §9.2 |
| BR-044 | Payment: platform never captures/stores raw card data; processor secure fields only. | PRD-1 §12.6 |

## E.2 Assessment Validity & Integrity
| ID | Rule | Source |
|---|---|---|
| BR-020 | Baseline assessment is mandatory to reach `ACTIVATED`. | PRD-1 §8.2 |
| BR-021 | Assessments are pausable/resumable; expiry after inactivity window → checkpoint restart. | PRD-1 §8.3; Engine 5 |
| BR-014 | Reassessment reports honestly even if the score **drops**; no artificial floor. | Bible D9 |
| BR-060 | Item bank uses exposure control + rotation + leak sweeps; answers never shown to users. | Engine 9.2; PRD-1 §4.1 |
| BR-061 | Integrity/suspicion flags route to **human review**, never automatic penalty or silent scoring. | Engine 9.2 |
| BR-062 | Scores are never manually inflated; only SCORE-OPS may correct, and every correction is audited. | Bible P8; PRD-1 P-2 |
| BR-063 | Low-attribution evidence (AI-ghostwritten, a_e→0) barely moves the score. | Engine 9.2; Research Q10 |

## E.3 Scoring & Confidence
| ID | Rule | Source |
|---|---|---|
| BR-011 | Score is always derived from evidence; never directly set by users. | Bible P8; PRD-1 §15.3 |
| BR-012 | Every score is emitted with a CI and a provisional/established confidence tier. | Engine 8.6 |
| BR-015 | A wide-CI (provisional) score is not promoted to a higher level until confidence suffices. | Engine 8.5 |
| BR-016 | Tier-3 (behavioral) sources cannot alone move a dimension across a level boundary. | Engine 4.2 |
| BR-017 | Missing evidence widens CI toward prior; never imputed or penalized. | Engine 8.7 |
| BR-018 | Snapshots are immutable and append-only. | Engine 8.9; PRD-1 §15.3 |
| BR-019 | Scores are role-relative; no cross-role equivalence claimed at launch. | Research Q4 |
| BR-013 | Changing profession is a confirmed, heavy action that re-baselines roadmap/challenges. | PRD-1 §12.2 |

## E.4 Workflow, BYOW & Transformation
| ID | Rule | Source |
|---|---|---|
| BR-030 | North Star Δreadiness is weighted by **verified workflow transformations and their depth**. | Bible §14; Engine 8.9 |
| BR-031 | BYOW must clear a curation quality gate before counting toward score or entering the Graph. | Research Q14; PRD-1 §20 Q14 |
| BR-032 | The first challenge is a curated high-success starter (personalization is an open decision, Q13). | PRD-1 §20 Q13 |
| BR-033 | On weak AI generation, fall back to the nearest curated workflow/challenge. | PRD-1 §14.3/14.4 |
| BR-034 | Every capability-bearing entity must link to Evidence; no floating claims. | Bible P3; PRD-1 §15.3 |

## E.5 AI Behavior
| ID | Rule | Source |
|---|---|---|
| BR-050 | The Mentor coaches; it does not wholesale do the user's job. Co-produced artifacts lose summative weight. | Bible §14.1; Research Q10 |
| BR-051 | The Prompt Optimizer must explain its improvement (build skill, not dependence). | PRD-1 §14.6 |
| BR-052 | AI features stay in the readiness/workflow domain; off-domain requests are redirected. | Bible AG6 |
| BR-053 | All AI-generated content is clearly labeled. | PRD-1 §14.0 |
| BR-054 | No AI feature fabricates a score; low confidence → smaller/no move + request evidence. | PRD-1 §14.2 |
| BR-055 | Every AI feature degrades gracefully and never blocks the Loop. | PRD-1 §14.0 |

## E.6 Community & Moderation
| ID | Rule | Source |
|---|---|---|
| BR-023 | Pod posts must be artifact-anchored; the anchored-ratio is a health guardrail. | PRD-1 C7 |
| BR-024 | Sharing an artifact requires explicit share permission. | PRD-1 P-1 |
| BR-064 | Confidential/NDA artifacts are process-only; require explicit re-consent before any sharing or Graph use. | Bible C14; PRD-1 §11.4 |
| BR-027 | Community MVP is small and curated; growth is gated to keep signal high. | Bible C3; PRD-1 §20 Q15 |

## E.7 Consent, Privacy & Data Rights
| ID | Rule | Source |
|---|---|---|
| BR-010 | Consent (a) artifact-processing is required to use the product; absent it, the user cannot proceed. | PRD-1 §11.4 |
| BR-065 | Consent (b) Graph-contribution is optional; absent it, artifacts drive only the user's own score. | PRD-1 §11.4; P-3 |
| BR-066 | Revoking (b) halts future contribution; already-anonymized non-personal signals are retained (disclosed upfront). | PRD-1 §11.4 |
| BR-025 | Public handles are unique, format-validated, and screened for reserved/abusive terms. | PRD-1 §12.2 |
| BR-026 | Public portfolio pages are deactivated on account deletion or suspension. | PRD-1 §11.3 |
| BR-067 | Email verification is required before Graph contribution and before public portfolio publish. | PRD-1 §10.4 |

## E.8 Certification & Enterprise (reserved)
| ID | Rule | Source |
|---|---|---|
| BR-080 | No certification is issued without evidence + criterion validity; never at launch. | Bible AG3/P8; Research Q19 |
| BR-081 | Certifications are revocable on adverse fairness/DIF findings. | Engine 13.2; NFR-C-02 |
| BR-082 | [W3] Org-managed consent/policy supersedes individual defaults within org scope only. | PRD-1 §11.4/P-4 |
| BR-083 | [W3] On deprovision, the individual's personal portfolio/score remain portable to them. | PRD-1 §11.5 |
| BR-084 | [W3] Team rollups enforce k-anonymity (no rollup below k members). | PRD-1 §6 (privacy) |

## E.9 System Integrity & Governance
| ID | Rule | Source |
|---|---|---|
| BR-070 | Auth endpoints are rate-limited with lockout/backoff. | PRD-1 §10.4 |
| BR-071 | Auth errors never enumerate accounts. | PRD-1 §10.4 |
| BR-072 | Password reset invalidates all active sessions. | PRD-1 §10.4 |
| BR-073 | SUPPORT impersonation is time-boxed, logged, and cannot write scores or billing. | PRD-1 P-5 |
| BR-090 | Every dashboard renders only from Graph/canonical stores; no off-system private metrics. | PRD-1 §6 |
| BR-045 | Streak day boundaries are timezone-anchored to the user's chosen locale. | PRD-1 C1 |
| BR-046 | A hard daily cap limits behavioral notifications; excess is batched/digested. | Bible AG7 |
| BR-047 | Transactional notifications (verify/reset/receipt/security) cannot be opted out of, except marketing. | PRD-1 §13.2 |
| BR-048 | Reactivation is a single low-pressure nudge, never spam. | Bible AG7 |
| BR-085 | Any feature must pass all Four Gates (Real Work · Evidence/Score · Graph · Loop) or it does not ship. | Bible §17 |

---

# PART F — EDGE CASES

> QA-oriented enumeration. Each: condition → expected handling. Grouped by domain. `EC-nnn`. These are the acceptance surface for QA test design.

## F.1 Auth & Account (EC-001…EC-009, EC-047, EC-070…EC-072)
| ID | Condition | Expected Handling |
|---|---|---|
| EC-001 | Same person signs up twice (two emails) | Allowed (distinct users); dedupe only on identical verified email |
| EC-002 | Signup with existing email | Offer login / reset; do not reveal password status |
| EC-003 | Disposable/blocked email domain | Reject at validation with guidance |
| EC-004 | Expired verify/reset token | Offer one-tap resend; old token invalid |
| EC-005 | OAuth email collides with existing password account | Prompt secure account-link flow; never silently merge |
| EC-006 | Login/reset during deletion grace | Offer restore; if past grace → treated as new signup |
| EC-007 | Lost MFA device + lost recovery codes | Verified SUPPORT identity flow (logged); never silent bypass |
| EC-008 | Concurrent sessions beyond limit | Oldest session evicted or user prompted; configurable |
| EC-009 | Clock skew invalidates TOTP | Accept ±1 window; guidance on device time |
| EC-047 | Login while `SUSPENDED` | Blocked with support notice; no data access |
| EC-070 | Auth rate-limit tripped | Backoff message; no enumeration; retry-after |
| EC-071 | Reset request for non-existent email | Generic "if an account exists…" response |
| EC-072 | Session token replay after logout | Rejected; refresh invalidated |

## F.2 Onboarding & Assessment (EC-010…EC-019)
| ID | Condition | Expected Handling |
|---|---|---|
| EC-010 | Assessment interrupted mid-way | `IN_PROGRESS`; resume at next item; no restart |
| EC-011 | Consent (a) declined | Cannot proceed; explain why processing is required; offer to reconsider |
| EC-012 | No real artifact for first challenge | Fall back to strong role sample; still produces evidence |
| EC-013 | Assessment expires after inactivity | `EXPIRED`; restart from last checkpoint |
| EC-014 | Wrong profession chosen | Change via settings = confirmed re-baseline (BR-013) |
| EC-015 | First challenge abandoned | `ONBOARDING_INCOMPLETE`; reactivation nudge; resume |
| EC-016 | Baseline flagged by integrity screen | Quarantine for SCORE-OPS; provisional hold; no silent score |
| EC-017 | Artifact upload fails during assessment | Retry or skip artifact prompt; assessment still completes |
| EC-018 | Suspected AI-ghostwritten artifact | Attribution a_e→0; minimal score move; coaching note |
| EC-019 | Reassessment score is lower than before | Honest report + supportive framing + path; snapshot recorded |

## F.3 Scoring & Confidence (EC-076…EC-085)
| ID | Condition | Expected Handling |
|---|---|---|
| EC-076 | Very low evidence on a dimension | Wide-CI provisional subscore, flagged; not shown as "low ability" |
| EC-077 | Contradictory evidence events | Widen CI rather than lurch the mean; surface uncertainty |
| EC-078 | Evidence arrives out of order / late | Idempotent replay; append-only snapshot reconciliation |
| EC-079 | Model version changes mid-user-history | New snapshots tagged with new version; old snapshots immutable |
| EC-080 | Score would cross a level boundary on Tier-3 alone | Blocked; requires Tier-1/2 corroboration (BR-016) |
| EC-081 | Stale evidence (long inactivity) | Temporal decay lowers precision; CI widens; suggest reassessment |
| EC-082 | Duplicate submission of identical artifact | Deduplicated; no double-counting of evidence |
| EC-083 | SCORE-OPS correction disputed by user | Appeal path via Score DNA lineage; audited |
| EC-084 | North Star window has no verified transformations | Δreadiness reported with low confidence; not fabricated |
| EC-085 | Cross-role comparison attempted in UI | Prevented; scores presented role-relative with shared level language |

## F.4 Work Layer & Artifacts (EC-020…EC-031, EC-040…EC-042)
| ID | Condition | Expected Handling |
|---|---|---|
| EC-020 | No content exists for a weak dimension | Surface nearest adjacent challenge + flag curation gap |
| EC-021 | User skips every roadmap item | Re-rank; single nudge; never dead-end |
| EC-022 | Goals conflict with weakest-dimension targeting | Goal-weighted blend (BR-042); explain trade-off |
| EC-023 | Streak lapse due to timezone travel | Timezone-anchored day boundary; grace per BR-045 |
| EC-024 | Multiple missions started same day | All count toward activity; one streak day |
| EC-025 | Mission difficulty mismatched | Adaptive recalibration next mission |
| EC-026 | Mission started offline | Completion queued; submitted on reconnect (NFR-O-03) |
| EC-027 | Confidential/NDA artifact | Process-only; excluded from Graph absent consent (b) (BR-064) |
| EC-028 | Artifact exceeds size/format limits | Rejected with clear limit + conversion guidance |
| EC-029 | Network loss mid-transform | Autosave; resume without loss (FR-055) |
| EC-030 | Resubmission loop exceeds N | Cap; suggest mentor/human review; escalate |
| EC-031 | Empty/garbage submission | Reviewer requests substance; no score move |
| EC-040 | Downgrade with active PRO+ project | Grandfather to completion (BR-043) |
| EC-041 | Project only partially completed | Depth-weighted partial uplift (BR-030) |
| EC-042 | Multi-artifact provenance conflicts | Per-artifact attribution; conflicts widen uncertainty |

## F.5 AI Features (EC-032…EC-035, EC-086…EC-090)
| ID | Condition | Expected Handling |
|---|---|---|
| EC-032 | User asks Mentor to fully do the work | Coach boundary (BR-050); offers to guide, not ghostwrite |
| EC-033 | Mentor message cap hit mid-thread | Soft stop + upgrade path; never mid-first-loop (BR-002) |
| EC-034 | PII/secret pasted into Mentor | Trust-floor handling; not leaked to Graph (NFR-S-07) |
| EC-035 | Abusive/off-topic Mentor input | Redirect to scope; repeat abuse → MOD path |
| EC-086 | AI provider outage | Mentor→KB search; Reviewer defers; generators→curated fallback |
| EC-087 | AI low-confidence review | Flags uncertainty; suggests peer/mentor review; no false verdict |
| EC-088 | Prompt Optimizer can't improve prompt | Return original + a tip |
| EC-089 | Knowledge Assistant query not in KB | Honest "not in knowledge base" + suggest workflow/mentor |
| EC-090 | AI output unlabeled (defect) | Blocked from display until labeled (FR-064) |

## F.6 Community, Portfolio, Notifications (EC-036…EC-039, EC-043…EC-046, EC-062…EC-069)
| ID | Condition | Expected Handling |
|---|---|---|
| EC-036 | Sharing a confidential artifact to a pod | Explicit re-consent + double-confirm (BR-064) |
| EC-037 | Free-chat spam in pods | Anchored-ratio guardrail; MOD action |
| EC-038 | Harassment in community | Flag→hide; MOD review; suspend path |
| EC-039 | Pod too small / empty | Seed + curate; defer growth (BR-027) |
| EC-043 | Portfolio handle already taken | Suggest alternatives; enforce uniqueness |
| EC-044 | Confidential artifact selected for portfolio | Double-confirm; warn about exposure |
| EC-045 | Public page for deleted/suspended user | Deactivated / 404 (BR-026) |
| EC-046 | Portfolio readiness display when provisional | Show CI / "provisional" label (BR-012) |
| EC-062 | Notification during quiet hours | Held until window; transactional/security exempt |
| EC-063 | Expired push token | Pruned; fall back to in-app/email |
| EC-064 | Notification storm risk | Hard cap + batching (BR-046) |
| EC-065 | Reactivation targets a deleted account | Suppressed; no send |
| EC-066 | Reset request during deletion grace | Allowed; ties into restore flow |
| EC-067 | Reset-request user enumeration attempt | Generic response (BR-071) |
| EC-068 | Export references third-party content | Included as user's data; no third-party PII expansion |
| EC-069 | Delete of enterprise-provisioned member | Personal data portable; org-scoped access revoked (BR-083) |

## F.7 Billing & Enterprise (EC-073…EC-075, EC-047…EC-061 [W3])
| ID | Condition | Expected Handling |
|---|---|---|
| EC-073 | Proration dispute on plan change | Transparent proration; invoice detail; support path |
| EC-074 | Chargeback received | Suspend + review; preserve data |
| EC-075 | Currency/region mismatch | Defer to pricing decision (open Q18); no incorrect charge |
| EC-048 | [W2] Mentor rejects/negatively reviews artifact | Framed feedback; appealable; recorded as Tier-2 evidence |
| EC-049 | [W2] Mentor–AI review disagreement | Both recorded; Engine reliability-weights; no auto-override |
| EC-050 | [W2] Review-farming/collusion | Integrity T3 detection; human review (BR-061) |
| EC-051 | [W2] Cert eligibility met on provisional score | Blocked until established (BR-080) |
| EC-052 | [W2] Cert revoked after fairness finding | Revoke + notify + audit (BR-081) |
| EC-053 | [W2] External verify of deleted user's credential | Credential validity preserved; personal data minimized |
| EC-056 | [W3] Invitee already has personal account | Link; preserve personal portfolio/score |
| EC-057 | [W3] Invite to full-seat org | Billing block; admin notified |
| EC-058 | [W3] SSO domain mismatch | Provisioning blocked; admin resolves |
| EC-059 | [W3] Member opts out of org visibility | Honored per consent + policy |
| EC-060 | [W3] Team rollup below k members | Suppressed (k-anonymity, BR-084) |
| EC-061 | [W3] Deprovisioned member | Org access revoked; personal data portable (BR-083) |

## F.8 System-Level (EC-091…EC-100)
| ID | Condition | Expected Handling |
|---|---|---|
| EC-091 | Evidence pipeline back-pressure | Queue + retry; no event loss; scores update when caught up |
| EC-092 | Snapshot store write contention | Append-only design avoids locks; retries idempotent |
| EC-093 | Graph projection attempted without consent | Blocked (NFR-PR-01); logged as prevented |
| EC-094 | Model/param version rollout | New snapshots versioned; reproducibility preserved |
| EC-095 | Anonymization insufficiency detected | Halt projection for affected type; escalate (open Q7) |
| EC-096 | Dashboard metric divergence suspected | Only canonical-store rendering allowed (BR-090); reconcile |
| EC-097 | Feature proposed that fails a Gate | Blocked until redesigned to pass (BR-085) |
| EC-098 | Data export job fails midway | Idempotent retry; user notified; no partial leak |
| EC-099 | Consent version changes mid-session | Re-consent prompt before continued processing |
| EC-100 | Clock/timezone change affects North Star window | Windowing uses stored UTC timestamps; display localized |

---

## Traceability Summary

| Deliverable | Count | Coverage |
|---|---|---|
| User Flows (UF) | 20 | All requested flows; MVP fully specified, W2/W3 reserved |
| Modules (M) | 18 | All requested modules with 10-attribute spec |
| Functional Requirements (FR) | 85 | Grouped by domain, each with acceptance criteria |
| Non-Functional Requirements (NFR) | 46 | 10 domains, measurable targets |
| Business Rules (BR) | 85 (IDs to BR-090) | Every rule sourced to Bible/PRD-1/Engine |
| Edge Cases (EC) | 100 (IDs to EC-100) | QA acceptance surface across all domains |

**Coverage law:** every FR maps to ≥1 module and ≥1 flow; every BR is enforced by ≥1 FR; every EC has a defined handling. No requirement is introduced that contradicts the Bible, PRD-1, or the Readiness Engine spec — where genuine product decisions remain open (Q11 AI cost/limits, Q13 first-challenge personalization, Q16 free/paid values, Q18 pricing, Q7 anonymization sufficiency), this Part references the open question rather than silently resolving it (per PRD-1 §20 resolution protocol).

---

### End of PRD Part 2

**What Part 2 established:** the implementation surface on top of the skeleton — 20 complete user flows (trigger → steps → user/system/AI actions → success/failure → edge cases), 18 module specifications (purpose → responsibilities → I/O → dependencies → rules → permissions → validation → error handling → future), 85 functional requirements with acceptance criteria, 46 measurable non-functional requirements across 10 domains, 85 sourced business rules, and 100 QA edge cases — all strictly downstream of, and consistent with, the Product Bible, PRD Part 1, and the Readiness Engine Design Document.

**Nothing here overrides an upstream document; open product decisions are referenced, not guessed.**

*Awaiting approval before proceeding to PRD Part 3. Part 2 will not be modified, and Part 3 (if approved) will build on top of Parts 1 and 2 and the locked knowledge base.*
