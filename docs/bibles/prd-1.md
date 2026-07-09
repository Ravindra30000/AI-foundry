# AI Foundry — Product Requirements Document (PRD)

### Part 1 of N · System Skeleton — Architecture, Surfaces, Roles, States & Data

> **Relationship to the Product Bible:** The Product Bible is the constitution (approved, immutable). This PRD is the implementation of that constitution. Every decision here is downstream of a Bible clause; where a decision is made, the governing Bible reference is cited (e.g., *Bible §16/C1*). **This PRD never overrides the Bible.** If a conflict is found, the Bible wins and this PRD is corrected.

> **What this document is:** an implementation spec. It tells engineers, designers, AI engineers, QA, and PMs *what exists, how it connects, what state it can be in, who can touch it, and what data underlies it* — in enough detail to build without re-asking product questions. It contains no UI mockups and no code, by instruction. State machines, entities, and flows are described textually.

> **What this Part covers:** the load-bearing skeleton — sitemap, information architecture, roles, permissions, every page, dashboards, navigation, onboarding, user states, auth, account lifecycle, settings, notifications, AI interaction contracts, conceptual data model, glossary, feature inventory, MVP boundary, version roadmap, and open questions. Later Parts specify each surface's detailed behavior, the Readiness Engine's algorithms, and the AI feature internals.

> **Scoping convention used throughout:** every surface, feature, role, and entity is tagged **[MVP]**, **[W2]** (Wave 2), **[W3]** (Wave 3), or **[W4]** (Wave 4), matching *Bible §9.4* sequencing. **MVP items are specified in full 7-attribute detail; later-wave items are enumerated and lightly specified so the architecture reserves space for them without over-building now (Bible §16/C12).**

---

## 0. Reading Guide & Conventions

- **Actor tags:** `PRO` (individual professional), `PRO+` (paid professional), `MENTOR` [W2], `ENT-MEMBER` [W3], `ENT-ADMIN` [W3], `ENT-OWNER` [W3], `VISITOR` (unauthenticated), plus internal actors (§3).
- **Role scope in MVP:** the three professions from *Bible §5/C1* — **PM**, **Developer (DEV)**, **Marketer (MKT)**. "Role" in the profession sense ≠ "role" in the permission sense; when ambiguous we say **profession** vs **account role**.
- **The Loop** (referenced constantly): assess → do real work with AI → get measured → see improvement → prove/share → repeat (*Bible §3.2*).
- **The Layers** (referenced constantly): L0 Identity · L1 Readiness Engine · L2 Work · L3 Intelligence · L4 Social · L5 Proof · L6 Enterprise · Graph substrate (*Bible §10*).
- **Page-spec template:** every page carries the seven required attributes — **Purpose · Target users · Inputs · Outputs · Primary CTA · Success metric · Future improvements.**
- **"Evidence" and "Artifact"** are used with their exact Bible §20 meanings and are the atoms of the system.

---

## 1. Complete Product Sitemap

The sitemap is organized by **zone**. A zone is a coarse access/context boundary, not a nav group. Five zones exist.

```
AI FOUNDRY — SITEMAP (v = MVP unless tagged)

ZONE A — PUBLIC (VISITOR, unauthenticated)
 ├─ / .................................. Landing (general)                     [MVP]
 ├─ /pm  /dev  /marketing .............. Role-specific landing pages           [MVP]
 ├─ /how-it-works ...................... Product explainer                     [MVP]
 ├─ /pricing ........................... Pricing                              [MVP]
 ├─ /readiness ......................... "What is AI Readiness" explainer      [MVP]
 ├─ /for-teams ......................... Enterprise marketing page             [W3]
 ├─ /mentors ........................... Become-a-mentor marketing page        [W2]
 ├─ /login ............................. Sign in                              [MVP]
 ├─ /signup ............................ Create account                        [MVP]
 ├─ /auth/reset ........................ Password reset request + confirm      [MVP]
 ├─ /auth/verify ....................... Email verification landing            [MVP]
 ├─ /auth/callback ..................... OAuth/SSO return handler              [MVP]
 ├─ /legal/privacy ..................... Privacy policy                        [MVP]
 ├─ /legal/terms ....................... Terms of service                      [MVP]
 ├─ /legal/dpa ......................... Data processing addendum              [W3]
 └─ /status ............................ System status (external)              [MVP]

ZONE B — ONBOARDING (authenticated, one-time linear funnel, Bible §11.1)
 └─ /onboarding
     ├─ /profession .................... Choose profession (PM/DEV/MKT)        [MVP]
     ├─ /profile ....................... Experience, current tools, goals      [MVP]
     ├─ /consent ....................... Data & artifact handling consent      [MVP]
     ├─ /assessment .................... Baseline assessment (multi-step)      [MVP]
     ├─ /score-reveal .................. First AI Readiness Score reveal       [MVP]
     ├─ /roadmap-intro ................. Personalized roadmap generated        [MVP]
     └─ /first-challenge ............... Guided first workflow challenge       [MVP]

ZONE C — CORE APP (authenticated, the Loop; PRO / PRO+)
 ├─ /today ............................. Daily hub / mission home              [MVP]
 ├─ /readiness ......................... Readiness dashboard (L1 surface)      [MVP]
 │   ├─ /readiness/history ............. Score history & trajectory           [MVP]
 │   ├─ /readiness/dimension/:id ....... Subscore deep-dive + evidence        [MVP]
 │   └─ /readiness/reassess ............ Trigger periodic reassessment        [MVP]
 ├─ /roadmap ........................... Personalized roadmap                  [MVP]
 ├─ /workflows ......................... Work Layer home (L2)                  [MVP]
 │   ├─ /workflows/challenges .......... Challenge catalog (curated set)       [MVP]
 │   ├─ /workflows/challenge/:id ....... Challenge workspace (artifact-centric)[MVP]
 │   ├─ /workflows/byow ................ Bring-Your-Own-Workflow builder       [MVP]
 │   ├─ /workflows/projects ............ Projects list                        [MVP]
 │   └─ /workflows/project/:id ......... Project workspace                     [MVP]
 ├─ /mentor ............................ AI Mentor (L3 daily driver)           [MVP]
 │   └─ /mentor/thread/:id ............. A grounded mentor conversation        [MVP]
 ├─ /review ............................ AI Project/Artifact Reviewer results  [MVP]
 ├─ /community ......................... Pods home (L4, light)                 [MVP]
 │   ├─ /community/pod/:id ............. A role/workflow pod                    [MVP]
 │   └─ /community/artifact/:id ........ Shared-artifact thread                [MVP]
 ├─ /portfolio ......................... Portfolio (L5, private view)          [MVP]
 │   └─ /p/:handle ..................... Public portfolio (shareable)          [MVP]
 ├─ /certifications .................... Earned/available certifications       [W2]
 ├─ /career ............................ Career graph & opportunities          [W4]
 ├─ /notifications ..................... Notification center                   [MVP]
 └─ /search ............................ Global search (workflows/artifacts)   [W2]

ZONE D — SETTINGS (authenticated, all account roles)
 └─ /settings
     ├─ /account ....................... Email, password, delete/export        [MVP]
     ├─ /profile ....................... Profession, tools, goals, handle      [MVP]
     ├─ /notifications ................. Channel & type preferences            [MVP]
     ├─ /privacy ....................... Consent, graph opt-in, data controls  [MVP]
     ├─ /integrations .................. Connected tools (GitHub/Jira/etc.)    [W2]
     ├─ /security ...................... Sessions, MFA, connected identities   [MVP]
     ├─ /billing ....................... Plan, payment, invoices               [MVP]
     └─ /mentor ........................ Mentor profile & payouts              [W2]

ZONE E — ENTERPRISE (authenticated, ENT-* roles)                             [W3]
 └─ /org/:orgId
     ├─ /dashboard ..................... Org AI-readiness overview             [W3]
     ├─ /teams ......................... Team readiness rollups                [W3]
     ├─ /members ....................... Member management & provisioning      [W3]
     ├─ /benchmarks .................... Cross-company benchmarking            [W3]
     ├─ /analytics ..................... Transformation & ROI analytics        [W3]
     ├─ /governance .................... AI usage policy & compliance          [W3]
     └─ /settings ...................... Org settings, SSO, billing            [W3]

ZONE F — INTERNAL (staff only; separate auth boundary)
 └─ /internal
     ├─ /curation ...................... Workflow/challenge authoring & QA     [MVP]
     ├─ /assessments ................... Assessment item bank management       [MVP]
     ├─ /moderation .................... Community & artifact moderation       [MVP*]
     ├─ /score-ops ..................... Score validity monitoring & tuning    [MVP]
     ├─ /support ....................... User support console                  [MVP]
     └─ /admin ......................... Superadmin (users, flags, config)     [MVP]
```
\* `/internal/moderation` exists in MVP but is lightweight since community is small and curated (*Bible §16/C3*).

### Sitemap rationale (first principles)
- **Zones map to access boundaries, not features**, so auth, routing, and data-isolation rules can be reasoned about per zone (Zone F has a hard separation from A–E; Zone E is org-scoped and invisible until Wave 3).
- **The Loop is physically visible in Zone C's top-level routes** (`/readiness` = measure, `/workflows` = do real work, `/mentor` = help, `/portfolio` = prove, `/today` = habit). This is a deliberate expression of *Bible §8.3* (the product answers three questions in order) so the URL structure itself teaches the mental model.
- **Later-wave zones are reserved but empty**, satisfying *Bible §10.3 law 1* (lower layers must not depend on higher) — the app must fully function with Zones E and W2/W4 routes dark.

---

## 2. Complete Information Architecture (IA)

IA defines how content and concepts are organized and related — independent of navigation or visual design. Three IA models coexist.

### 2.1 The conceptual IA (how objects relate)
The product's information is a graph, not a tree. The central object is the **Artifact**; everything connects through it.

```
                         ┌──────────────┐
                         │   PROFILE    │  (L0: identity, profession, goals)
                         └──────┬───────┘
                                │ owns
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
      ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
      │ READINESS    │  │  WORKFLOWS/  │  │  PORTFOLIO   │
      │ SCORE (L1)   │  │ CHALLENGES/  │  │  (L5)        │
      │ + subscores  │  │ PROJECTS(L2) │  │              │
      └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
             │ measured from   │ produces        │ curated from
             │                 ▼                 │
             │          ┌──────────────┐         │
             └──────────│   ARTIFACT   │─────────┘
                        │  (the atom)  │
                        └──────┬───────┘
                 generates     │      reviewed by / discussed in
          ┌───────────────┬────┴─────┬───────────────┐
          ▼               ▼          ▼               ▼
    ┌──────────┐   ┌──────────┐  ┌────────┐   ┌──────────┐
    │ EVIDENCE │   │ AI MENTOR│  │ REVIEW │   │   POD     │
    │ (feeds   │   │ THREAD   │  │ (L3)   │   │  THREAD   │
    │ score+   │   │ (L3)     │  │        │   │  (L4)     │
    │ graph)   │   └──────────┘  └────────┘   └──────────┘
    └────┬─────┘
         │ flows into
         ▼
  ┌────────────────────────────────────────┐
  │  READINESS & WORKFLOW GRAPH (substrate) │  (the moat; every object writes here)
  └────────────────────────────────────────┘
```

**Load-bearing IA rules:**
1. **Every user action ultimately resolves to an Artifact and its Evidence.** A challenge attempt produces an artifact; a mentor exchange annotates one; a portfolio curates them; a score is computed from their evidence. This enforces *Bible P3* (every interaction leaves evidence) at the schema level.
2. **The Graph is written by every object, read by recommendations and benchmarks.** No object may exist that never touches the Graph (*Bible §10.3 law 2*).
3. **The Readiness Score is the single source of truth for capability** (*Bible §10.3 law 3*); no other object computes a competing capability measure.

### 2.2 The navigational IA (how users move)
Distinct from the conceptual IA. Primary navigation (Zone C) is organized around **the three questions** (*Bible §8.3*), not around layers or features:

- **"Where do I stand?"** → `Readiness` (+ Roadmap)
- **"What do I do next, on my real work?"** → `Today`, `Workflows`, `Mentor`
- **"How do I prove it?"** → `Portfolio` (+ Certifications later)
- Plus **`Community`** as a cross-cutting amplifier.

### 2.3 The content/taxonomy IA (how workflows and challenges are classified)
Every Workflow/Challenge is tagged along stable facets so the catalog, recommendations, and graph share one taxonomy:
- **Profession** (PM / DEV / MKT) — single-select, required.
- **Workflow family** (e.g., PM: Discovery, PRD Authoring, Backlog & Roadmapping, Stakeholder Comms, Prioritization; DEV: Implementation, Code Review, Testing, Refactoring, Architecture, Debugging; MKT: Ideation, Briefing, Asset Production, Variant Testing, Analysis).
- **Readiness dimension(s)** it develops (maps to the 8 subscore dimensions, *Bible §20*).
- **Level band** it targets (L1–L5).
- **Depth** (trivial / standard / advanced) — feeds North Star weighting (*Bible §14.4*).
- **Input mode** (bring-your-own-work / guided-with-sample).

> **IA governance:** the taxonomy is owned centrally (Zone F `/internal/curation`) and versioned. Facet values are not free-text; they are controlled vocabularies so the Graph stays queryable. Adding a facet value is a curation action, not an engineering one.

---

## 3. Every User Role (Account Roles)

"Role" here means **permission identity**, distinct from profession. Roles are additive where noted (a user can hold multiple contexts, e.g., a PRO who is also a MENTOR).

| Role | Tag | Wave | Description | Primary zones |
|---|---|---|---|---|
| Visitor | `VISITOR` | MVP | Unauthenticated. Can view Zone A only. | A |
| Professional (Free) | `PRO` | MVP | Core individual user. Full Loop access with free-tier limits. | B, C, D |
| Professional (Paid) | `PRO+` | MVP | Same as PRO, paid limits/features removed. | B, C, D |
| Mentor / Creator | `MENTOR` | W2 | A PRO+ who authors workflows/paths and mentors; earns reputation & revenue. | + `/settings/mentor`, curation-lite |
| Enterprise Member | `ENT-MEMBER` | W3 | A professional whose account is provisioned by an org. | C, D (org-scoped), E (read-limited) |
| Enterprise Admin | `ENT-ADMIN` | W3 | Manages members, teams, policy for an org. | E (manage), C, D |
| Enterprise Owner | `ENT-OWNER` | W3 | Billing + org-level control; superset of admin. | E (all), billing |
| **Internal roles** | | | Staff, separate auth boundary (Zone F). | F |
| Curator | `CURATOR` | MVP | Authors/QAs workflows, challenges, taxonomy. | F/curation |
| Assessment Designer | `ASSESS` | MVP | Manages assessment item bank & scoring rubrics. | F/assessments |
| Moderator | `MOD` | MVP | Reviews flagged community/artifact content. | F/moderation |
| Score Ops | `SCORE-OPS` | MVP | Monitors score validity, tunes weights, runs validity tests. | F/score-ops |
| Support Agent | `SUPPORT` | MVP | Assists users; scoped impersonation for debugging. | F/support |
| Superadmin | `ADMIN` | MVP | Full system config, feature flags, user management. | F/admin |

### Role design notes (first principles)
- **The individual (PRO) is the only role that must be perfect in MVP** — Wave 1 is single-player (*Bible §9.4/C9*). MENTOR and ENT-* roles are architected but not built in MVP.
- **Internal roles are split by responsibility, not seniority**, because the credibility-critical functions (assessment design, score ops) must be independently governed from content curation (*Bible §3.4* — score integrity is the company). A CURATOR must not be able to alter scoring; an ASSESS must not be able to publish marketing.
- **`SCORE-OPS` is a first-class role from day one**, unusual for an MVP, because *Bible §15.4* makes score validity the top guardrail — someone must own it before scale.

---

## 4. Permissions

Permissions are **capability-based**, expressed as `(actor) → (verb) → (object) [scope/conditions]`. This section defines the canonical matrix; the auth system (§10) enforces it.

### 4.1 Core object permission matrix (MVP objects)

| Object | VISITOR | PRO | PRO+ | ENT-ADMIN (own org) | Internal |
|---|---|---|---|---|---|
| Public marketing/legal | read | read | read | read | read |
| Own Profile | — | read/write | read/write | read/write | SUPPORT: read; ADMIN: read/write |
| Other user Profile | — | public fields only | public fields only | org members: read | MOD/ADMIN: read |
| Own Readiness Score | — | read | read | read | SCORE-OPS: read/recompute; SUPPORT: read |
| Score *algorithm/weights* | — | — | — | — | SCORE-OPS: write; others: — |
| Own Artifact | — | CRUD | CRUD | CRUD | MOD: read (if flagged); ADMIN: read |
| Other Artifact | — | read if shared | read if shared | org: read if shared | MOD/ADMIN: read |
| Workflow/Challenge (published) | preview limited | read/attempt | read/attempt | read/attempt | CURATOR: CRUD |
| Workflow (draft/unpublished) | — | — | MENTOR[W2]: own only | — | CURATOR: CRUD |
| Assessment items | — | attempt (never see answers) | attempt | — | ASSESS: CRUD |
| Mentor thread (own) | — | read/write | read/write | read/write | SUPPORT: read (consented) |
| Pod / posts | — | read/post (joined) | read/post | read/post | MOD: moderate |
| Portfolio (own) | — | CRUD + publish | CRUD + publish | CRUD + publish | ADMIN: read |
| Public portfolio `/p/:handle` | read | read | read | read | read |
| Org readiness data | — | — | — | read/manage (own org) | ADMIN: read |
| Billing (own) | — | read/write | read/write | ENT-OWNER: org billing | ADMIN: read |
| Feature flags / config | — | — | — | — | ADMIN: write |

### 4.2 Permission principles
- **P-1 Least privilege:** every role gets the minimum needed. Notably, **no individual can ever read another user's raw artifacts unless explicitly shared** — confidential work is the norm (*Bible §16/C14*).
- **P-2 Score integrity isolation:** only `SCORE-OPS` can touch scoring logic; **no product, growth, or support action can inflate a score** (*Bible §2 P8*). Score changes are always evidence-derived, never manual, except a `SCORE-OPS` correction that is logged and audited.
- **P-3 Consent-gated data flow:** artifact contribution to the Graph requires an active consent record (§11.4). Absent consent, the artifact is usable *for that user's own score* but **excluded from cross-user Graph training**. This splits P3 (evidence for the user) from P7 (Graph) cleanly.
- **P-4 Org scoping:** ENT-* permissions never cross org boundaries; enterprise members' *individual* data visibility to admins is governed by consent + org policy, specified in the W3 Part.
- **P-5 Impersonation control:** `SUPPORT` impersonation is time-boxed, consented where possible, fully logged, and never grants score-write or billing-write.

### 4.3 Free vs Paid (PRO vs PRO+) gating [MVP]
Gating is by **volume and depth, never by locking the Loop** (*Bible P5* — the loop must be fully experienceable free, or activation dies). Proposed gates (values are placeholders pending the monetization Part):
- **Free (PRO):** full onboarding + baseline score; N challenges/month; daily missions; AI Mentor with a monthly message cap; 1 project; basic portfolio; community read + limited post.
- **Paid (PRO+):** unlimited challenges & projects; higher/unlimited Mentor usage; advanced reviews; full portfolio + custom public handle; reassessment on demand; priority in pods.
- **Hard rule:** the *first* complete loop (baseline → first challenge → score move → share) is always free and never rate-limited, protecting the Aha Moment (*Bible §11.2*).

---

## 5. Every Page (Full Specifications)

Each page uses the required template. **MVP pages are specified fully; [W2]/[W3]/[W4] pages are specified in reduced form** (Purpose + Target + CTA + note), to reserve architecture without over-building (*Bible §16/C12*). Pages are grouped by zone.

### 5.A ZONE A — Public

#### A1. `/` — Landing (general) [MVP]
- **Purpose:** Convert a cold visitor by communicating the category ("become measurably AI-ready in your real work," not "courses") and qualifying them into a profession. Kills the "is this another course site?" ambiguity (*Bible §11, journey step 1*).
- **Target users:** `VISITOR` across all three professions + curious others.
- **Inputs:** referral/UTM params; optional geo/role hints; A/B variant assignment.
- **Outputs:** click-through to role landing or `/signup`; captured intent (which profession CTA clicked) passed into signup.
- **Primary CTA:** "Find your AI Readiness" → routes to `/signup` (profession pre-selected if chosen).
- **Success metric:** visitor→signup conversion rate; secondary: role-CTA click rate.
- **Future improvements:** dynamic role detection; social proof from real readiness uplift stats once available; interactive mini-assessment teaser.

#### A2. `/pm`, `/dev`, `/marketing` — Role-specific landings [MVP]
- **Purpose:** Speak in each persona's language (Priya/Arjun/Meera, *Bible §5*), naming their specific five problems (*Bible §4*) and workflows, so the visitor feels "this is *for me*."
- **Target users:** `VISITOR` of that profession.
- **Inputs:** UTM/role hints; A/B variant.
- **Outputs:** signup with profession locked to page.
- **Primary CTA:** "Get my [PM/Dev/Marketer] AI Readiness Score" → `/signup`.
- **Success metric:** role-page→signup conversion; activation rate of users from each role page (leading indicator of ICP fit).
- **Future improvements:** role-specific testimonials; role-specific sample workflow preview.

#### A3. `/how-it-works` [MVP]
- **Purpose:** Explain the Loop and the "your work is the curriculum" model to reduce course-site confusion and set correct expectations pre-signup.
- **Target users:** `VISITOR` (higher-consideration).
- **Inputs:** none material.
- **Outputs:** click to signup; expectation-setting (reduces early churn).
- **Primary CTA:** "Start free."
- **Success metric:** assisted conversion; correlation of viewers with higher activation.
- **Future improvements:** short real-artifact before/after demo.

#### A4. `/pricing` [MVP]
- **Purpose:** Present PRO (free) vs PRO+ clearly; make the free loop obviously complete (protect activation).
- **Target users:** `VISITOR`, returning free users considering upgrade.
- **Inputs:** plan config; geo for currency [future].
- **Outputs:** signup or upgrade intent.
- **Primary CTA:** "Start free" (primary), "Go Pro" (secondary).
- **Success metric:** free-signup rate; visit→upgrade rate for logged-in.
- **Future improvements:** localized pricing (India-first per *Bible* market note); team/enterprise inquiry [W3].

#### A5. `/readiness` (public explainer) [MVP]
- **Purpose:** Define "AI Readiness" as a concept and seed the standard (*Bible P10*) publicly — the SEO/authority surface for the category.
- **Target users:** `VISITOR`, press, prospective enterprise/mentors.
- **Inputs:** none.
- **Outputs:** brand/category authority; signup.
- **Primary CTA:** "See your level."
- **Success metric:** organic traffic; branded search lift over time.
- **Future improvements:** publish anonymized readiness benchmarks once statistically sound.

#### A6. `/for-teams` [W3] — *Purpose:* enterprise lead capture. *CTA:* "Talk to us." *Note:* dark until Wave 3; no self-serve.
#### A7. `/mentors` [W2] — *Purpose:* recruit mentors/creators. *CTA:* "Apply to mentor." *Note:* dark until Wave 2.
#### A8. `/login` [MVP]
- **Purpose:** Authenticate returning users with minimum friction.
- **Target users:** all returning account roles.
- **Inputs:** email+password, or OAuth (Google/GitHub/Microsoft), or magic link; MFA challenge if enabled.
- **Outputs:** authenticated session; routing to correct post-login state (§9).
- **Primary CTA:** "Sign in."
- **Success metric:** login success rate; time-to-authenticated; MFA friction rate.
- **Future improvements:** passkeys; enterprise SSO auto-detect by email domain [W3].

#### A9. `/signup` [MVP]
- **Purpose:** Create an account with the *minimum* needed to begin onboarding; capture profession + intent early to personalize immediately.
- **Target users:** `VISITOR`.
- **Inputs:** email+password or OAuth; profession (pre-filled if from role page); UTM/referral.
- **Outputs:** unverified account; session; redirect into Zone B `/onboarding/profession` (or skip if profession known).
- **Primary CTA:** "Create account."
- **Success metric:** signup completion rate; signup→onboarding-start rate.
- **Future improvements:** progressive profiling (defer fields into onboarding); invite-code path [W2/W3].

#### A10–A13. `/auth/reset`, `/auth/verify`, `/auth/callback`, `/status` [MVP] — standard auth/utility surfaces; behavior in §10.
#### A14–A16. `/legal/*` [MVP/W3] — policy documents; `/legal/dpa` is W3.

### 5.B ZONE B — Onboarding (one-time funnel; optimize for time-to-first-value, *Bible §11.1*)

#### B1. `/onboarding/profession` [MVP]
- **Purpose:** Lock the user's profession so *everything* downstream is role-specific (*Bible P2/C1*). This single choice conditions assessment, roadmap, challenges, mentor grounding, and pod.
- **Target users:** newly signed-up `PRO`.
- **Inputs:** profession selection (PM/DEV/MKT); optional sub-role (e.g., backend vs frontend) for later personalization.
- **Outputs:** `Profile.profession` set; branches all subsequent onboarding config.
- **Primary CTA:** "Continue."
- **Success metric:** step completion rate; drop-off here (should be near-zero).
- **Future improvements:** more professions [W2+]; "not listed → waitlist" capture to prioritize next roles.

#### B2. `/onboarding/profile` [MVP]
- **Purpose:** Capture experience level, current AI tools, and goals — the inputs that personalize the roadmap and calibrate assessment difficulty. Directly serves J2 (*Bible §6.2*).
- **Target users:** `PRO`.
- **Inputs:** years of experience; seniority; current AI tools used; top 1–3 goals (e.g., "get promoted," "stop wasting time on X"); optional team context.
- **Outputs:** `Profile` enriched; assessment difficulty band pre-set; roadmap seed.
- **Primary CTA:** "Continue."
- **Success metric:** completion rate; % providing a concrete goal (goal quality predicts activation).
- **Future improvements:** infer tools from optional integration connect; adaptive question set.

#### B3. `/onboarding/consent` [MVP]
- **Purpose:** Obtain explicit, comprehensible consent for handling the user's real work artifacts and (separately) for contributing anonymized signals to the Graph. Non-negotiable trust floor (*Bible §16/C14*); also the legal basis for §11.4.
- **Target users:** `PRO`.
- **Inputs:** consent toggles — (a) process my artifacts to compute my score [required to proceed]; (b) contribute anonymized signals to improve the platform for everyone [optional, default per jurisdiction]; acceptance of privacy/terms.
- **Outputs:** `ConsentRecord`(s) with timestamp, version, scope; gates Graph contribution (P-3).
- **Primary CTA:** "I agree — continue."
- **Success metric:** consent completion; opt-in rate for (b) (Graph fuel, but never coerced).
- **Future improvements:** granular per-tool consent [W2]; enterprise-managed consent [W3].

#### B4. `/onboarding/assessment` [MVP]
- **Purpose:** Establish the baseline AI Readiness Score across the 8 dimensions via scenario-based items + at least one real-artifact prompt. This is the user's first "where do I stand?" answer (J1) and the anchor for all future uplift (the North Star's baseline).
- **Target users:** `PRO`.
- **Inputs:** responses to role-calibrated scenario items (tool selection, prompt critique, judgment scenarios); optionally, an uploaded real artifact for artifact-based signal; time-per-item behavioral signals.
- **Outputs:** raw responses → `AssessmentResponse`s → baseline `ReadinessScore` + `Subscore`s + `ReadinessSnapshot` (t=0).
- **Primary CTA:** "See my score" (appears on completion).
- **Success metric:** assessment completion rate (a core activation gate, §15 Bible); median completion time (target: single sitting, *Bible D5* — decomposed if too long).
- **Future improvements:** adaptive/CAT-style item selection to shorten; artifact-first assessment as tooling matures; integration-signal-based baseline [W2].

#### B5. `/onboarding/score-reveal` [MVP]
- **Purpose:** Deliver the first score as *clarity and motivation, not judgment* (*Bible §6.3, D9*) — convert diffuse "am I behind?" anxiety into a concrete, improvable number with a visible path. This is an emotional design surface as much as informational.
- **Target users:** `PRO`.
- **Inputs:** baseline score, subscores, level band; the user's stated goals (to frame the gap positively).
- **Outputs:** score internalized; motivation to proceed to roadmap; `event: score_revealed`.
- **Primary CTA:** "Build my roadmap."
- **Success metric:** score-reveal→roadmap continuation rate; qualitative sentiment (guardrail: reveal must not increase churn — *Bible §11.3*).
- **Future improvements:** personalized narrative reveal via AI; cohort context ("most PMs start here") once benchmarks are valid.

#### B6. `/onboarding/roadmap-intro` [MVP]
- **Purpose:** Turn the score into a concrete, sequenced plan of workflow challenges/missions — killing choice paralysis (J2, Problem: overwhelm). Establishes "I know exactly what to do next."
- **Target users:** `PRO`.
- **Inputs:** subscores (to target weakest/highest-leverage dimensions), goals, level.
- **Outputs:** generated `Roadmap` with ordered items; first challenge queued.
- **Primary CTA:** "Start my first challenge."
- **Success metric:** roadmap→first-challenge start rate.
- **Future improvements:** roadmap regeneration cadence; goal-linked milestones; mentor-authored roadmaps [W2].

#### B7. `/onboarding/first-challenge` [MVP]
- **Purpose:** Deliver the **Aha Moment** (*Bible §11.2*) — the user does a *real* piece of their work with AI, guided, and sees it get visibly better in one sitting. The single most important surface in the entire product for activation.
- **Target users:** `PRO`.
- **Inputs:** a curated, high-success-rate starter challenge for the profession; ideally the user's own artifact (bring-your-own), else a strong sample; AI Mentor assistance inline.
- **Outputs:** first `Artifact` (transformed); first `Evidence`; first post-baseline score micro-update; first streak day; `event: activated` if baseline+first-challenge both complete.
- **Primary CTA:** "See what improved" → shows the before/after + score movement.
- **Success metric:** **activation rate** (baseline + first challenge completed) — the #1 pre-PMF metric (*Bible §15.2*); time-to-Aha.
- **Future improvements:** personalized first-challenge selection; guaranteed-win scaffolding by role; celebratory share prompt.

### 5.C ZONE C — Core App (the Loop)

#### C1. `/today` — Daily Hub [MVP]
- **Purpose:** The habit surface (*Bible §11.2 Habit Moment*, Duolingo pillar §3.1). Presents *one* obvious next action daily — today's mission — plus streak, and a compact view of readiness momentum. Drives frequency, the core mechanism of transformation.
- **Target users:** `PRO`, `PRO+`, `ENT-MEMBER` (daily returning).
- **Inputs:** roadmap state; streak state; time since last session; queued mission from Challenge Generator; unfinished items.
- **Outputs:** started mission/challenge; streak continuation; `event: daily_active`.
- **Primary CTA:** "Start today's mission" (a single 5–15 min unit, *Bible D5/D8*).
- **Success metric:** DAU-of-activated; streak length distribution; daily-mission completion rate (engagement primary, *Bible §15.1*).
- **Future improvements:** smart timing of mission surfacing; adaptive mission difficulty; "resume where you left off."

#### C2. `/readiness` — Readiness Dashboard [MVP]
- **Purpose:** Answer "where do I stand?" persistently and honestly (*Bible D1/D9*). Shows current score, level, 8 subscores, trajectory, and the evidence behind them (*Bible D7* — earned, one tap to evidence).
- **Target users:** `PRO`, `PRO+`, `ENT-MEMBER`.
- **Inputs:** current `ReadinessScore`, `Subscore`s, `ReadinessSnapshot` history, linked evidence.
- **Outputs:** understanding of standing + gaps; navigation to targeted challenges; `event: readiness_viewed`.
- **Primary CTA:** "Improve my weakest area" → routes to a targeted challenge for the lowest-leverage subscore.
- **Success metric:** view→targeted-action conversion; correlation of frequent viewers with higher uplift.
- **Future improvements:** predictive "reach L3 by [date] if you keep this pace"; peer/benchmark context [W2].

#### C2a. `/readiness/history` [MVP]
- **Purpose:** Show readiness as a *story over time* (*Bible D10*) — trajectory, not a point — reinforcing progress and the North Star (Δ over time).
- **Target users:** `PRO`, `PRO+`.
- **Inputs:** `ReadinessSnapshot` series; events that caused each change.
- **Outputs:** felt progress; motivation.
- **Primary CTA:** "Keep the streak going" → `/today`.
- **Success metric:** engagement; retention correlation.
- **Future improvements:** annotate inflection points with the artifact that caused them.

#### C2b. `/readiness/dimension/:id` [MVP]
- **Purpose:** Deep-dive one of the 8 dimensions: what it means, current subscore, the evidence, and the exact next challenges to raise it. Converts a weak number into an actionable plan.
- **Target users:** `PRO`, `PRO+`.
- **Inputs:** dimension definition; user's subscore + evidence; recommended challenges.
- **Outputs:** targeted challenge start.
- **Primary CTA:** "Do a challenge for this."
- **Success metric:** dimension-view→challenge rate; subscore uplift for viewers.
- **Future improvements:** dimension-specific mentor tips; skill-graph neighbors.

#### C2c. `/readiness/reassess` [MVP]
- **Purpose:** Let the user trigger a deeper periodic reassessment (*Bible* scoring "periodic reassessments") to re-baseline honestly.
- **Target users:** `PRO` (limited cadence), `PRO+` (on demand).
- **Inputs:** eligibility (cadence/plan); fresh assessment items.
- **Outputs:** updated score; new snapshot.
- **Primary CTA:** "Start reassessment."
- **Success metric:** reassessment completion; score-validity stability across reassessments.
- **Future improvements:** auto-suggested reassessment when behavioral signals diverge from score.

#### C3. `/roadmap` [MVP]
- **Purpose:** The living plan (J2). Ordered sequence of challenges/missions/projects targeting the user's gaps and goals; adjusts as the score moves.
- **Target users:** `PRO`, `PRO+`, `ENT-MEMBER`.
- **Inputs:** subscores, goals, completed items, new recommendations from the engine.
- **Outputs:** next actions; sense of direction.
- **Primary CTA:** "Continue roadmap" → next item.
- **Success metric:** roadmap adherence (% of recommended items started); completion depth.
- **Future improvements:** multiple parallel tracks; goal-deadline pacing; manager-assigned items [W3].

#### C4. `/workflows` — Work Layer Home [MVP]
- **Purpose:** The hub for doing real work (L2). Entry to challenge catalog, BYOW builder, and projects. This is where transformation physically happens (*Bible §10.2 L2*).
- **Target users:** `PRO`, `PRO+`, `ENT-MEMBER`.
- **Inputs:** available workflows for profession; user progress; recommendations.
- **Outputs:** navigation into a challenge/project.
- **Primary CTA:** "Transform a workflow."
- **Success metric:** workflows started per user per week (engagement engine).
- **Future improvements:** search & filter [W2]; community-sourced workflows [W2].

#### C4a. `/workflows/challenges` — Challenge Catalog [MVP]
- **Purpose:** Browse the curated 5–10 killer challenges per role (*Bible §16/C3*), tagged by workflow family, dimension, level, depth.
- **Target users:** `PRO`, `PRO+`.
- **Inputs:** taxonomy-tagged published challenges; user level/subscores for sorting.
- **Outputs:** selected challenge.
- **Primary CTA:** "Start challenge."
- **Success metric:** catalog→start rate; distribution across workflow families (coverage).
- **Future improvements:** personalized ranking; difficulty adaptivity; larger library via creators [W2].

#### C4b. `/workflows/challenge/:id` — Challenge Workspace [MVP] ★ *core surface*
- **Purpose:** Where a single workflow is redesigned with AI on the user's real artifact. The artifact is the hero (*Bible D4*); the Mentor is inline; completion produces evidence and a score update. This plus `/today` and `/mentor` are the beating heart of the Loop.
- **Target users:** `PRO`, `PRO+`, `ENT-MEMBER`.
- **Inputs:** challenge definition & rubric; user's artifact (uploaded/pasted/created) or sample; inline AI Mentor; optional Prompt Optimizer.
- **Outputs:** transformed `Artifact`; `Evidence` (before/after, process signals); `Review` (AI); `Subscore`/score update; `WorkflowTransformation` record (feeds North Star weighting); optional share-to-pod.
- **Primary CTA:** "Submit for review" → then "See what improved."
- **Success metric:** challenge completion rate; measured before/after improvement; resulting readiness uplift; % that generate a durable artifact (*Bible P3*).
- **Future improvements:** in-tool integrations (edit real Jira/GitHub artifact in place) [W2]; live simulation [W3]; peer review option.

#### C4c. `/workflows/byow` — Bring-Your-Own-Workflow Builder [MVP]
- **Purpose:** Let advanced users bring a workflow *not* in the catalog and get it AI-transformed and scored — the fullest expression of "your work is the curriculum" (*Bible P2*) and a Graph-enrichment engine.
- **Target users:** `PRO+` primarily (advanced); `PRO` limited.
- **Inputs:** user-described workflow steps; their artifact; goals; Mentor + Workflow Generator assistance.
- **Outputs:** a custom transformed workflow; artifact + evidence; candidate workflow for the Graph (and, later, for community/creator publishing).
- **Primary CTA:** "Transform my workflow."
- **Success metric:** BYOW completion; quality of generated workflows (curator/Graph acceptance rate); uplift.
- **Future improvements:** promote high-quality BYOW into the public catalog with attribution [W2]; templatize.

#### C4d. `/workflows/projects` + C4e. `/workflows/project/:id` — Projects [MVP]
- **Purpose:** A larger, multi-session real-work effort (vs. a single challenge) — e.g., "ship an AI-assisted feature," "run an AI-built campaign." Produces portfolio-grade artifacts and deeper transformation.
- **Target users:** `PRO` (1 project, gated), `PRO+` (unlimited).
- **Inputs:** project template or custom scope; multiple artifacts; Mentor + Reviewer over time.
- **Outputs:** a project record with artifacts, evidence, reviews; substantial readiness uplift; strong portfolio piece.
- **Primary CTA:** "Continue project" / "Start a project."
- **Success metric:** project completion rate; portfolio inclusion rate; uplift per project (depth).
- **Future improvements:** collaborative projects [W2]; enterprise-assigned projects [W3].

#### C5. `/mentor` + C5a. `/mentor/thread/:id` — AI Mentor [MVP] ★ *core surface*
- **Purpose:** The always-on, readiness-and-workflow-specialized assistant grounded in the user's work and the Graph (*Bible §20, AG6*). The daily-driver of L3; reduces friction in the Loop (D6). **Not a general chatbot** — specialized, grounded, and oriented toward moving readiness.
- **Target users:** `PRO` (capped), `PRO+` (higher/unlimited), `ENT-MEMBER`.
- **Inputs:** user message; grounding context (active artifact, profile, subscores, roadmap, relevant Graph workflows, knowledge base); conversation history.
- **Outputs:** contextual guidance/feedback/critique; suggested next action or challenge; annotations on the artifact; `MentorMessage`s; behavioral signal into score/graph.
- **Primary CTA:** "Ask the Mentor" (context-aware; often pre-filled with the current task).
- **Success metric:** mentor interactions/week (engagement); % of exchanges that lead to a completed action (usefulness, not just chat); uplift correlation.
- **Future improvements:** proactive mentor nudges; voice; deep tool grounding [W2]; agentic actions [W3].

#### C6. `/review` — Reviewer Results [MVP]
- **Purpose:** Surface AI Project/Artifact Reviewer output — is the AI-enhanced work actually good/compliant? (J5). Turns "I did it" into "I did it *well*," which is what moves the honest score (*Bible P4*).
- **Target users:** `PRO`, `PRO+`, `ENT-MEMBER`.
- **Inputs:** artifact + rubric + (later) governance checks.
- **Outputs:** structured, actionable feedback; score impact; improvement suggestions.
- **Primary CTA:** "Apply feedback & resubmit."
- **Success metric:** feedback→resubmission rate; quality delta after feedback.
- **Future improvements:** rubric transparency; governance/compliance checks [W3]; peer + AI blended review.

#### C7. `/community` + C7a. `/community/pod/:id` + C7b. `/community/artifact/:id` — Pods [MVP, light]
- **Purpose:** Role/workflow-anchored pods (*Bible §20, AG2*) — peers, benchmarks, feedback on real artifacts (Problem 5). Kept small and curated in MVP (*Bible §16/C3*); fused to the Graph so it's defensible (*Bible §13.2*), never generic chat.
- **Target users:** `PRO` (read + limited post), `PRO+` (full).
- **Inputs:** pod membership (by profession/workflow); shared artifacts (with permission); posts anchored to artifacts.
- **Outputs:** feedback; reused workflows; reputation signals; belonging (Identity Moment support).
- **Primary CTA:** "Share an artifact" / "Give feedback."
- **Success metric:** % of users who share or review an artifact; artifact-anchored (not free-chat) post ratio (health guardrail).
- **Future improvements:** mentor presence [W2]; reputation system [W2]; AI summarization/moderation at scale.

#### C8. `/portfolio` + C8a. `/p/:handle` — Portfolio [MVP] ★ *proof surface*
- **Purpose:** Aggregate AI-transformed artifacts + readiness history into a proof object and professional identity (*Bible §11.2 Identity Moment, P4/P8*). The private editor (`/portfolio`) and the public, shareable page (`/p/:handle`) that solves the Proof Problem.
- **Target users:** `PRO`, `PRO+`; public page viewable by anyone incl. recruiters.
- **Inputs:** user's artifacts, evidence, readiness level/history; selection & privacy controls.
- **Outputs:** curated public portfolio; shareable URL; the artifact users show a manager/recruiter.
- **Primary CTA (private):** "Publish my portfolio"; **(public):** "Share."
- **Success metric:** portfolio publish rate; public-page shares/views; use in career events (self-reported/tracked) — the Identity Moment proxy.
- **Future improvements:** custom domains; verified-evidence badges; recruiter view [W4]; export to LinkedIn/résumé.

#### C9. `/certifications` [W2] — *Purpose:* earned, evidence-backed role certifications (*Bible AG3/P8*). *CTA:* "Claim certification." *Note:* not MVP; must never issue without evidence.
#### C10. `/career` [W4] — *Purpose:* career graph, opportunities, hiring. *CTA:* "Explore roles." *Note:* Wave 4 standard.
#### C11. `/notifications` — Notification Center [MVP] — see §13.
#### C12. `/search` [W2] — *Purpose:* find workflows/artifacts/pods. *Note:* deferred until catalog/graph large enough to warrant.

### 5.D ZONE D — Settings (see §12 for field-level detail)
Pages: `/settings/account`, `/profile`, `/notifications`, `/privacy`, `/integrations`[W2], `/security`, `/billing`, `/mentor`[W2]. Each is specified in §12.

### 5.E ZONE E — Enterprise [W3]
Pages (`/org/:orgId/*`) are enumerated in §1 and specified in the Wave-3 PRD Part. All carry the same 7-attribute template when built. **Not MVP.**

### 5.F ZONE F — Internal
Specified in §3 (roles) and later ops PRD Part. MVP-live: curation, assessments, moderation (light), score-ops, support, admin.

---

## 6. Every Dashboard

A "dashboard" = a surface whose primary job is *sense-making from aggregated data*, distinct from action surfaces. Enumerated with owner, data sources, and the decision each supports.

| # | Dashboard | Wave | Owner/Viewer | Aggregates | Decision it supports |
|---|---|---|---|---|---|
| DB1 | **Personal Readiness Dashboard** (`/readiness`) | MVP | PRO | score, 8 subscores, level, evidence | "Where do I stand & what to improve?" |
| DB2 | **Readiness Trajectory** (`/readiness/history`) | MVP | PRO | snapshot time series | "Am I improving? How fast?" |
| DB3 | **Roadmap Progress** (within `/roadmap`) | MVP | PRO | items done/queued, adherence | "What's next & am I on pace?" |
| DB4 | **Today/Streak** (`/today`) | MVP | PRO | streak, missions, momentum | "What do I do right now?" |
| DB5 | **Portfolio Analytics** (private, in `/portfolio`) | MVP-lite | PRO | artifact count, views, level shown | "Is my proof compelling?" |
| DB6 | **Score Validity Console** (`/internal/score-ops`) | MVP | SCORE-OPS | score↔outcome correlations, drift, distributions | "Is the score honest & stable?" (*Bible §15.4*) |
| DB7 | **Curation Health** (`/internal/curation`) | MVP | CURATOR | challenge coverage, completion, quality flags | "Where are content gaps/weak challenges?" |
| DB8 | **Assessment Item Analytics** (`/internal/assessments`) | MVP | ASSESS | item difficulty/discrimination, drop-off | "Which items are broken?" |
| DB9 | **Activation/Funnel Console** (`/internal/admin`) | MVP | ADMIN/PM | onboarding funnel, activation, retention cohorts | "Where do users drop; is PMF near?" |
| DB10 | **Mentor Reputation** (`/settings/mentor`) | W2 | MENTOR | mentee uplift attributed, workflow adoption, earnings | "Am I helping & earning?" |
| DB11 | **Org Readiness Overview** (`/org/:id/dashboard`) | W3 | ENT-ADMIN | team scores, distribution, at-risk groups | "How AI-ready is my org?" |
| DB12 | **Benchmarking** (`/org/:id/benchmarks`) | W3 | ENT-ADMIN | cross-company/sector comparisons | "How do we compare?" |
| DB13 | **Transformation/ROI Analytics** (`/org/:id/analytics`) | W3 | ENT-ADMIN/OWNER | uplift vs. investment, workflow adoption, time saved | "Is our AI spend working?" (Attribution Void, *Bible §4.1*) |
| DB14 | **Governance** (`/org/:id/governance`) | W3 | ENT-ADMIN | policy adherence, AI-usage compliance | "Are we using AI responsibly?" |

**Dashboard design law:** every dashboard renders *only* from the Graph/canonical stores; no dashboard computes a private metric off-system (keeps a single source of truth and prevents metric divergence). DB6 (Score Validity) is the most important dashboard in the company pre-scale (*Bible §3.4/§15.4*).

---

## 7. Navigation Hierarchy

### 7.1 Primary navigation — Zone C (individual app) [MVP]
Ordered to express the three questions (*Bible §8.3*), with the habit surface first:

```
[ AI Foundry logo → /today ]
1. Today          (/today)         — habit / next action
2. Readiness      (/readiness)     — where I stand (+ Roadmap sub-entry)
3. Workflows      (/workflows)     — do real work (challenges, BYOW, projects)
4. Mentor         (/mentor)        — help, in-flow
5. Community      (/community)     — peers & feedback
6. Portfolio      (/portfolio)     — prove it

[ Avatar menu ]
   • Profile (/p/:handle preview)
   • Settings (/settings/*)
   • Notifications (/notifications)
   • Upgrade (if PRO) / Manage plan (if PRO+)
   • Switch to Org (if ENT) [W3] · Mentor Studio (if MENTOR) [W2]
   • Sign out
```

### 7.2 Contextual / secondary navigation
- **Roadmap** is reachable from Readiness and from Today's "next" CTA; it is a companion to Readiness, not a top-level peer, to avoid nav bloat (*Bible D8* — one clear path).
- **Review** (`/review`) is entered contextually from a challenge/project submission, not a nav item.
- **Mentor** is *also* omnipresent as an inline panel within challenge/project workspaces (not only its own page) — reflecting *Bible P9* (live where the work lives).

### 7.3 Navigation for other roles
- **MENTOR [W2]:** adds "Mentor Studio" (authoring, mentee threads, reputation, payouts) via avatar menu; does not clutter the core nav.
- **ENT-* [W3]:** an "Org" context switcher; org surfaces live under `/org/:id/*`, separate from the individual app so an enterprise member still has their personal Loop intact (*Bible §10.3 law 1*).
- **Internal [Zone F]:** entirely separate nav shell; never mixed with product nav.

### 7.4 Navigation principles (from Bible)
- **Max 6 primary items** — overwhelm reduction (*Bible D8*).
- **The score is reachable from everywhere** (persistent readiness indicator in the top bar, *Bible D1*) — not a nav item you must hunt for; it's ambient.
- **No dead ends** (*Bible D2*): every surface offers a next action back into the Loop.
- **Progressive disclosure:** advanced surfaces (BYOW, reassess, projects) are nested, not top-level, so new users see a simple path first.

---

## 8. User Onboarding

Onboarding is the **one-time linear funnel** (*Bible §11.1*), optimized ruthlessly for **time-to-first-value = reaching the Aha Moment** (*Bible §11.2*). Full step list = Zone B (§5.B). Here we specify the *flow logic, gates, and failure handling*.

### 8.1 Onboarding flow (happy path)
```
signup ──▶ profession ──▶ profile ──▶ consent ──▶ assessment
   ──▶ score-reveal ──▶ roadmap-intro ──▶ first-challenge ──▶ [ACTIVATED] ──▶ /today
```

### 8.2 Gates & branching
- **Profession is mandatory and first** — nothing personalizes without it (*Bible P2*).
- **Consent (artifact processing) is mandatory to proceed**; Graph-contribution consent is optional (P-3). A user who declines Graph consent still onboards fully.
- **Assessment is mandatory** to produce a baseline (the North Star anchor). If abandoned, user is in state `ONBOARDING_INCOMPLETE` and re-entered at the assessment on return.
- **First challenge is the activation gate.** `event: activated` fires only when baseline **and** first challenge are complete (*Bible §15.1* activation definition).

### 8.3 Resumability & drop-off handling
- Onboarding is **fully resumable**; each step commits its output so a user returning after drop-off resumes at the exact next step, never restarts (reduces funnel leak).
- If a user abandons before activation, they enter the **reactivation** notification track (§13) with a single, low-pressure nudge to finish (never spammy — *Bible AG7*).

### 8.4 Onboarding variants (reserved)
- **From role landing page:** profession pre-locked, skipping B1.
- **Invite-based [W2/W3]:** invited by mentor/org; consent + org policy pre-attached.
- **Integration-first [W2]:** connect GitHub/Jira first to seed baseline from real behavior (shortens assessment).

### 8.5 Onboarding success definition
- **Primary:** activation rate (signups reaching Aha).
- **Secondary:** median time-to-Aha (target: completable in one session, *Bible D5*); step-level drop-off (each step monitored; any step >X% drop is a defect).

### 8.6 Anti-patterns forbidden in onboarding (from Bible)
- No long video intro (AG1). No feature tour that delays first real work. No forced community join. No score presented as judgment/shame (*Bible §6.3*). No paywall before the first complete loop (§4.3).

---

## 9. User States

The product is a **state machine**. This section defines the canonical state sets. Each object's state governs available actions, permissions, and notifications. (Detailed transition tables per object live in later Parts; here we define the states and top-level transitions.)

### 9.1 Account lifecycle states (the primary FSM)
```
VISITOR
  └─(signup)─▶ UNVERIFIED ──(verify email)──▶ REGISTERED
                                                 │
                                    (start onboarding)
                                                 ▼
                                        ONBOARDING_INCOMPLETE
                                                 │
                                (baseline + first challenge)
                                                 ▼
                                            ACTIVATED
                                                 │
                          ┌──────────────────────┼───────────────────────┐
                          ▼                       ▼                       ▼
                       ACTIVE ───(no activity N days)──▶ DORMANT ──(reengage)──▶ ACTIVE
                          │                                                    
                 (no activity M months)                                        
                          ▼                                                    
                       CHURNED ──(return)──▶ REACTIVATED ──▶ ACTIVE           
                                                                              
   Any state ──(user deletes)──▶ DELETION_REQUESTED ──(grace)──▶ DELETED     
   Any state ──(admin action)──▶ SUSPENDED ──(resolve)──▶ prior state        
```
- **Thresholds** (N days, M months, grace period) are config-driven, owned by growth/PM, monitored via DB9.
- **ACTIVATED is the pivotal state** — pre-activation, the user is a trial; post-activation, they are a real user (metrics, notifications, and monetization treat these differently).

### 9.2 Plan/entitlement states (orthogonal to lifecycle)
`FREE (PRO)` ⇄ `PAID (PRO+)` ⇄ `PAST_DUE` ⇄ `CANCELED` ⇄ `EXPIRED (→ back to FREE)`. Billing FSM detailed in the monetization Part; entitlements resolve to feature gates (§4.3).

### 9.3 Object states (core objects; enumerated, transitions later)
- **Artifact:** `DRAFT → IN_PROGRESS → SUBMITTED → REVIEWED → (REVISED)* → FINALIZED → (SHARED / IN_PORTFOLIO)`; plus `ARCHIVED`, `DELETED`.
- **Challenge attempt:** `NOT_STARTED → IN_PROGRESS → SUBMITTED → SCORED → COMPLETED` (or `ABANDONED`).
- **Project:** `PLANNED → ACTIVE → COMPLETED / ABANDONED`.
- **Roadmap item:** `QUEUED → ACTIVE → DONE / SKIPPED`.
- **Readiness score:** always current; each change writes an immutable `ReadinessSnapshot` (append-only, never overwritten — required for uplift/North Star and for audit, *Bible §14*).
- **Assessment:** `NOT_STARTED → IN_PROGRESS → COMPLETED → (EXPIRED)`.
- **Mentor thread:** `OPEN → (IDLE) → ARCHIVED`.
- **Pod post/thread:** `VISIBLE → FLAGGED → (HIDDEN / RESTORED)`.
- **Consent record:** `GRANTED ⇄ REVOKED` (append-only history; revocation halts future Graph contribution but does not retroactively destroy the user's own score inputs — clarified in §11.4).

### 9.4 Why states are specified now (first principles)
Notifications (§13), permissions (§4), analytics (§15 Bible), and AI grounding (§14) all key off states. Defining the state vocabulary in Part 1 lets every later Part reference a shared FSM instead of inventing local states — preventing the "same concept, three definitions" drift the Bible warns against.

---

## 10. Authentication

### 10.1 Supported methods [MVP]
- **Email + password** (with verification).
- **OAuth / social:** Google, GitHub (dev-friendly), Microsoft (PM/marketer-friendly).
- **Magic link** (passwordless email) — reduces friction, aids activation.
- **MFA (TOTP)** — optional for individuals, enforceable for internal/enterprise.
- **Enterprise SSO (SAML/OIDC)** — **[W3]**, not MVP.
- **Passkeys** — [future], reserved.

### 10.2 Session & token model (conceptual)
- Short-lived access token + longer-lived refresh token; sessions listed and revocable in `/settings/security`.
- Session binding to device/user-agent for the security surface; suspicious-login detection [future].
- **Internal (Zone F) auth is a hard-separate boundary** — different identity provider/policy, mandatory MFA, no shared session with the product app.

### 10.3 Authorization
- Every request authorized against the §4 capability matrix. Authorization is **object-scoped** (can this actor do this verb on *this specific* object?), not merely role-scoped, because artifact privacy (P-1) is per-object.
- **Score-write is a privileged, system-only path** (never reachable from a user-facing token; only the Readiness Engine and SCORE-OPS tooling can write scores) — enforcing *Bible P8* at the auth layer.

### 10.4 Auth-adjacent requirements
- Email verification required before Graph contribution and before public portfolio publish (anti-abuse).
- Rate limiting on auth endpoints; lockout/backoff on repeated failures.
- Account recovery flows (`/auth/reset`) with secure token expiry.
- **Consent capture (§11.4) is bound to the auth identity** so consent is provable per user, per version.

### 10.5 First-principles note
Auth choices are subordinate to two Bible constraints: **frictionless activation** (magic link, OAuth to reach Aha fast) and **trust floor** (verification, MFA option, object-scoped authz for confidential artifacts, C14). We optimize the tension between the two: *lowest friction that preserves the trust required for users to share real work.*

---

## 11. Account Lifecycle

Covers creation → operation → offboarding, including the data-rights flows the trust floor demands.

### 11.1 Creation
Signup (§A9) → UNVERIFIED → email verify → REGISTERED → onboarding. Minimal data at creation; progressive profiling in onboarding.

### 11.2 Operation
Normal states per §9.1. Plan changes per §9.2. Profile/settings mutations per §12. The user accrues artifacts, evidence, scores, and portfolio over time — their durable identity (*Bible §10.2 L0*).

### 11.3 Offboarding — export & deletion (GDPR/DPDP-grade) [MVP]
- **Data export:** user can export all their data (profile, artifacts, scores, history) in a portable format from `/settings/account`. Required by trust floor (C14) and jurisdiction.
- **Account deletion:** `DELETION_REQUESTED → grace period (reversible) → DELETED`. On delete: user-identifiable data is removed/anonymized; **the user's contributions already anonymized into the Graph remain** (they are no longer personal data) — this boundary is defined in §11.4 and must be clearly disclosed at consent.
- **Suspension:** admin/moderation can `SUSPEND` (abuse), reversible; distinct from deletion.

### 11.4 Consent & the Graph boundary (critical, first-principles)
This is the most legally- and ethically-load-bearing mechanic in the product, so it is specified precisely:
- **Two independent consents:** (a) *process my artifacts to compute my score* — required to use the product; (b) *contribute anonymized signals to the shared Graph* — optional (P-3, *Bible P7 vs P3*).
- **Consent (a) absent → user cannot proceed** (we cannot score without processing).
- **Consent (b) absent → the user's artifacts drive only their own score**, never cross-user training/benchmarks.
- **Revocation of (b):** halts *future* contribution; already-anonymized, aggregated signals that are no longer personally identifiable are retained (disclosed upfront). Personally-identifiable artifacts are always deletable via §11.3.
- **Enterprise [W3]:** org-managed consent and data-processing terms supersede individual defaults within org scope, governed by the DPA.
- **Versioning:** every consent is versioned; material policy changes require re-consent.

### 11.5 Enterprise member lifecycle [W3]
Invite → provision (SSO) → member → (role change) → deprovision. On deprovision, the individual's *personal* portfolio/score persists with them (portability is a feature and a moat — *Bible* "career identity"), while org-scoped data access is revoked. Detailed in the W3 Part.

---

## 12. User Settings (Field-Level)

Settings = `/settings/*`. Each sub-page below lists its controls. (7-attribute page specs are implied; the operative detail here is the field inventory so engineers can build the data model + forms.)

### 12.1 `/settings/account` [MVP]
- Email (change → re-verify); password (change; hidden for OAuth-only); connected identities (link/unlink OAuth); **Export my data**; **Delete my account** (→ §11.3). 
- *Purpose:* control identity & data rights. *Primary CTA:* context-dependent. *Success metric:* successful self-serve resolution (low support load).

### 12.2 `/settings/profile` [MVP]
- Profession (change is heavy — re-baselines roadmap/challenges; confirm dialog); sub-role; experience/seniority; current tools; goals; display name; **public handle** (`/p/:handle`); avatar; public-portfolio visibility toggle.
- *Note:* changing profession is a rare, confirmed action because it invalidates role-specific personalization; not blocked, but guarded.

### 12.3 `/settings/notifications` [MVP] — see §13 for the type/channel matrix; this page is its control surface.
- Master toggles per channel (in-app / email / push); per-type toggles; quiet hours; daily-mission reminder time; digest cadence.

### 12.4 `/settings/privacy` [MVP]
- Consent management: view/toggle Graph-contribution consent (b); per-artifact "exclude from Graph" override; visibility of readiness on public portfolio; data-sharing summary; links to export/delete.
- *This page operationalizes §11.4 for the user.*

### 12.5 `/settings/security` [MVP]
- Active sessions (view/revoke); MFA setup/disable; login history [future]; connected identities (mirror of account).

### 12.6 `/settings/billing` [MVP]
- Current plan; upgrade/downgrade; payment method (**handled by PCI-compliant processor; app never stores card data**); invoices; cancel; region/currency [future].
- *Note per platform safety:* the app does not itself capture raw card data; it delegates to the processor's secure fields.

### 12.7 `/settings/integrations` [W2] — connect/disconnect GitHub, Jira, Notion, docs, MarTech tools; per-integration scope & consent. *Note:* deferred (C4 — manual before automated).

### 12.8 `/settings/mentor` [W2] — mentor public profile, workflow authoring access, payout account, reputation dashboard (DB10).

---

## 13. Notifications

Notifications exist to **drive the habit loop and surface real progress** (*Bible §3.1 Loop 1–3, D2*), never to farm engagement (*Bible AG7*). Every notification must pass the *Bible §17* Gate 4 (serves the loop) or it is not sent.

### 13.1 Channels [MVP]
- **In-app** (notification center `/notifications` + inline badges) — always on.
- **Email** — transactional (always) + behavioral (user-controlled).
- **Push** (web/mobile) — opt-in; the daily-mission trigger's primary channel.

### 13.2 Notification taxonomy (MVP set)
| ID | Type | Trigger | Channel(s) | Loop it serves | User-controllable? |
|---|---|---|---|---|---|
| N-TXN-* | Transactional | verify email, password reset, receipt, security alert | email (+in-app) | — | No (except marketing) |
| N-DAILY | Daily Mission | daily, at user's chosen time | push + in-app | Loop 1 (daily habit) | Yes (time/off) |
| N-STREAK | Streak risk / milestone | streak about to lapse; milestone hit | push + in-app | Loop 1 | Yes |
| N-SCORE | Score moved | readiness score/subscore change after a completed action | in-app (+ optional email) | reinforces measurement (D2) | Yes |
| N-REVIEW | Review ready | AI Reviewer finished | in-app + push | Loop (feedback) | Yes |
| N-WEEKLY | Weekly Transformation Report | weekly | email + in-app | Loop 2 (weekly upgrade) + reflection | Yes |
| N-POD | Community activity | new artifacts/feedback in your pod | in-app (+ digest email) | Loop 3 (community) | Yes |
| N-ROADMAP | Next step ready | new roadmap item unlocked | in-app | direction (J2) | Yes |
| N-REACTIVATE | Come back | dormant/incomplete-onboarding | email (throttled) | reactivation | Yes |
| N-MENTOR-REPLY | Mentor/async reply | (W2) mentor responds | in-app + push | — | Yes |

### 13.3 Notification principles
- **Frequency discipline:** a hard cap on behavioral notifications/day; batching/digests to prevent spam (*Bible AG7*). The daily mission is *one* nudge, not many.
- **Every notification is actionable** — it deep-links to the exact next step in the Loop (no notification that merely "informs" without a path forward).
- **Quiet hours + full user control** on all non-transactional types.
- **Guardrail:** notification-driven sessions are monitored; if they don't convert to loop completion, the notification is failing Gate 4 and is revised or killed.

### 13.4 Weekly Transformation Report (highlighted)
A first-class artifact (*Bible §3.1 mechanisms*): summarizes the week's readiness movement, workflows transformed, time saved (estimate), and next focus. It is both a retention driver and a proof surface (screenshottable, feeds the Identity Moment). Delivered via email + in-app.

---

## 14. AI Interactions

This section defines **interaction contracts** for every AI feature: trigger, inputs, grounding, outputs, how it feeds score/Graph, guardrails, and failure modes. Internal model/prompt/architecture detail is deferred to the AI-Engineering PRD Part; this establishes *what each AI feature is contractually responsible for*. All AI features obey *Bible AG6* (specialized & grounded, not a general chatbot) and *Bible P3/P4* (produce evidence; move the score honestly).

### 14.0 Cross-cutting AI rules
- **Grounding-first:** every AI feature is grounded in some subset of {user profile, active artifact, subscores/roadmap, curated knowledge base, the Graph}. Ungrounded general chat is out of scope.
- **Evidence-producing:** each interaction that bears on capability emits a signal that can feed score/Graph (subject to consent, §11.4).
- **Transparency & honesty:** AI feedback follows *Bible D9* (honest, not flattering; hard news paired with a path).
- **Safety/guardrails:** no fabricated scores; no processing of an artifact the user hasn't consented to; PII/secret handling per trust floor; clear "AI-generated" labeling on outputs.
- **Failure handling:** every AI feature defines graceful degradation (timeout, low-confidence, refusal) that never blocks the Loop — the user can always proceed or retry.
- **Human escalation:** low-confidence scoring or contested feedback can route to human review (SCORE-OPS/curation) rather than assert a wrong number (*Bible P8*).

### 14.1 AI Mentor [MVP] — the daily driver
- **Trigger:** user opens `/mentor` or invokes inline within a challenge/project; proactive nudges [future].
- **Inputs:** user message + grounding (active artifact, profile, subscores, roadmap, relevant Graph workflows, knowledge base).
- **Outputs:** contextual guidance/critique/feedback; suggested next action/challenge; artifact annotations.
- **Feeds:** behavioral signals → score; usage/quality → Graph.
- **Guardrails:** stays in the readiness/workflow domain; won't just "do the user's job" wholesale in a way that produces no learning/evidence (it coaches the transformation, it doesn't silently replace it); labels AI content.
- **Failure modes:** on low confidence, asks a clarifying question or offers a resource rather than hallucinating; on outage, `/mentor` degrades to knowledge-base search.

### 14.2 AI Skill Analyzer / Readiness Engine [MVP] — the spine
- **Trigger:** assessment completion; each completed challenge/project; periodic reassessment; (later) integration signals.
- **Inputs:** assessment responses; artifacts + evidence; behavioral signals; rubric definitions; role weightings.
- **Outputs:** `ReadinessScore`, `Subscore`s, level, narrative report, `ReadinessSnapshot`.
- **Feeds:** the entire product (score is L1 source of truth); uplift → North Star.
- **Guardrails (highest in the system):** evidence-backed only (P4/P8); validity-monitored (DB6); no manual inflation; changes are auditable snapshots. **This is not a "chat" feature — it is the measurement engine and gets a dedicated PRD Part.**
- **Failure modes:** low-confidence → smaller/no score move + request more evidence, never a confident wrong number.

### 14.3 AI Workflow Generator [MVP]
- **Trigger:** BYOW builder; roadmap generation; "suggest a workflow to improve X."
- **Inputs:** profession, subscores, goals, described workflow, Graph patterns.
- **Outputs:** a concrete AI-enhanced workflow (steps, prompts, tools) tied to a measurable outcome.
- **Feeds:** candidate workflows → Graph (and curation review before public catalog).
- **Guardrails:** outputs must map to a measurable transformation (not vague advice); quality-gated before entering the shared catalog.
- **Failure modes:** falls back to nearest curated workflow if generation is weak.

### 14.4 AI Challenge Generator [MVP]
- **Trigger:** daily mission surfacing; roadmap; "give me a challenge for dimension Y."
- **Inputs:** subscores, level, streak, prior attempts, difficulty calibration.
- **Outputs:** a tailored, sub-15-min challenge (*Bible D5*) at the right difficulty.
- **Feeds:** attempt outcomes → score/Graph.
- **Guardrails:** difficulty calibrated to avoid frustration/boredom (habit design, *Bible §11.2*); always tied to a real-work application where possible.
- **Failure modes:** falls back to a curated challenge from the catalog.

### 14.5 AI Project/Artifact Reviewer [MVP]
- **Trigger:** artifact/project submission (`/review`).
- **Inputs:** artifact + rubric (+ governance checks [W3]).
- **Outputs:** structured, actionable feedback; quality assessment; score impact.
- **Feeds:** review outcome → score; quality data → Graph.
- **Guardrails:** rubric-grounded, specific, honest (D9); explains *why*, not just a grade.
- **Failure modes:** on ambiguity, flags uncertainty and suggests peer/mentor review rather than a false verdict.

### 14.6 AI Prompt Optimizer [MVP]
- **Trigger:** inline within a challenge/mentor when the user writes a prompt.
- **Inputs:** user's prompt + task context + role prompt-patterns.
- **Outputs:** improved prompt + brief explanation (teaches, per P6 — implementation with a little insight).
- **Feeds:** prompting-dimension signal → score.
- **Guardrails:** explains the improvement (so it builds skill, not dependence); doesn't just hand a black-box prompt.
- **Failure modes:** returns the original with a tip if it can't confidently improve.

### 14.7 AI Knowledge Assistant [MVP]
- **Trigger:** user question about best practices/policies/examples; on-demand.
- **Inputs:** query + RAG over knowledge base & workflow library.
- **Outputs:** grounded answer with references to platform content.
- **Feeds:** minimal (usage signal).
- **Guardrails:** answers from the grounded KB, not open-domain; cites sources; defers to Mentor for personalized coaching.
- **Failure modes:** "not in knowledge base" honest response + suggests a workflow/mentor.

### 14.8 Later AI features (reserved)
- **AI Portfolio Reviewer** [W2]; **AI Career Advisor** [W4]; **AI Agent Builder** [W3+]; **AI Workflow Simulator** [W3+]. Contracts specified when built; architecture must not preclude them (*Bible §10 reserves the Intelligence Layer for these*).

### 14.9 AI interaction patterns (how AI surfaces to the user)
Three canonical patterns, reused everywhere for consistency:
1. **Conversational** (Mentor, Knowledge Assistant) — chat threads.
2. **Inline/ambient** (Prompt Optimizer, inline Mentor in workspace) — assistance at the point of work (*Bible P9*).
3. **Review/verdict** (Reviewer, Readiness Engine) — asynchronous structured output on submitted work.
No fourth pattern is introduced without PRD amendment (keeps the surface coherent).

---

## 15. Database Entities (Conceptual)

Conceptual data model — entities, key attributes, and relationships. **Not** physical schema (no types, indexes, or storage engine — that's the engineering Part). Purpose: give every team one shared object vocabulary consistent with the Bible glossary and the IA (§2).

### 15.1 Core entities

**User** — auth identity. `id, email, auth_methods[], mfa, created_at, status(→§9.1), account_role(s)`.

**Profile** (L0) — professional identity. `user_id, profession(PM/DEV/MKT), sub_role, experience, seniority, current_tools[], goals[], display_name, handle, avatar, public_visibility`.

**Organization** [W3] — `id, name, sso_config, plan, dpa_version`.
**Membership** [W3] — links User↔Organization with `org_role, team_id, provisioning_status`.
**Team** [W3] — `org_id, name, members[]`.

**ReadinessScore** (L1) — current capability. `profile_id, profession, composite(0–100), level(L1–L5), updated_at`. *One current per profile.*
**Subscore** — `readiness_score_id, dimension(1of8), value, weight, evidence_refs[]`.
**ReadinessSnapshot** — **append-only** history. `profile_id, composite, subscores{}, level, cause_event_id, timestamp`. *Basis of uplift/North Star; never mutated.*
**Dimension** — reference data. `id, name, description, default_weight_by_profession{}`. (The 8 dimensions.)
**Level** — reference data. `id(L1–L5), name(Exploring…Architect), criteria`.

**Assessment** — `id, profile_id, type(baseline/reassessment), status, started_at, completed_at`.
**AssessmentItem** — item bank (owned by ASSESS). `id, profession, dimension, type, difficulty, discrimination, content_ref`. *Answers never exposed to users.*
**AssessmentResponse** — `assessment_id, item_id, response, correctness/score, time_spent`.

**Workflow** — a redesignable process (template/definition). `id, profession, family, dimensions[], level, depth, input_mode, source(curated/generated/BYOW/mentor), status(draft/published), graph_node_id`.
**WorkflowChallenge** — a specific challenge instance of applying a workflow. `id, workflow_id, rubric_id, profession, level, est_minutes`.
**ChallengeAttempt** — `id, challenge_id, profile_id, status(→§9.3), artifact_id, review_id, score_impact, started/submitted/completed_at`.
**Mission** — bite-size daily unit. `id, profile_id, challenge_ref, date, status, micro_score_impact`.
**Project** — larger effort. `id, profile_id, scope, status, artifact_ids[], review_ids[], uplift`.
**WorkflowTransformation** — the *completed, measured* redesign (North-Star-weighting unit). `id, profile_id, workflow_id, before_artifact_id, after_artifact_id, measured_improvement, depth`.

**Artifact** (the atom) — `id, profile_id, type(PRD/diff/campaign/…), origin(challenge/project/byow/assessment/upload), content_ref, versions[], visibility, status(→§9.3), consent_flags`.
**Evidence** — `id, artifact_id, profile_id, signal_type(artifact/behavioral/review/tool), payload, feeds(score?/graph?), consent_scope`.
**Review** — `id, artifact_id, reviewer(AI/peer/mentor), rubric_id, feedback, quality_score, created_at`.

**MentorThread** — `id, profile_id, grounding_context_ref, status`. **MentorMessage** — `thread_id, role(user/ai), content, references[], created_at`.

**Pod** — `id, profession, workflow_family, membership_policy`. **PodMembership** — `pod_id, profile_id, joined_at, reputation`. **PodPost** — `id, pod_id, author_id, artifact_ref, body, status(→§9.3)`. **PodFeedback** — `post_id, author_id, body, accepted?`.

**Portfolio** — `id, profile_id, curated_artifact_ids[], readiness_display, public, handle`.
**Certification** [W2] — `id, profile_id, profession, level, evidence_refs[], issued_at, verifiable_url`.

**Roadmap** — `id, profile_id, item_ids[], generated_at`. **RoadmapItem** — `id, roadmap_id, ref(challenge/project/mission), status(→§9.3), rationale`.

**Notification** — `id, user_id, type(→§13.2), channel, payload, deep_link, status(sent/read), created_at`. **NotificationPreference** — per user × type × channel.

**ConsentRecord** — `id, user_id, scope(process/graph), version, granted(bool), timestamp`. *Append-only.*
**Integration** [W2] — `id, profile_id, provider, scopes[], tokens_ref, consent_ref, status`.

**GraphNode / GraphEdge** (substrate) — the Skill & Workflow Graph. Nodes: skills, dimensions, workflows, artifacts (anonymized), outcomes, professions. Edges: "develops," "improves," "adopted-by," "correlates-with." *Every core entity projects (consented, anonymized) signals here (P7).*

**Recommendation** — `id, profile_id, type(challenge/workflow/next-step), ref, reason, generated_by, accepted?`.
**Streak** — `profile_id, current, longest, last_active_date`.
**Event** — analytics/audit spine. `id, user_id, type, payload, timestamp`. *Drives DB9, activation/retention, and snapshot causes.*
**AuditLog** — privileged actions (score corrections, impersonation, deletions). Immutable.

### 15.2 Relationship spine (the essential joins)
```
User 1─1 Profile 1─1 ReadinessScore 1─* Subscore
Profile 1─* ReadinessSnapshot (append-only)
Profile 1─* ChallengeAttempt *─1 WorkflowChallenge *─1 Workflow
ChallengeAttempt 1─1 Artifact 1─* Evidence
Artifact 1─* Review
WorkflowTransformation *─1 Profile, references before/after Artifact
Profile 1─* MentorThread 1─* MentorMessage
Profile 1─* PodMembership *─1 Pod 1─* PodPost 1─* PodFeedback
Profile 1─1 Portfolio *─* Artifact (curated)
Profile 1─1 Roadmap 1─* RoadmapItem
User 1─* ConsentRecord ; User 1─* Notification
(all above) ──project signals──▶ Graph(Node/Edge)
```

### 15.3 Data model laws (from Bible)
1. **Snapshots are immutable & append-only** — the North Star and audit depend on it (*Bible §14*).
2. **Score is derived, never directly set by users** (*Bible P8*); only the Readiness Engine writes it, SCORE-OPS corrects it (audited).
3. **Consent gates Graph projection** at the entity level (§11.4, P-3).
4. **Every capability-bearing entity links to Evidence** (*Bible P3*) — no floating claims.
5. **The Graph is written by all, owned by none of the features** — it is the shared substrate (*Bible §10.3 law 2*).

---

## 16. Product Glossary (PRD Extensions)

Extends (never redefines) *Bible §20*. These are **implementation terms** introduced by this PRD.

- **Zone** — a coarse access/context boundary (A Public, B Onboarding, C Core App, D Settings, E Enterprise, F Internal). §1.
- **Account role** — permission identity (PRO, MENTOR, ENT-*, internal), distinct from **profession** (PM/DEV/MKT). §3.
- **Activation** — the account state reached on completing baseline **and** first challenge (the Aha Moment). §9.1. *(Bible defines activation as a metric; here it is also a lifecycle state.)*
- **Zone F / Internal boundary** — the hard-separated staff surface & auth domain. §1, §10.2.
- **Consent (a) / Consent (b)** — artifact-processing consent (required) vs Graph-contribution consent (optional). §11.4.
- **Graph projection** — the (consented, anonymized) act of writing an entity's signal into the Skill & Workflow Graph. §15.
- **Snapshot** — an immutable `ReadinessSnapshot`; the atomic unit of readiness history and uplift. §15.
- **BYOW** — Bring-Your-Own-Workflow. §5/C4c.
- **Depth (trivial/standard/advanced)** — a workflow/transformation facet feeding North Star weighting. §2.3, §15.
- **Interaction pattern** — one of the three canonical AI surfaces (conversational / inline / review). §14.9.
- **Activation gate / plan gate / sequencing gate** — the three gate families governing onboarding progress, entitlements, and wave availability. §4.3, §8.2, §16 (Bible C-refs).
- **Dashboard** — a sense-making surface (vs. action surface). §6.
- **Reference data** — controlled vocabularies (Dimensions, Levels, taxonomy facets) owned centrally. §2.3, §15.

---

## 17. Feature Inventory

Complete enumeration, tagged by **layer**, **wave**, and mapped to the **Four Gates** (*Bible §17*) as a build-readiness check. (G1 Real Work · G2 Evidence/Score · G3 Graph/Moat · G4 Loop/Habit.)

| # | Feature | Layer | Wave | Gates passed | Notes |
|---|---|---|---|---|---|
| F01 | Profession-based onboarding | L0 | MVP | G1,G4 | conditions everything |
| F02 | Baseline Assessment | L1 | MVP | G1,G2,G3 | produces baseline snapshot |
| F03 | AI Readiness Score + Subscores | L1 | MVP | G2,G3 | the spine |
| F04 | Level bands (L1–L5) | L1 | MVP | G2 | identity ladder |
| F05 | Readiness dashboard + history | L1 | MVP | G2 | "where I stand" |
| F06 | Periodic reassessment | L1 | MVP | G2 | validity maintenance |
| F07 | Personalized Roadmap | L1/L2 | MVP | G1,G4 | kills overwhelm |
| F08 | Workflow Challenge catalog (curated) | L2 | MVP | G1,G2,G3,G4 | 5–10/role (C3) |
| F09 | Challenge Workspace (artifact-centric) | L2 | MVP | G1,G2,G3,G4 | core surface |
| F10 | Bring-Your-Own-Workflow | L2 | MVP | G1,G2,G3,G4 | Graph fuel |
| F11 | Projects | L2 | MVP | G1,G2,G3 | deep transformation |
| F12 | Daily Missions + Streaks | L2 | MVP | G1,G4 | habit engine |
| F13 | AI Mentor (grounded) | L3 | MVP | G1,G2,G3,G4 | daily driver |
| F14 | AI Workflow Generator | L3 | MVP | G1,G3 | seeds workflows |
| F15 | AI Challenge Generator | L3 | MVP | G1,G4 | powers missions |
| F16 | AI Project/Artifact Reviewer | L3 | MVP | G1,G2,G3 | quality & score |
| F17 | AI Prompt Optimizer | L3 | MVP | G1,G2 | quick wins |
| F18 | AI Knowledge Assistant | L3 | MVP | G1 | grounded Q&A |
| F19 | Artifact system + Evidence | L2/substrate | MVP | G1,G2,G3 | the atom |
| F20 | Community Pods (light) | L4 | MVP | G1,G3,G4 | artifact-anchored |
| F21 | Portfolio (private + public) | L5 | MVP | G2,G3 | proof |
| F22 | Weekly Transformation Report | L1/L2 | MVP | G2,G4 | retention+proof |
| F23 | Notifications system | cross | MVP | G4 | loop-serving only |
| F24 | Auth + account lifecycle | cross | MVP | — | enabler |
| F25 | Settings (account/profile/privacy/security/billing/notif) | D | MVP | — | enabler |
| F26 | Consent & data-rights (export/delete) | cross | MVP | — | trust floor (C14) |
| F27 | Score Validity Console | F | MVP | G2 | integrity guardrail |
| F28 | Curation & assessment tooling | F | MVP | — | supply |
| F29 | Skill & Workflow Graph (seed) | substrate | MVP | G3 | moat begins |
| F30 | Search | C | W2 | G4 | needs scale |
| F31 | Integrations (GitHub/Jira/…) | cross | W2 | G1,G2,G3 | manual→auto (C4) |
| F32 | Certifications (evidence-backed) | L5 | W2 | G2 | earned only (P8) |
| F33 | Mentor/Creator studio + reputation | L4 | W2 | G3 | supply side |
| F34 | Agent marketplace | L3/L4 | W3+ | G3 | curated, later |
| F35 | Enterprise dashboards/benchmarking/analytics | L6 | W3 | G2,G3 | after individual proof (C10) |
| F36 | Governance & compliance | L6 | W3 | G2 | enterprise trust |
| F37 | SSO/SCIM provisioning | cross | W3 | — | enterprise enabler |
| F38 | Career graph & hiring marketplace | L5 | W4 | G3 | the standard |
| F39 | Workflow Simulator | L3 | W3+ | G1 | risk-sensitive roles |
| F40 | Public benchmarks / standard APIs | substrate | W4 | G3 | N2 network effect |

**Inventory law:** any proposed feature not on this list must pass all Four Gates and be added by PRD amendment before build. A feature that fails a gate cannot ship (*Bible §17*).

---

## 18. MVP Boundary

The MVP is the **complete, tight Loop for 3 roles** — nothing more, nothing less (*Bible §16/C1–C4, §5 P5*). This section draws the hard line.

### 18.1 IN (MVP must ship)
- Onboarding: profession → profile → consent → baseline assessment → score reveal → roadmap → **first challenge (Aha)**. (F01, F02)
- AI Readiness Score v1: composite + 8 subscores + L1–L5 + history + reassessment. (F03–F06)
- Personalized roadmap. (F07)
- Work Layer: curated 5–10 challenges/role, artifact-centric workspace, BYOW, projects, daily missions + streaks. (F08–F12)
- AI core: Mentor, Workflow Generator, Challenge Generator, Reviewer, Prompt Optimizer, Knowledge Assistant. (F13–F18)
- Artifact + Evidence system. (F19)
- Community pods (light, artifact-anchored). (F20)
- Portfolio (private + public shareable). (F21)
- Weekly Transformation Report. (F22)
- Notifications (loop-serving set). (F23)
- Auth, account lifecycle, settings, consent & data-rights. (F24–F26)
- Internal: score-validity console, curation & assessment tooling, light moderation, support, admin. (F27, F28)
- Graph **seed** (manual + first signals). (F29)

### 18.2 OUT (explicitly not MVP)
- Deep tool integrations (F31) — **manual artifact upload first** (C4).
- Certifications (F32) — no credential until score validity proven (C11, P8).
- Mentor/creator studio, reputation, marketplace (F33, F34) — Wave 2/3 (C9, single-player first).
- All enterprise surfaces: dashboards, benchmarking, analytics, governance, SSO/SCIM (F35–F37) — Wave 3, **after** individual proof (C10).
- Career graph / hiring (F38), simulator (F39), public standard APIs (F40) — later waves.
- Global search (F30) — until catalog/graph large enough.
- Mobile-native apps — MVP is responsive web unless later decided (open question §20).

### 18.3 The MVP definition-of-done (from first principles)
The MVP is done when a PM, a developer, and a marketer can each: sign up → get an honest baseline → do a real piece of their work with AI and see it improve (Aha) → keep a daily streak → watch their score rise with evidence → share a portfolio piece — **and** we can measure that their readiness genuinely improved (score validity holds). That is the *complete loop with a trustworthy score* — the only thing worth shipping (*Bible §16 constraint test*).

### 18.4 MVP resourcing reality
Scoped to ~4 engineers / ~6 months (*Bible C12*). This forces the OUT list. Any pressure to pull a Wave-2+ item into MVP must displace an MVP item and be justified against the North Star — default answer is **no** (*Bible §16 constraint test*).

---

## 19. Version Roadmap

Implementation-flavored, mapped to *Bible §9.4 Waves* and the feature inventory. (Strategy roadmap lives in the Bible; this is the *build* sequence.)

### V1 — MVP (0–6 months) · Wave 1 · single-player, 3 roles
Ship §18.1. Goal: **prove the Loop moves the North Star with a valid score.** Success = activation + early retention + demonstrated readiness uplift with holding score validity (*Bible §15.2*).

### V2 — Deepen & open supply (6–18 months) · Wave 2
- Integrations (GitHub/Jira/Notion/MarTech) → Readiness Score v2 (behavioral + tool signals) (F31, upgrades F03).
- Certifications, evidence-backed (F32).
- Mentor/creator studio + reputation; light marketplace (F33).
- Search (F30); richer workflow library (via creators).
- AI Portfolio Reviewer.
Goal: activate the **data & creator flywheels** (*Bible §12.2–12.3*); begin N1/N3 network effects.

### V3 — Enterprise & agents (18–36 months) · Wave 3
- Enterprise: team readiness, benchmarking, transformation/ROI analytics, governance, SSO/SCIM (F35–F37).
- Agent builder + workflow engine; simulator (F34, F39).
- Cross-profession skill graph maturation; more professions.
Goal: **enterprise flywheel** (*Bible §12.4*), after individual proof (C10); begin N2 standard signals.

### V4/V5 — The standard (~3–5 years) · Wave 4
- Career graph + hiring marketplace (F38); public benchmarks/standard APIs (F40); institution/government partnerships; broad profession coverage.
Goal: **N2 standard/protocol network effect** — "AI Foundry readiness" as the recognized credential (*Bible §13.1, §1.3*).

**Roadmap law:** waves are sequential and gated (*Bible §9.4/C9–C11*). A later wave does not begin until the prior wave's proof condition is met (single-player value → creator supply → individual proof → enterprise → standard). Sequencing is a hard constraint, not a schedule preference.

---

## 20. Questions That Still Remain Unanswered

Genuine open decisions an implementation team will hit. Each is tagged **[BLOCKER for X]** (blocks a specific build) or **[NON-BLOCKING]**, with an owner to resolve. These are resolved in later PRD Parts or need founder/expert input; **none should be guessed silently.**

### Readiness Engine (highest-stakes — *Bible §3.4*)
1. **Scoring methodology & psychometric validation.** What exact model computes the score from mixed inputs (assessment + artifact + behavioral)? How is validity established pre-launch with no historical data? **[BLOCKER for F03/F02]** — owner: SCORE-OPS + psychometrics advisor. *This is the single most important open question in the company.*
2. **Score honesty vs. motivation at reveal.** How harsh can the baseline be before it churns users, and how do we keep it honest (D9) yet non-discouraging (§6.3)? **[BLOCKER for B5]**
3. **Artifact-based scoring reliability.** Can we score a real PRD/diff/campaign reliably enough at MVP, or is v1 assessment-weighted with artifacts as secondary? **[BLOCKER for F02 scope]**
4. **Cross-role score comparability.** Is "62/100" for a PM commensurable with 62 for a dev, or are scores role-relative only? Affects benchmarking and the standard. **[NON-BLOCKING for MVP; BLOCKER for W3 benchmarking]**
5. **Anti-gaming specifics.** Concrete mechanisms to prevent score inflation and shallow-transformation farming (*Bible §14.4*). **[BLOCKER for F03 launch]**

### Data, privacy & the Graph
6. **Confidential artifact handling.** Many real PRDs/diffs are under NDA. What are the exact processing, retention, and anonymization guarantees, and can we offer a "process locally / never store" mode? **[BLOCKER for C14 compliance / F02 / F09]** — owner: legal + security.
7. **Anonymization sufficiency for Graph.** What transformation makes an artifact-derived signal truly non-personal (so it survives deletion per §11.4)? **[BLOCKER for F29 / §11.4]**
8. **Graph cold-start seeding.** Exact process/volume for hand-seeding workflows per role before real data exists (*Bible §12.5*). **[BLOCKER for F29 quality]** — owner: curation.

### AI architecture (deferred to AI-Eng Part, but flagged)
9. **Model provider & grounding architecture** for Mentor/Reviewer/Generators (which models, RAG design, cost envelope, latency for D6). **[BLOCKER for F13–F18]** — owner: Eng Lead + AI Eng.
10. **Mentor "coach vs. do-it-for-you" boundary.** How much should the Mentor produce vs. guide, so it builds capability and evidence rather than dependence (§14.1)? **[BLOCKER for F13 behavior spec]**
11. **AI cost per active user** and its effect on free-tier limits/gating (§4.3). **[BLOCKER for monetization Part]**

### Product scope & UX (no UI here, but decisions pending)
12. **Mobile:** responsive web only for MVP, or native app? Daily-mission habit (Duolingo pillar) may favor mobile push. **[NON-BLOCKING for V1 web; decision needed for V1 scope]**
13. **First-challenge personalization:** one fixed high-success starter per role, or generated per user? Affects Aha reliability. **[BLOCKER for B7]**
14. **BYOW quality gate:** what bar must a user-built workflow clear before it counts toward score / enters the Graph? **[BLOCKER for F10]**
15. **Community size & curation policy** for MVP pods (how small, how gated) to keep signal high (*Bible C3*). **[NON-BLOCKING; needed for F20]**

### Monetization & lifecycle (deferred to monetization Part)
16. **Exact free vs. paid limits** (challenge count, mentor caps) — placeholders in §4.3 need real values tied to AI cost (Q11). **[BLOCKER for F25 billing / launch pricing]**
17. **Dormancy/churn thresholds** (N days, M months) for §9.1. **[NON-BLOCKING; owner: growth]**
18. **India-first pricing/currency** (per *Bible* market note) vs. global. **[NON-BLOCKING for V1; decision for pricing]**

### Standards & long-term (later waves, flagged now to not preclude)
19. **What makes a certification externally trusted** (Q1 dependency) — the path from internal score to recognized credential (*Bible P10/AG3*). **[BLOCKER for F32/W2]**
20. **Score portability & interoperability** — will the score be an open standard/API (N2) and on what terms? **[NON-BLOCKING; W4]**

> **Resolution protocol:** each question is assigned to an owner and a target PRD Part. **BLOCKER items must be resolved before their dependent feature enters build.** No team guesses a blocker silently; unresolved blockers are escalated to the CPO/founder. This list is living and versioned with the PRD.

---

### End of PRD Part 1

**What Part 1 established:** the buildable skeleton — the complete map of surfaces (sitemap, IA, navigation, every page & dashboard with the required 7 attributes), who can exist and what they can do (roles, permissions, auth, lifecycle, settings), how the system behaves over time (states, onboarding, notifications), how AI participates (interaction contracts), what data underlies it all (conceptual entities), the shared vocabulary (glossary), the full feature set (inventory), the exact MVP line, the build sequence (roadmap), and the honest list of what's still undecided (open questions) — all strictly downstream of, and consistent with, the approved Product Bible.

**Nothing here is guessed against the Bible; where genuine product questions remain, they are surfaced in §20 rather than silently resolved.**

**Proposed Part 2 (pending your approval): *The Readiness Engine — Full Specification.*** This is the spine (Layer L1) and the source of the most/highest-stakes open questions (§20 Q1–Q5). It would cover: the 8-dimension model per role with weightings; the scoring methodology and how validity is established from a cold start; assessment design & item bank; artifact-based scoring; behavioral signal ingestion; level definitions and progression logic; the update model; the snapshot/uplift computation feeding the North Star; anti-gaming design; the score-validity monitoring system; and the enterprise team-readiness rollup (reserved). Every surface in this Part depends on that engine, so it should come next.

*Awaiting your approval to proceed to Part 2. I will not continue until you confirm, and I will not modify Part 1 or the Bible — Part 2 builds on top of both.*
