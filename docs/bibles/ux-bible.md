# AI Foundry — UX Bible

### Version 1.0 · The interaction architecture of the product

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Product Bible, PRD Part 1 & 2, Readiness Engine Research & Design, Brand Design System v1.0, Engineering Architecture v1.0. On conflict, the upstream document wins.
>
> **What this is:** the complete **UX Bible** — mental models, information architecture, navigation, journey maps, a full screen inventory, end-to-end flows, per-surface experience specs, heuristics, anti-patterns, and screen priority. It is the *interaction architecture*: how the product behaves from the user's point of view.
>
> **What this is not:** not UI, not visual design (that's the Brand System), not mockups, not code — by instruction. This governs those downstream artifacts. It is written to be detailed enough that a UI designer can build the product **without asking product questions**.
>
> **The spine of every decision:** **The Loop** — *assess → do real work → get measured → improve → prove → repeat* (Bible §2). Every screen, flow, and state serves the Loop.
>
> **Citations:** `Bible §x`, `Engine §x`, `PRD-1 §x`, `PRD-2 UF-xx / M-xx / FR-xxx / BR-xxx`, `Brand §x`, `Arch §x`.

---

## 0. Experience Principles (the CXO constitution)

These sit above all 20 parts. When parts conflict, these decide.

| # | Principle | Source | Consequence |
|---|---|---|---|
| XP-1 | **Clarity beats completeness.** One question per screen. | Bible D1/D2 | never show everything; show the next right thing |
| XP-2 | **The score is a mirror, not a verdict.** Honest, non-shaming, always paired with a path. | Bible D9; Engine 8.6 | reveal gaps + next action together; show confidence, never fake precision |
| XP-3 | **No dead ends.** Every terminal state offers a next step back into the Loop. | Bible D2; PRD-2 GL-1 | every empty/success/error state has a CTA |
| XP-4 | **The user's real work is the hero.** | Bible P2/P3 | UI recedes; artifacts + readiness lead |
| XP-5 | **AI coaches; the human drives.** | Bible AG6; PRD-2 BR-050 | AI never silently does the work; contribution stays visible |
| XP-6 | **Trust is earned every screen.** Show provenance, uncertainty, consent, and control. | Bible C14; Brand §13 P1 | evidence one tap away; consent legible; nothing hidden |
| XP-7 | **Momentum over milestones.** Progress is felt daily, not only at the finish. | Bible D5/D8 | streaks, micro-moves, trajectory, weekly proof |
| XP-8 | **Resumable, forgiving, low-pressure.** | PRD-2 GL-2; Bible AG7 | every multi-step flow resumes; one nudge, never nagging |
| XP-9 | **Accessible by construction.** | Brand §3.12; PRD-2 NFR-A | WCAG 2.1 AA; keyboard-first; never color-alone meaning |
| XP-10 | **Simplicity is the feature.** When in doubt, remove. | Bible §16 | the default answer to "add this?" is no |

---

# PART 1 — USER MENTAL MODELS

## 1.1 The core mental model we are installing

> **"AI Foundry is where I bring my real work, find out how good I actually am with AI, and get measurably better — with proof I can show."**

This is a **mirror + gym + credential** in one — not a library of courses. The product must continuously reinforce this model and actively dispel the wrong ones.

```
                    ┌──────────────────────────────────────────┐
   RAW              │            THE FOUNDRY (mental model)      │            FORGED
  (my current  ───▶ │  mirror ──▶ practice on real work ──▶     │ ───▶  (proven, provable
   ability)         │  measure ──▶ improve ──▶ prove ──▶ repeat  │        AI-readiness)
                    └──────────────────────────────────────────┘
```

## 1.2 Mental models by user type

| User | Comes in thinking… | We must shift them to… |
|---|---|---|
| **Individual professional (PM/DEV/MKT)** | "Maybe I'll take an AI course." | "I'll get measured on my real work and level up." |
| **Skeptical senior** | "I already use AI, what's to learn?" | "I can *prove* I'm ahead — and find my blind spots." |
| **Anxious beginner** | "I'm behind and overwhelmed." | "There's an honest starting point and a clear next step." |
| **Mentor [W2]** | "Another place to teach." | "I coach on real artifacts and my impact is measured." |
| **Manager / Enterprise [W3]** | "Training compliance checkbox." | "Live readiness of my team, tied to real outcomes." |

## 1.3 Wrong models to dispel (and the UX antidote)

| Wrong model | Why it forms | UX antidote |
|---|---|---|
| "This is an LMS / course site." | category priors | first surface is *the Loop + real work*, not a course catalog; language is "workflows/challenges/readiness," never "courses/lessons" |
| "This is a chatbot." | AI chat priors | Mentor is embedded in *work*, grounded, action-oriented; opening screen is Today/Readiness, not a chat box |
| "The score is a grade / judgment of me." | school priors | score framed as clarity+path, provisional shown honestly, always "here's your next move" (XP-2) |
| "The AI will just do it for me." | GenAI priors | contribution is visible; coach boundary; "you did this" framing; attribution surfaced |
| "My confidential work isn't safe here." | trust gap | consent legible, process-only mode obvious, private-by-default, no surprise sharing |
| "I'll never finish / it's endless." | overwhelm | one mission/day, roadmap shows the path, momentum visible, sub-15-min loops |

## 1.4 The vocabulary model (words shape the model)

| Use | Never use |
|---|---|
| readiness, score, level, dimension | grade, mark, pass/fail |
| workflow, challenge, mission, project | course, lesson, module, curriculum |
| artifact, evidence, proof, portfolio | assignment, homework, submission |
| mentor, coach, guide | teacher, instructor, professor |
| the Loop, momentum, trajectory | completion %, progress bar (as the hero) |

## 1.5 Trust mental model (the make-or-break)
The user must believe **three things**, reinforced structurally:
1. **"The score is real."** → evidence lineage viewable ("why this score"), confidence shown, no manual inflation.
2. **"My work is mine and private."** → private by default, consent explicit, confidential mode visible.
3. **"This respects my time."** → short loops, one nudge, no dark patterns, easy exit.

---

# PART 2 — INFORMATION ARCHITECTURE

## 2.1 Zoning model (six zones, from PRD-1)

```
A  PUBLIC / MARKETING   — pre-auth: landing, role pages, pricing, public portfolios, cert verify[W2]
B  ONBOARDING           — first-run: profession→profile→consent→assessment→reveal→roadmap→first challenge
C  CORE APP (the Loop)   — authed daily home: Today, Readiness, Roadmap, Workflows, Mentor, Community, Portfolio, Notifications
D  SETTINGS / ACCOUNT    — profile, account, notifications, privacy/consent, security, billing
E  ENTERPRISE [W3]       — org dashboard, teams, members, org settings, org billing
F  INTERNAL (Zone F)     — separate app: curation, item bank, moderation, score-ops, support, admin
```

## 2.2 Full sitemap (ASCII IA tree)

```
AI FOUNDRY
│
├─ A · PUBLIC
│   ├─ /                         Landing (value = the Loop + proof)
│   ├─ /for/pm  /for/dev  /for/marketing   Role landings
│   ├─ /pricing                  Plans (Free / Pro / Pro+)
│   ├─ /p/:handle                Public portfolio (proof surface)
│   ├─ /verify/:cert  [W2]       Public credential verification
│   └─ /about /legal/*           Company, privacy, terms
│
├─ AUTH
│   ├─ /signup  /login           Entry
│   ├─ /verify-email  /reset      Verification & recovery
│   └─ /mfa                       MFA challenge/setup
│
├─ B · ONBOARDING  (/onboarding/*)
│   ├─ profession → profile → consent → assessment
│   └─ score-reveal → roadmap-intro → first-challenge → [ACTIVATED]
│
├─ C · CORE APP
│   ├─ /today                    Daily home (the habit surface) ★
│   ├─ /readiness                Score overview ★
│   │   ├─ /readiness/:dimension Dimension detail (evidence, gaps)
│   │   └─ /readiness/history    Trajectory over time
│   ├─ /roadmap                  Personalized plan ★
│   ├─ /workflows                Catalog (challenges/workflows) ★
│   │   ├─ /workflows/:id        Challenge detail
│   │   ├─ /workflows/build      BYOW builder
│   │   ├─ /work/:attemptId      Challenge workspace (do real work) ★★
│   │   ├─ /projects             Projects list
│   │   └─ /projects/:id         Project workspace
│   ├─ /mentor                   AI Mentor ★
│   │   └─ /mentor/:threadId     Thread
│   ├─ /community                Pods home
│   │   ├─ /community/:podId     Pod
│   │   └─ /community/post/:id   Artifact-anchored post
│   ├─ /portfolio                Portfolio editor (private) ★
│   └─ /notifications            Notification center
│
├─ D · SETTINGS  (/settings/*)
│   ├─ profile · account · notifications
│   └─ privacy-consent · security · billing
│
├─ E · ENTERPRISE  [W3]  (/org/:id/*)
│   ├─ dashboard · teams · members
│   └─ settings · billing
│
└─ F · INTERNAL  (separate app, separate auth)
    ├─ curation · item-bank · moderation
    └─ score-ops · support · admin
```
★ = primary Loop surface · ★★ = the core "doing" surface.

## 2.3 IA depth law
- **Max 3 taps** from `/today` to any core action (XP-1).
- Core Loop surfaces are **all one tap** from the primary nav.
- Deep/rare surfaces (settings, history, dimension detail) live one level down.
- The workspace (`/work/:attemptId`) is reachable in **one tap** from Today, Roadmap, or Catalog.

## 2.4 Labeling system (IA copy rules)
| Nav label | Means | Not called |
|---|---|---|
| Today | daily home / next mission | Home, Dashboard |
| Readiness | your score + dimensions | Grades, Results, Profile |
| Roadmap | your plan | Curriculum, Path (ok as subtitle) |
| Workflows | catalog of real-work challenges | Courses, Lessons |
| Mentor | AI coach | Chat, Assistant |
| Community | pods | Forum, Social |
| Portfolio | your proof | Achievements, Certificates |

## 2.5 Content priority per zone (what leads)
| Zone | Leads with | Suppresses |
|---|---|---|
| A Public | the promise (measure + prove) + real proof | feature lists, jargon |
| B Onboarding | one step at a time | choice overload |
| C Core | the next action + readiness momentum | settings, secondary metrics |
| D Settings | control + clarity | marketing |
| E Enterprise | team readiness + at-risk | vanity rollups |

---

# PART 3 — NAVIGATION SYSTEM

## 3.1 Navigation philosophy
Navigation is **Loop-anchored**: the primary nav *is* the Loop's surfaces. A persistent **readiness indicator** keeps the user's "why" always in view. No dead ends (XP-3).

## 3.2 Primary navigation (authed)

**Desktop — left sidebar (persistent):**
```
┌────────────────┐
│ ● AI FOUNDRY   │  logo → /today
├────────────────┤
│ ◱ Today        │  ★ default
│ ⟠ Readiness    │  ← persistent score chip here (e.g., "L2 · 58 ▲")
│ ↗ Roadmap      │
│ ▤ Workflows    │
│ ✦ Mentor       │
│ ◇ Community     │
│ ⬚ Portfolio    │
├────────────────┤
│ ⚙ Settings     │  (bottom)
│ ◔ [avatar]     │  → account menu
└────────────────┘
```

**Mobile — bottom tab bar (max 5):**
```
┌──────────────────────────────────────────┐
│  ◱        ⟠         ✦        ▤        ◔    │
│ Today  Readiness  Mentor  Work    You     │
└──────────────────────────────────────────┘
(Community, Roadmap, Portfolio accessible from Today + "You" hub)
```
Rationale: mobile prioritizes the **daily habit (Today)**, the **why (Readiness)**, the **coach (Mentor)**, and **doing (Work)**; "You" is the hub for Roadmap/Portfolio/Community/Settings.

## 3.3 The persistent readiness indicator (signature nav element)
Always visible (sidebar chip / mobile header): current **level + composite + trend arrow**, provisional state shown honestly.
```
[ ⟠  L2 · 58  ▲+3 ]   established → solid
[ ⟠  L2 · 58~ ·prov ] provisional → muted/steel + tilde (Brand §3.8)
tap → /readiness
```
This keeps the user's motivation ("why am I here") one glance away (XP-7).

## 3.4 Secondary navigation
| Type | Where | Behavior |
|---|---|---|
| Tabs | within a surface (Readiness: Overview / Dimensions / History) | sub-navigation, no page reload feel |
| Breadcrumbs | deep surfaces (workspace, project, pod) | show path back; never > 3 levels |
| Contextual next-step | end of every flow | the "no dead end" CTA (XP-3) |
| Command palette (⌘K) [V1] | global | jump to any surface/action; power-user speed |

## 3.5 Entry-point routing (state-aware)
```
open app ─▶ resolve User.status
  ├ UNVERIFIED           → verify prompt
  ├ ONBOARDING_INCOMPLETE→ resume at next incomplete step (PRD-2 GL-2)
  ├ ACTIVATED / ACTIVE   → /today
  ├ SUSPENDED            → notice + support
  └ DELETION_REQUESTED   → restore offer
```

## 3.6 Navigation laws
1. Core Loop surfaces are one tap from primary nav.
2. Readiness indicator is always visible.
3. Every screen has a clear back/next; no dead ends.
4. Never more than 5 primary destinations on mobile.
5. Destructive/rare actions are never in primary nav.
6. The workspace is always one tap from the day's intent.
7. Deep-links (from notifications) land on the exact action, not a hub (PRD-2 M-16).

---

# PART 4 — COMPLETE USER JOURNEY MAPS

> Journey maps span the full arc, tracking **stage · goal · actions · thoughts · emotion · friction · opportunity** across the emotional curve. Maps are for the individual professional (primary); mentor/enterprise summarized.

## 4.1 The macro-journey (Awareness → Advocacy)

```
AWARENESS → CONSIDERATION → ONBOARDING → ACTIVATION → HABIT → PROOF → ADVOCACY
   (A)          (A)             (B)          (B end)     (C)     (C)      (C+social)
 emotion:  curious → skeptical → anxious → surprised/relieved → motivated → proud → evangelist
```

## 4.2 Detailed journey — Individual professional

| Stage | Goal | Key actions | Thoughts | Emotion | Friction (risk) | UX opportunity |
|---|---|---|---|---|---|---|
| **Awareness** | understand what this is | land, read hero, see a real portfolio | "Is this just a course site?" | curious / wary | LMS mis-read | lead with *measure + prove*, show real proof, not features |
| **Consideration** | decide to try | scan role page, pricing | "Will this respect my time / is it free to start?" | skeptical | value doubt | show the Loop in 10s; free first loop; no card upfront |
| **Sign-up** | create account | choose method, verify | "Fast, please." | impatient | friction, verify wall | OAuth/magic-link; verify async where possible |
| **Onboarding** | get to first value | profession, profile, consent, assessment | "This better be worth it." + "Is my data safe?" | anxious | assessment length, consent fear | one step/screen; legible consent; assessment feels insightful not like an exam |
| **Score reveal** | see where I stand | view score, gaps | "Ouch / oh, not bad / that's fair." | vulnerable → relieved | shame risk | honest + kind; gap paired with path immediately (XP-2) |
| **First challenge (Aha)** | transform real work | do guided challenge w/ Mentor, see before/after + Δscore | "Whoa — it actually got better, and I can see it." | **surprise/delight** ★ | drop-off before Aha | make this unmissable, fast, real; the activation moment |
| **Habit** | keep improving | daily mission, streak, mentor | "This is my daily 10 minutes." | motivated | fatigue, nagging | one mission/day; momentum visible; one gentle nudge |
| **Proof** | prove it | curate portfolio, publish, share | "I can show this to my manager/network." | proud ★ | fear of exposing weak work | private-by-default; curate best; provisional labeled honestly |
| **Advocacy** | bring others | share portfolio, pod, refer | "Others should see their score." | evangelist | none if delighted | shareable proof + weekly transformation report |

**Two make-or-break moments** (design obsessively):
1. **The Aha (first challenge)** — measured before/after in one sitting = activation (Bible §15.2).
2. **The Identity Moment (publish portfolio)** — "this is who I am becoming" (Bible §11.2).

## 4.3 Emotional low-points → recovery design

| Low point | Where | Recovery |
|---|---|---|
| "My score is low." | reveal | reframe as starting line; show fastest L-up path; provisional note |
| "This is a lot." | onboarding mid | progress dots; "2 steps left"; resumable |
| "I broke my streak." | habit | no shame; "restart today," longest-streak preserved |
| "AI did most of it — did I really improve?" | challenge | show *your* contribution; coach note; attribution honest |
| "Is my confidential work exposed?" | any upload | private-by-default banner; consent state visible |

## 4.4 Mentor journey [W2] (summary)
discover → apply/verify → claim first mentee artifact → give grounded feedback → see attributed uplift → build reputation → earn. **Emotion arc:** purposeful → validated (impact is measured) → invested.

## 4.5 Enterprise journey [W3] (summary)
individual proof spreads → admin notices → pilot team → see live readiness + at-risk → tie to outcomes → expand. **Emotion arc:** skeptical (training fatigue) → convinced (real signal) → committed. Key: **individuals keep portable personal readiness** (moat).

---

# PART 5 — SCREEN INVENTORY

> Screens grouped by module. Each screen: **Purpose · Target users · Required data · User actions · AI actions · Primary CTA · Secondary CTA · Empty / Error / Loading / Success states · Accessibility (a11y).** IDs `SCR-nn`. Wave tags per PRD-2. To stay implementable-not-bloated, MVP screens are fully specified; W2/W3 screens are specified at the same structure with reserved depth. Global state patterns in §5.0 apply to all (referenced, not repeated).

## 5.0 Global state patterns (apply to every screen)
| State | Global rule |
|---|---|
| Loading | skeletons in Vapor (no spinners where skeleton fits, Brand §10.3); readiness/last-view cached for instant paint (Arch NFR-O) |
| Empty | never blank: one-line explainer + single primary CTA into the Loop (XP-3) |
| Error | calm, plain-language, cause + action; AI errors degrade gracefully, never block (XP-3, PRD-2 GL-5); one retry |
| Success | confirm + immediate next step; count-up for score changes (Brand §10.3) |
| a11y | keyboard-operable, visible focus (2px Signal Blue), semantic landmarks, no color-only meaning, reduced-motion honored (XP-9) |
| No dead end | every state offers a next action |

---

## MODULE A · Authentication & Public

### SCR-01 · Landing `/` [MVP]
- **Purpose:** convert visitor by making the Loop + proof legible in 10s.
- **Target:** VISITOR.
- **Required data:** static; optional live public-proof examples.
- **User actions:** choose role, start signup, view pricing, view a sample portfolio.
- **AI actions:** none.
- **Primary CTA:** "Find your AI readiness" → signup. **Secondary CTA:** "See how it works."
- **Empty/Error/Loading/Success:** n/a / graceful fallback if proof examples fail / fast static / → signup.
- **a11y:** semantic headings, alt text, keyboard nav, contrast ≥15:1 (Brand).

### SCR-02 · Role landing `/for/:role` [MVP]
- **Purpose:** speak to PM/DEV/MKT specifically; pre-capture profession intent.
- **Target:** VISITOR. **Data:** role-specific copy/examples. **User actions:** start (profession pre-filled). **AI:** none.
- **Primary CTA:** "Start as {role}." **Secondary:** switch role. **States:** per §5.0. **a11y:** per §5.0.

### SCR-03 · Pricing `/pricing` [MVP]
- **Purpose:** communicate free-first, plan gates loop-safe. **Target:** VISITOR/PRO.
- **Data:** plan matrix (entitlements). **User actions:** compare, choose, start. **AI:** none.
- **Primary CTA:** "Start free." **Secondary:** "Go Pro+." **Empty:** n/a. **a11y:** table semantics, per §5.0.

### SCR-04 · Signup `/signup` [MVP]
- **Purpose:** lowest-friction account creation (PRD-2 UF-01).
- **Target:** VISITOR. **Data:** method choice. **User actions:** email+pw / OAuth / magic-link; verify.
- **AI:** none. **Primary CTA:** "Create account." **Secondary:** "Log in."
- **Empty:** n/a. **Error:** email-exists→login/reset (no enumeration, BR-071); OAuth fail→retry. **Loading:** inline button spinner. **Success:** → verify or onboarding. **a11y:** labeled fields, error text tied to inputs, keyboard.

### SCR-05 · Login `/login` [MVP]
- **Purpose:** return access, state-routed (UF-02). **Data:** credentials/MFA.
- **User actions:** sign in, MFA, recover. **AI:** none. **Primary CTA:** "Log in." **Secondary:** "Forgot password?"
- **Error:** generic (no enumeration); lockout backoff notice. **Success:** route by state (§3.5). **a11y:** per §5.0.

### SCR-06 · Verify email / SCR-07 · Reset / SCR-08 · MFA [MVP]
- **Purpose:** verification & recovery (UF-18). **User actions:** open link/enter code/set new pw. **AI:** none.
- **Primary CTA:** context ("Verify" / "Set new password" / "Confirm code"). **Error:** expired→resend; invalid code→retry cap. **Success:** proceed + sessions rotated on reset. **a11y:** per §5.0.

### SCR-09 · Public portfolio `/p/:handle` [MVP]
- **Purpose:** the shareable proof object; recruiter-viewable (UF-11).
- **Target:** anyone (public). **Data:** curated artifacts, readiness display (provisional labeled), handle.
- **User actions:** view artifacts, view readiness, contact/share. **AI:** none (AI reviewer [W2]).
- **Primary CTA (owner viewing):** "Edit portfolio." **Secondary:** "Share."
- **Empty:** (unpublished/none) 404 or "not yet published." **Error:** deleted/suspended→deactivated page (BR-026). **Loading:** CDN-fast. **Success:** n/a. **a11y:** semantic article, alt text on artifacts.

### SCR-10 · Credential verify `/verify/:cert` [W2]
- Reserved: public credential validity view; evidence-backed; revocation-aware.

---

## MODULE B · Onboarding

### SCR-11 · Profession select [MVP]
- **Purpose:** mandatory first step; conditions all personalization (UF-03).
- **Target:** REGISTERED. **Data:** none. **User actions:** pick PM/DEV/MKT. **AI:** none.
- **Primary CTA:** "Continue." **Secondary:** none (can't skip). **Empty:** n/a. **Loading:** instant.
- **Success:** → profile. **a11y:** radio-group semantics, keyboard select.

### SCR-12 · Profile setup [MVP]
- **Purpose:** capture experience/tools/goals → Engine prior (UF-14). **User actions:** fill fields, set name/handle.
- **AI:** feeds cold-start prior. **Primary CTA:** "Continue." **Secondary:** "Skip for now" (progressive).
- **Error:** handle taken→suggest. **Success:** → consent. **a11y:** labeled inputs.

### SCR-13 · Consent [MVP] ★ trust
- **Purpose:** capture consent (a) required, (b) optional; legible (UF-03, BR-010/065).
- **User actions:** accept (a); toggle (b) with plain explanation. **AI:** none.
- **Primary CTA:** "Agree & continue." **Secondary:** "What does this mean?" (expand).
- **Error:** (a) declined→explain cannot proceed, offer reconsider (EC-011). **Success:** → assessment. **a11y:** clear toggle labels, not pre-checked deceptively.

### SCR-14 · Assessment (baseline) [MVP] ★ (full spec Part 8)
- **Purpose:** honest baseline across 8 dimensions (UF-04). **User actions:** answer adaptive items, optional artifact, pause/resume.
- **AI:** Engine adaptive selection + scoring. **Primary CTA:** "Next" (per item) / "Finish." **Secondary:** "Save & exit" (resumable).
- **Empty:** n/a. **Error:** timeout→checkpoint restart; upload fail→skip. **Loading:** item serve <500ms. **Success:** → reveal. **a11y:** SR-navigable items, no timers that penalize AT users.

### SCR-15 · Score reveal [MVP] ★ emotional
- **Purpose:** honest, non-shaming first mirror (UF-03, XP-2).
- **Data:** composite, level, 8 subscores, CI, top gaps. **User actions:** explore gaps, continue.
- **AI:** none (score precomputed). **Primary CTA:** "See my roadmap." **Secondary:** "How was this measured?" (evidence/CI).
- **Empty:** n/a. **Error:** low-confidence→provisional framing, never a confident wrong number. **Success:** → roadmap intro. **a11y:** score not conveyed by color alone (number + label + shape).

### SCR-16 · Roadmap intro / SCR-17 · First challenge handoff [MVP] ★ Aha
- **Purpose:** kill overwhelm (roadmap) then deliver the Aha (first guided challenge).
- **Primary CTA:** "Start my first challenge." **Success:** completing first challenge + baseline → **ACTIVATED** → /today. **States:** per §5.0; first-challenge abandon→reactivation (UF-03 EC-015).

---

## MODULE C · Today / Habit

### SCR-18 · Today `/today` [MVP] ★ daily home
- **Purpose:** the daily habit surface; one mission, momentum (UF-06).
- **Target:** ACTIVATED. **Data:** today's mission, streak, readiness momentum, next roadmap item.
- **User actions:** start mission, continue, view readiness. **AI:** Challenge Generator selects mission; Mentor entry.
- **Primary CTA:** "Start today's mission" (one, clear). **Secondary:** "Something else" → catalog.
- **Empty:** (all done) "You're done for today — streak safe. Optional: one more?" (no dead end). **Error:** generator down→curated fallback. **Loading:** today-doc <1.5s. **Success:** mission complete→streak++, count-up, next CTA. **a11y:** single clear focal action, keyboard start.

---

## MODULE D · Readiness

### SCR-19 · Readiness overview `/readiness` [MVP] ★
- **Purpose:** the score home; composite + 8 dimensions + trend (Engine).
- **Data:** composite, level, subscores+CI, trajectory sparkline, top strengths/gaps.
- **User actions:** drill into a dimension, view history, act on a gap. **AI:** none (read); Engine computes upstream.
- **Primary CTA:** "Improve your weakest dimension" → roadmap/challenge. **Secondary:** "View history."
- **Empty:** (pre-baseline) prompt to assess. **Error:** n/a. **Loading:** cached instant. **Success:** n/a. **a11y:** dimensions as list + values (not chart-only); provisional shown as label+shape.

### SCR-20 · Dimension detail `/readiness/:dimension` [MVP]
- **Purpose:** transparency for one dimension: level, evidence, gap, next step.
- **Data:** subscore+CI, evidence lineage ("why this score"), recommended actions.
- **User actions:** view evidence, start a targeted challenge. **AI:** none (Score DNA read).
- **Primary CTA:** "Practice this dimension." **Secondary:** "See evidence." **Empty:** low-evidence→"do work to sharpen this" + CTA. **a11y:** evidence list semantic.

### SCR-21 · Readiness history `/readiness/history` [MVP]
- **Purpose:** momentum over time (trajectory), North-Star felt personally.
- **Data:** snapshot series, transformations, level changes. **User actions:** scrub timeline, view a past snapshot.
- **AI:** none. **Primary CTA:** "Keep the momentum" → today. **Secondary:** none. **Loading:** line draws once (Brand §10.3). **a11y:** data table alternative to the chart.

---

## MODULE E · Roadmap

### SCR-22 · Roadmap `/roadmap` [MVP] ★ (full spec Part 9)
- **Purpose:** the ordered, transparent plan (UF-05). **Data:** ordered items, rationale, expected Δreadiness.
- **User actions:** start next, skip (re-ranks), regenerate (gated). **AI:** recommender ranks; generators supply items.
- **Primary CTA:** "Start next step." **Secondary:** "Why this plan?" (rationale). **Empty:** (weak dim, no content) nearest adjacent + honest note (EC-020). **Error:** gen weak→curated fallback. **Success:** item complete→re-rank + momentum. **a11y:** ordered list semantics, rationale accessible.

---

## MODULE F · Workflows (the doing)

### SCR-23 · Catalog `/workflows` [MVP]
- **Purpose:** browse curated challenges/workflows by facet. **Data:** catalog, facets, difficulty, dimension tags.
- **User actions:** filter, preview, start; open BYOW. **AI:** none (browse). **Primary CTA:** "Start challenge." **Secondary:** "Bring your own workflow."
- **Empty:** (filtered to none) "no match — try adjacent" + reset. **Loading:** cached. **a11y:** filter controls labeled, list semantics.

### SCR-24 · Challenge detail `/workflows/:id` [MVP]
- **Purpose:** set expectations: goal, rubric, dimension, time. **User actions:** read, start (bring artifact/sample).
- **AI:** none. **Primary CTA:** "Start — use my work." **Secondary:** "Use a sample." **a11y:** per §5.0.

### SCR-25 · Challenge workspace `/work/:attemptId` [MVP] ★★ core "doing" surface
- **Purpose:** transform real work with AI; capture evidence (UF-07).
- **Target:** ACTIVATED. **Data:** artifact (upload/paste/create) or sample, rubric, versions, inline AI.
- **User actions:** bring artifact, iterate with Mentor + Prompt Optimizer, submit, review feedback, resubmit, add-to-portfolio/share.
- **AI actions:** Mentor (coach), Prompt Optimizer (explains), Reviewer (rubric feedback), Engine (attribution-aware score update).
- **Primary CTA:** "Submit for review." **Secondary:** "Ask the Mentor" / "Save draft."
- **Empty:** (no artifact) clear "bring or create" prompt. **Error:** AI outage→Mentor→KB, Reviewer defers (never blocks); oversize→reject with guidance; net loss→autosave. **Loading:** review async (notify, ≤60s), streamed Mentor. **Success:** "See what improved" — before/after + Δscore + evidence; then curate/share CTA (no dead end). **a11y:** editor keyboard-operable, AI content labeled, focus management on async results.

### SCR-26 · BYOW builder `/workflows/build` [MVP]
- **Purpose:** bring an uncatalogued workflow; quality-gated (FR-044/045). **User actions:** describe steps, transform, submit.
- **AI:** Workflow Generator + Reviewer + quality gate. **Primary CTA:** "Run my workflow." **Secondary:** "Save."
- **Error:** below quality bar→doesn't score/enter Graph, explained (BR-031). **a11y:** per §5.0.

### SCR-27 · Projects list `/projects` / SCR-28 · Project workspace `/projects/:id` [MVP]
- **Purpose:** multi-session deep work (UF-10). **Data:** scope, artifacts[], reviews[], uplift.
- **User actions:** scope, work across sessions, submit, complete. **AI:** Mentor/Reviewer over time.
- **Primary CTA:** "Continue project" / "Complete." **Secondary:** "Add artifact." **Empty:** (none) "Start your first project" (PRO gate: 1). **Success:** completion→uplift + strong portfolio piece. **a11y:** per §5.0.

---

## MODULE G · Mentor

### SCR-29 · Mentor `/mentor` + `/mentor/:threadId` [MVP] ★ (full spec Part 10)
- **Purpose:** grounded coach; reduces Loop friction (UF-08). **Data:** thread history, grounding (profile/artifact/subscores/roadmap/KB).
- **User actions:** ask, apply guidance, act on suggested next step. **AI:** grounded Mentor; suggests actions; emits attributed signal.
- **Primary CTA:** contextual next action the Mentor suggests (e.g., "Start that challenge"). **Secondary:** "New thread."
- **Empty:** (no thread) suggested starters tied to current gap. **Error:** low-confidence→clarifying Q; outage→KB search. **Loading:** first token ≤3s, streamed. **Success:** exchange→completed action. **a11y:** streamed content SR-announced, AI labeled, message cap communicated softly.

---

## MODULE H · Community [MVP light]

### SCR-30 · Pods home `/community` / SCR-31 · Pod `/community/:podId` / SCR-32 · Post `/community/post/:id` [MVP] (full spec Part 11)
- **Purpose:** artifact-anchored peer feedback & belonging (UF-09). **Data:** pods, artifact-anchored posts, feedback.
- **User actions:** join pod, share artifact (permissioned), give/receive feedback. **AI:** none MVP (summarize [W2]).
- **Primary CTA:** "Share an artifact" / "Give feedback." **Secondary:** "Join pod."
- **Empty:** (small pod) seeded examples + "share the first." **Error:** unpermitted share→blocked; flagged→hidden pending. **a11y:** per §5.0.

---

## MODULE I · Portfolio

### SCR-33 · Portfolio editor `/portfolio` [MVP] ★ (full spec Part 13)
- **Purpose:** curate artifacts + readiness into proof (UF-11). **Data:** finalized artifacts, readiness display, handle, visibility.
- **User actions:** select artifacts, set readiness display, set handle, preview, publish.
- **AI:** none MVP (AI reviewer [W2]). **Primary CTA:** "Publish." **Secondary:** "Preview public page."
- **Empty:** (no artifacts) "Complete a challenge to add your first piece" → catalog. **Error:** publish pre-verify→blocked with verify CTA; handle taken→suggest; confidential selected→double-confirm. **Success:** published→share CTA (Identity Moment). **a11y:** per §5.0.

---

## MODULE J · Notifications & Settings

### SCR-34 · Notification center `/notifications` [MVP]
- **Purpose:** actionable updates, each deep-linked (UF-17). **User actions:** read, act, manage prefs. **AI:** none.
- **Primary CTA:** per-item deep link. **Secondary:** "Notification settings." **Empty:** "You're all caught up." **a11y:** list semantics, focus on new.

### SCR-35–40 · Settings `/settings/*` [MVP]
- Screens: **profile, account (export/delete), notifications, privacy-consent, security (sessions/MFA), billing.**
- **Purpose:** self-serve control (UF-19/20). **User actions:** edit fields, toggle consent, manage sessions/MFA, manage plan, export/delete.
- **AI:** none. **Primary CTA:** "Save." **Secondary:** context (e.g., "Export data"). 
- **Error:** invalid field inline; profession change→confirm re-baseline (BR-013); delete→grace confirm. **Success:** saved toast. **a11y:** grouped fieldsets, clear destructive-action confirmation, per §5.0.

---

## MODULE K · Enterprise [W3] & Internal [MVP-internal]

### SCR-41–45 · Enterprise `/org/:id/*` [W3] (full spec Part 14)
- Reserved: **org dashboard, teams, members, org settings, org billing.** Team rollups k-anonymous; individual portability preserved.

### SCR-46–51 · Internal Zone F (separate app) [MVP-internal] (dashboards in Part 7)
- **Curation** (author/QA workflows), **Item bank** (assessment items), **Moderation** (flag queue), **Score-Ops console** (validity, audited corrections), **Support** (scoped impersonation), **Admin** (config/flags/users). Separate auth + mandatory MFA (PRD-1 §10.2).

---

# PART 6 — COMPLETE USER FLOWS (every click, signup → AI-Ready)

> The canonical happy path plus the critical branches, click-by-click. Interaction-level (screens + actions + system/AI responses + state). Aligns to PRD-2 flows UF-01…UF-20 but at click granularity.

## 6.1 The master flow: Visitor → AI-Ready

```
[A] LAND
 └▸ click "Find your AI readiness"                         → /signup
[AUTH] SIGN UP
 └▸ choose OAuth (1 click) OR email+pw → verify            → REGISTERED → /onboarding
[B] ONBOARD
 ├▸ pick profession (1 tap) → "Continue"                   → profile
 ├▸ fill experience/tools/goals → "Continue"               → consent
 ├▸ accept consent(a); toggle consent(b) → "Agree"         → assessment
 ├▸ answer adaptive items (~N) [+optional artifact]        → integrity screen (invisible)
 │    system: Engine computes provisional baseline
 ├▸ SCORE REVEAL: view composite/level/8 dims + CI
 │    └▸ "See my roadmap"                                   → roadmap intro
 ├▸ ROADMAP INTRO: view the path → "Start my first challenge" → /work/:id
 ├▸ FIRST CHALLENGE (Aha):
 │    ├▸ bring/create artifact
 │    ├▸ iterate with Mentor (inline) + Prompt Optimizer
 │    ├▸ "Submit for review" → Reviewer feedback (async, fast)
 │    ├▸ system: Engine attribution-aware update → Δscore
 │    └▸ "See what improved" (before/after + Δscore + evidence)  ★ ACTIVATION
 │         system: User.status = ACTIVATED
 └▸ "Continue to Today"                                     → /today
[C] HABIT LOOP (repeat daily)
 ├▸ TODAY: "Start today's mission" → /work/:id
 │    └▸ transform → submit → Δscore → next CTA → streak++
 ├▸ (periodic) reassess or targeted dimension challenge from Roadmap/Readiness
 ├▸ MENTOR: ask → apply → act on suggested challenge
 └▸ momentum accrues → level up (L1→L2→…)
[PROOF] BECOME "AI-READY" (reach target level w/ established confidence)
 ├▸ PORTFOLIO: curate best artifacts + readiness → "Publish"  ★ IDENTITY MOMENT
 ├▸ share /p/:handle (recruiter/manager/network)
 └▸ [W2] claim Certification (once validity gate met)
[ADVOCACY]
 └▸ weekly transformation report → share → refer → pods
```

## 6.2 Critical branch flows (click-level)

**Abandon & resume (any onboarding step):**
```
close mid-assessment → return → app routes to ONBOARDING_INCOMPLETE
 → lands on the exact next incomplete step (not restart)   [PRD-2 GL-2]
```

**AI outage during a challenge:**
```
"Ask the Mentor" → provider down
 → Mentor: "I can't reach my full brain right now — here's the relevant guide"
 → "Submit for review" → Reviewer defers: "Manual/mentor review suggested; your work is saved"
 → user still completes; score updates when service returns   [never blocks, XP-3]
```

**Low attribution (AI did most of it):**
```
submit artifact that is largely AI-generated
 → Engine: minimal score move + Mentor coaching note:
   "This is strong AI output — let's build *your* judgment on top so it counts."   [BR-063]
```

**Confidential artifact:**
```
upload NDA doc → banner: "Private by default. This won't be shared or used beyond your score
 unless you choose to." → process-only; excluded from Graph absent consent(b)   [FR-051]
```

**Plan gate hit (never mid-first-loop):**
```
Pro user exceeds monthly challenge gate → soft stop:
 "You've done a lot this month 👏 Upgrade for unlimited, or continue tomorrow."
 → NEVER interrupts the first complete loop   [BR-002]
```

## 6.3 Flow laws (interaction)
1. Every step commits; every flow resumes (XP-8).
2. Every terminal screen has a forward CTA (XP-3).
3. The Aha (before/after + Δscore) must occur in the first session.
4. AI steps stream and degrade; they never gate progress.
5. Consent and confidentiality are surfaced *at the moment of relevance*, not buried.

---

# PART 7 — DASHBOARD EXPERIENCE

> Five audiences. Each dashboard answers *"what should I do next?"* first, *"how am I doing?"* second. No vanity metrics (Bible Gate 4).

## 7.1 Learner dashboard (= Today + Readiness) [MVP] ★

**Primary question:** *"What's my one move today, and is it working?"*

```
┌ TODAY ────────────────────────────────────────────────┐
│ Good morning, {name}.        [ ⟠ L2 · 58 ▲+3 ]          │
│ ┌── Today's mission ───────────────────────────────┐   │
│ │ {5–15 min challenge}      dimension: {X}          │   │
│ │            [ Start today's mission ]  ← ONE CTA   │   │
│ └───────────────────────────────────────────────────┘   │
│ streak: 6 days ●●●●●●○     momentum: ▲ this week          │
│ next up: {roadmap item}    ·  Ask the Mentor →           │
└──────────────────────────────────────────────────────────┘
```
| Element | Behavior |
|---|---|
| Mission card | one only; start = one tap into workspace |
| Readiness chip | persistent; provisional shown honestly |
| Streak | momentum without shame; longest preserved |
| Next-up | the roadmap's next item, one glance |
| Empty (done today) | "Done for today — streak safe." + optional "one more" |

**Do NOT** put settings, billing, or secondary analytics here. One focal action.

## 7.2 Mentor dashboard [W2]

**Primary question:** *"Whose work needs me, and is my coaching working?"*
```
┌ MENTOR ───────────────────────────────────────────────┐
│ Review queue (3)            [ ⟠ mentor reputation ]     │
│ • {mentee} · {artifact} · waiting 4h   [ Review ]       │
│ Impact: attributed uplift ▲ · mentees active · earnings │
└──────────────────────────────────────────────────────────┘
```
| Element | Behavior |
|---|---|
| Review queue | prioritized by wait + fit |
| Impact panel | **attributed mentee uplift** (the differentiator) |
| Reputation | earned from real outcomes, not volume |
| Empty | "Queue clear — browse pods to help." |

## 7.3 Creator dashboard [W2]

**Primary question:** *"How is my content performing, and what should I make next?"*
```
┌ CREATOR STUDIO ───────────────────────────────────────┐
│ My workflows (published / in review / draft)            │
│ • {workflow} · adoptions ▲ · avg uplift · rating        │
│ Suggested to author: {gap dimension with low content}   │
│ Earnings · payout status                                │
└──────────────────────────────────────────────────────────┘
```
| Element | Behavior |
|---|---|
| Content performance | adoption + **measured uplift**, not views |
| Authoring gaps | system suggests high-demand, low-supply dimensions |
| Curation status | draft→review→published pipeline visible |

## 7.4 Enterprise dashboard [W3]

**Primary question:** *"Where does my team stand, and who's at risk?"*
```
┌ ORG · {name} ─────────────────────────────────────────┐
│ Team readiness distribution   ·   at-risk groups (k≥5)  │
│ dimension heatmap by team     ·   momentum trend         │
│ tie-to-outcome (ROI) [config] ·   assign / nudge         │
└──────────────────────────────────────────────────────────┘
```
| Element | Behavior |
|---|---|
| Distribution | aggregate readiness; **k-anonymity** (no group <k) |
| At-risk | teams/dimensions needing attention |
| Individual privacy | governed by consent + policy; individuals keep portable scores |
| No surveillance framing | growth-oriented, never punitive |

## 7.5 Admin dashboard (Zone F, internal) [MVP-internal]

**Primary question:** *"Is the system healthy, fair, and trustworthy?"*
```
┌ INTERNAL OPS ─────────────────────────────────────────┐
│ SCORE VALIDITY CONSOLE ★  score↔outcome · drift · DIF   │
│ integrity queue · moderation queue · curation pipeline  │
│ item-bank health · funnel/activation · feature flags     │
└──────────────────────────────────────────────────────────┘
```
| Element | Behavior |
|---|---|
| Validity console | **the most important internal surface** (Bible §3.4) |
| Queues | integrity, moderation — human-in-the-loop |
| Corrections | SCORE-OPS only, audited (never inflate) |
| Separation | split roles; separate auth + MFA |

## 7.6 Dashboard laws
1. Next action first, status second.
2. No vanity metrics (must map to real value — Gate 4).
3. One focal action per dashboard (XP-1).
4. Readiness/momentum always honest (provisional labeled).
5. Role-appropriate only (no learner sees ops; no manager sees raw individual data without consent).

---

# PART 8 — ASSESSMENT EXPERIENCE

**Goal:** an *insightful mirror*, not an exam. The user should leave thinking *"that understood me,"* not *"I was tested."*

## 8.1 Experience principles
| Principle | Design |
|---|---|
| Feels diagnostic, not judgmental | framing copy: "This finds your starting point, honestly." |
| Adaptive & respectful of time | CAT targets least-certain dimensions; ends when confident enough (Engine 5) |
| Real work welcomed | optional artifact upload deepens signal (never required) |
| Honest about uncertainty | provisional/wide-CI shown; "we'll sharpen this as you work" |
| Never punitive | no visible timer that penalizes; pause/resume anytime |

## 8.2 Flow & states
```
intro ("~X min, honest baseline, pause anytime")
 → adaptive items (scenario/judgment; one per screen; progress dots not %)
 → [optional] "Add a real artifact for a sharper read?" (skippable)
 → invisible integrity screen
 → "Building your readiness…" (brief, honest)
 → SCORE REVEAL
```
| State | Behavior |
|---|---|
| Loading item | <500ms; skeleton if slower |
| Pause/exit | "Saved — resume anytime" (resumable) |
| Interruption | returns to next item, no restart |
| Expiry | checkpoint restart, not full restart |
| Integrity flag | quarantined silently → provisional hold; user sees honest "we're double-checking a few things" if needed |
| Low evidence | wide-CI provisional score, clearly labeled |

## 8.3 Item interaction rules
- One item per screen; clear scenario; no trick framing.
- No answer keys ever shown (BR-060).
- "Not sure" is a valid, non-penalized signal (informs CI).
- Progress shown as **dots/steps**, never a misleading %.

## 8.4 a11y
SR-navigable items, keyboard-only completion, no time pressure for AT users, reduced-motion reveal.

---

# PART 9 — ROADMAP EXPERIENCE

**Goal:** *kill overwhelm.* The user always knows the **one next thing** and **why**.

## 9.1 Principles
| Principle | Design |
|---|---|
| One next step, always | the top item is unmistakable |
| Transparent | every item shows rationale + expected Δreadiness (Engine 12.3) |
| Adaptive | re-ranks on score change / skip |
| Goal-aware | blends weakest-dimension targeting with user goals (BR-042) |
| Never a wall of tasks | show next 1 + upcoming few, not 50 |

## 9.2 Structure
```
┌ ROADMAP ──────────────────────────────────────────────┐
│ NEXT  ▸ {item}   dim: {X}   ~{time}   expected ▲{Δ}     │
│         [ Start ]   ·  "Why this?" → rationale           │
│ UPCOMING (3)                                            │
│  ▹ {item}   ▹ {item}   ▹ {item}                          │
│ COMPLETED (collapsed)                                    │
└──────────────────────────────────────────────────────────┘
```
| State | Behavior |
|---|---|
| Empty for a dimension | nearest adjacent + honest curation-gap note (EC-020) |
| Skip | records, re-ranks, "we'll bring this back" |
| Regenerate | Pro cadence-gated; Pro+ on demand |
| All done | "You're ahead of plan — reassess or push a dimension" (no dead end) |

## 9.3 Transparency interaction
"Why this?" expands: *targets your weakest dimension (X), builds toward L{n}, ~{time}, expected ▲{Δ}.* Builds trust in the machine (XP-6).

---

# PART 10 — AI MENTOR EXPERIENCE

**Goal:** a *grounded coach that moves you to action* — never a generic chatbot, never a ghostwriter.

## 10.1 Principles
| Principle | Design |
|---|---|
| Grounded | every reply references your context (artifact/score/roadmap/KB) |
| Action-oriented | ends with a concrete next step, often a CTA |
| Coach, not ghostwriter | guides, critiques, annotates — won't wholesale do the work (BR-050) |
| In-domain | readiness/workflow scope; redirects off-topic |
| Honest | low confidence → clarifying question or resource, never hallucination |
| Builds skill | Prompt Optimizer *explains* improvements |

## 10.2 Interaction model
```
context-aware entry (from Today / workspace / readiness gap)
 user asks ─▶ Mentor grounds + responds (streamed) ─▶ suggests next action [CTA]
 apply ─▶ (often opens workspace/challenge) ─▶ behavioral signal → score (attributed)
```
| State | Behavior |
|---|---|
| Empty thread | suggested starters tied to current gap ("Improve your PRD's AI-review step") |
| Streaming | first token ≤3s; typing indicator; can stop |
| Low confidence | asks a clarifying question / offers a resource |
| Outage | "Full brain unreachable — here's the relevant guide" (KB fallback) |
| Coach boundary | "I'll guide you to write it — here's the first move" (not the finished text) |
| Message cap (Pro) | soft, never mid-first-loop; upgrade path |
| PII/secret pasted | handled per trust floor; not leaked to Graph |

## 10.3 What the Mentor never does
- Never writes the whole artifact and calls it the user's.
- Never returns a confident answer it isn't grounded for.
- Never nags or upsells mid-task.
- Never leaves the user without a next step.

## 10.4 a11y
Streamed text announced to SR politely; AI content labeled; keyboard send; stop control reachable.

---

# PART 11 — COMMUNITY EXPERIENCE

**Goal:** *artifact-anchored belonging* — peers improving real work together, not a free-chat forum.

## 11.1 Principles
| Principle | Design |
|---|---|
| Anchored to work | every post references an artifact (health guardrail) |
| Peer, not broadcast | pods by profession/workflow; small, high-signal (MVP) |
| Safe | private-by-default sharing; explicit permission; light moderation |
| Generous | feedback-giving is celebrated and (later) reputation-building |

## 11.2 Structure & interactions
```
Pods (by profession/family) → Pod feed (artifact-anchored posts)
 share artifact (permissioned) → peers give structured feedback
 give feedback → contributes to belonging/reputation
```
| State | Behavior |
|---|---|
| Empty/small pod | seeded examples + "share the first artifact" |
| Share confidential | explicit re-consent + double-confirm (BR-064) |
| Flagged content | hidden pending MOD; author notified |
| Free-chat drift | nudged back to artifact-anchoring (guardrail) |

## 11.3 Health guardrails (UX-enforced)
- Post composer requires an artifact reference.
- Feedback prompts are structured (what worked / what to improve).
- No follower-count vanity; value = feedback quality + uplift.

---

# PART 12 — WORKFLOW EXPERIENCE (the core "doing")

**Goal:** the moment real work becomes measurably better — the heart of the product.

## 12.1 Principles
| Principle | Design |
|---|---|
| Real artifact first | bring/paste/create your own; sample only as fallback |
| Visible transformation | before/after + Δscore is the payoff, always shown |
| Human drives, AI assists | contribution visible; coach boundary |
| Evidence-producing | every meaningful action captured (provenance) |
| No dead end | after completion: curate / share / next challenge |

## 12.2 The workspace interaction arc
```
open challenge → read rubric → BRING ARTIFACT
 → transform (Mentor + Prompt Optimizer inline; edits/provenance captured)
 → "Submit for review" → Reviewer (rubric-grounded, honest)
 → Engine attribution-aware update
 → "SEE WHAT IMPROVED": before│after · Δscore · evidence · what you did
 → [ Add to portfolio ]  [ Share to pod ]  [ Next challenge ]   ← no dead end
```
| State | Behavior |
|---|---|
| Empty (no artifact) | clear "bring or create" prompt; sample offered |
| Iterating | autosave; versions kept; AI content labeled |
| AI outage | Mentor→KB; Reviewer defers; user still completes |
| Oversize/format | rejected with conversion guidance |
| Low attribution | minimal score move + coaching note |
| Resubmit loop >N | cap + suggest mentor/human review |
| Success | transformation shown; readiness uplift; durable artifact |

## 12.3 The "before/after" as the emotional core
This screen *is* the product's promise made visible. It must be unmissable, honest, and celebratory-without-hype (single ember accent, count-up Δ, evidence one tap away).

---

# PART 13 — PORTFOLIO EXPERIENCE

**Goal:** turn accumulated proof into **professional identity** — the Identity Moment.

## 13.1 Principles
| Principle | Design |
|---|---|
| Private by default | nothing public until the user publishes |
| Curated best | user chooses; not an auto-dump of everything |
| Honest readiness | provisional labeled; no inflated claims |
| Shareable proof | recruiter/manager-viewable public URL |
| Confidential-safe | confidential artifacts require explicit inclusion + double-confirm |

## 13.2 Interaction arc
```
/portfolio (private editor)
 select artifacts → choose readiness display → set handle → PREVIEW /p/:handle
 → "Publish" (requires verified email) → public URL → SHARE   ★ Identity Moment
```
| State | Behavior |
|---|---|
| Empty | "Complete a challenge to add your first piece" → catalog |
| Provisional score display | shows CI / "provisional" label (honesty) |
| Handle taken | suggestions |
| Confidential selected | double-confirm exposure warning |
| Publish pre-verify | blocked with verify CTA |
| Deleted/suspended | public page deactivated |

## 13.3 The public page (recruiter view)
Loads fast (CDN), leads with curated artifacts + honest readiness, no login wall to view. This is the top-of-funnel *and* the advocacy engine.

---

# PART 14 — ENTERPRISE EXPERIENCE [W3]

**Goal:** *growth-oriented* team readiness — never surveillance. Individual proof, aggregated with consent.

## 14.1 Principles (reserved)
| Principle | Design |
|---|---|
| Individual-first | personal Loop never disrupted by org context (layer law) |
| Consent-governed visibility | individual→admin visibility per consent + policy |
| Privacy by design | k-anonymous rollups; no group < k |
| Portable | personal score/portfolio remain the user's on deprovision |
| Outcome-tied, not punitive | readiness framed as development, growth, enablement |

## 14.2 Admin interactions (reserved)
invite/provision (SSO/SCIM) → view distribution + at-risk → assign/nudge (respecting consent) → tie to outcomes. **Never** exposes raw individual data without consent; **never** frames as monitoring.

## 14.3 Member experience (reserved)
Joins org; personal Loop intact; sees what the org can/can't see (transparency); can opt out of visibility per policy.

---

# PART 15 — NOTIFICATION EXPERIENCE

**Goal:** drive the habit and surface *real progress* — never engagement-farm (Bible AG7, Gate 4).

## 15.1 Principles
| Principle | Design |
|---|---|
| Every notification is actionable | deep-links to the exact Loop step, never a hub |
| One nudge, not many | hard daily cap on behavioral notifs; batched digests |
| Honest triggers | fire on real events (score moved, review ready, streak risk, roadmap step) |
| Respectful | quiet hours, user-set daily-mission time, easy granular control |
| Reactivation is gentle | a single low-pressure nudge, never guilt |

## 15.2 Notification taxonomy
| Type | Trigger | Channel default | Deep-link |
|---|---|---|---|
| N-DAILY | daily mission ready | push/in-app (at chosen time) | → /work (mission) |
| N-SCORE | score/level changed | in-app + push | → /readiness |
| N-REVIEW | reviewer feedback ready | in-app + push | → /work/:id |
| N-STREAK | streak at risk | push (once, pre-quiet-hours) | → today's mission |
| N-ROADMAP | new next step | in-app | → /roadmap |
| N-POD | feedback/mention | in-app | → post |
| N-WEEKLY | transformation report | email | → /readiness/history |
| Transactional | verify/reset/receipt/security | email (non-optout) | → context |
| N-REACTIVATE | dormancy | email/push (single) | → resume step |

## 15.3 Control & states
| Element | Behavior |
|---|---|
| Preferences | per channel × type; quiet hours; mission-time picker |
| Frequency cap | behavioral notifs hard-capped/day; excess digested |
| Empty center | "You're all caught up." |
| Guardrail | a notification type that doesn't convert to a Loop step is revised/killed (Gate 4) |

## 15.4 Weekly transformation report (retention signature)
A screenshottable weekly artifact: readiness movement, transformations, time-saved, next focus. Proof + momentum in one — the healthiest possible re-engagement hook.

---

# PART 16 — MOBILE EXPERIENCE

**Goal:** the **daily habit** device. Mobile is for *doing today's loop and checking momentum* — not deep authoring.

## 16.1 Principles
| Principle | Design |
|---|---|
| Habit-first | Today + Mentor are the mobile core |
| Thumb-reachable | primary CTA in bottom third; bottom-tab nav |
| Short loops | sub-15-min missions fit a commute |
| Progressive disclosure | complex tables reflow to cards; no dense grids |
| Parity of value, not layout | full authoring lives on desktop; mobile handles quick transforms + review |

## 16.2 Mobile-optimized surfaces
| Surface | Mobile treatment |
|---|---|
| Today | full-screen mission card, one CTA |
| Mentor | native chat ergonomics, streamed, voice-ready [future] |
| Readiness | dimension list (cards), sparkline; tables → stacked cards |
| Workspace | quick transform + review; heavy multi-artifact projects nudge to desktop |
| Community | feed of artifact cards |
| Notifications | push-driven deep-links |

## 16.3 Mobile interaction rules
- Bottom-tab nav ≤5 (Today, Readiness, Mentor, Work, You).
- One primary action per screen, thumb-zone.
- Body text never <16px; targets ≥44px.
- Data tables reflow to cards or horizontal-scroll with sticky headers.
- Offline: draft autosave + queued mission completion (Arch NFR-O).
- Respect reduced-motion; no hover-dependent affordances.

## 16.4 What mobile intentionally defers
Deep BYOW building, large multi-artifact projects, portfolio fine-curation, enterprise admin — available but gently pointed to desktop for the best experience.

---

# PART 17 — DESKTOP EXPERIENCE

**Goal:** the **workshop** — where deep work, authoring, and analysis happen.

## 17.1 Principles
| Principle | Design |
|---|---|
| Density with clarity | sidebar nav + persistent readiness; instrument feel (Brand §5.5) |
| Deep work | full workspace: multi-panel artifact + Mentor + rubric |
| Power-user speed | command palette (⌘K) [V1], keyboard shortcuts |
| Multi-context | projects, portfolio curation, analysis, admin |

## 17.2 Desktop-optimized surfaces
| Surface | Desktop treatment |
|---|---|
| Workspace | multi-panel: artifact editor │ Mentor │ rubric/feedback |
| Readiness | full dashboard: composite + 8 dims + trajectory + evidence |
| Roadmap | plan + rationale side-by-side |
| Portfolio | drag-to-curate editor + live preview |
| Enterprise/Admin [W3/internal] | dense dashboards, tables, consoles |

## 17.3 Desktop interaction rules
- Left sidebar persistent; readiness chip always visible.
- Multi-panel workspaces keep artifact primary, AI secondary.
- Keyboard shortcuts for submit/next/ask; ⌘K global.
- High-density tables allowed (with clarity), unlike mobile.
- Hover states are enhancements, never the only affordance (touch-laptop safe).

## 17.4 Responsive strategy
Single responsive web app (PRD-1); breakpoints reflow, not rebuild. Mobile = focused subset; desktop = full workshop. Feature parity of *value*; layout differs by context (XP: right tool, right place).

---

# PART 18 — DESIGN HEURISTICS

> The UX heuristics AI Foundry is measured against (Nielsen-grounded, extended for AI + trust). Every screen review checks these.

| # | Heuristic | AI Foundry expression |
|---|---|---|
| H1 | Visibility of system status | readiness/momentum always visible; AI streaming shows progress; scores show confidence |
| H2 | Match system ↔ real world | vocabulary of work (workflows/artifacts/readiness), not school (courses/grades) |
| H3 | User control & freedom | resumable, editable, exportable, deletable; easy undo; easy exit |
| H4 | Consistency & standards | one component system; consistent nav; consistent AI labeling |
| H5 | Error prevention | confirm destructive/heavy actions; validate early; private-by-default |
| H6 | Recognition over recall | roadmap surfaces the next step; no need to remember where you were |
| H7 | Flexibility & efficiency | shortcuts/⌘K for power users; simple defaults for new users |
| H8 | Aesthetic & minimalist | one focal point; one ember; whitespace (Brand §13) |
| H9 | Help users recover from errors | plain-language errors + a next action; AI degrades gracefully |
| H10 | Help & documentation | contextual help; Mentor/KB grounded answers in-context |
| **H11 (AI)** | **AI transparency** | AI content labeled; grounding visible; confidence honest |
| **H12 (AI)** | **AI controllability** | user directs; coach boundary; can override/redo |
| **H13 (Trust)** | **Evidence & consent legibility** | "why this score" one tap; consent + confidentiality always clear |
| **H14 (Motivation)** | **Momentum visibility** | progress felt daily; honest, non-shaming; no dead ends |

---

# PART 19 — COMMON UX MISTAKES TO AVOID

> Anti-patterns. Each is a *do-not*, with the correct move. Enforced in design review.

| # | Mistake (do NOT) | Do instead |
|---|---|---|
| 1 | Present as a course catalog / LMS | lead with the Loop + real work + proof |
| 2 | Open on a chat box | open on Today/Readiness; Mentor lives in work |
| 3 | Show the score as a cold grade | frame as mirror + path; show confidence; never shame |
| 4 | Hide uncertainty (fake precision) | show CI / provisional honestly |
| 5 | Let AI silently do the work | keep contribution visible; coach boundary |
| 6 | Wall of tasks / overwhelming roadmap | one next step + a few upcoming |
| 7 | Dead-end screens (empty/success/error with no CTA) | every state has a forward action |
| 8 | Gate the first loop / paywall the Aha | first complete loop always free |
| 9 | Nag with notifications | one actionable nudge; deep-link; caps |
| 10 | Bury consent / surprise-share work | private by default; consent at moment of relevance |
| 11 | Spinners everywhere / blocking on AI | skeletons; async review; graceful AI fallback |
| 12 | Vanity metrics (followers, views) | value metrics (uplift, transformation, readiness) |
| 13 | Dense mobile tables | reflow to cards; thumb-zone CTA |
| 14 | Two accents / decorative clutter | one ember; whitespace; one focal point |
| 15 | Restart flows on drop-off | resume at exact step |
| 16 | Celebrate with confetti/hype | honest, restrained "see what improved" |
| 17 | Make evidence/appeals invisible | "why this score" + lineage one tap away |
| 18 | Force profession/heavy changes silently | confirm + explain re-baseline |
| 19 | Color-only status | pair with icon/label/shape |
| 20 | Treat enterprise as surveillance | growth framing; k-anonymity; portability |

---

# PART 20 — SCREEN PRIORITY

> Every screen ranked into **MVP · V1 · V2 · Future**, with rationale. MVP = required for the first complete Loop + activation (Bible §18 definition-of-done). Ranking aligns to PRD-2 waves.

## 20.1 MVP (launch-blocking — the Loop must work end-to-end)
| Screen | Why MVP |
|---|---|
| Landing, Role landing, Pricing | acquisition + correct mental model |
| Signup, Login, Verify, Reset, MFA | access + trust floor |
| Onboarding: profession, profile, consent, assessment, score-reveal, roadmap-intro, first-challenge | the activation path |
| Today | the daily habit surface |
| Readiness overview, Dimension detail, History | the "why" / the mirror |
| Roadmap | kills overwhelm |
| Catalog, Challenge detail, **Workspace** | the core doing surface |
| BYOW builder | Graph fuel (MVP-light ok) |
| Projects list + workspace | depth + portfolio pieces |
| Mentor | the daily driver |
| Community (pods, pod, post) — light | belonging (light MVP) |
| Portfolio editor + public `/p/:handle` | the proof / Identity Moment |
| Notification center + settings | control |
| Settings: profile, account, notifications, privacy-consent, security, billing | self-serve trust + monetization |
| Internal (Zone F): validity console, integrity queue, curation, item-bank, moderation, support, admin | run the system safely |

## 20.2 V1 (fast-follow — deepen engagement & proof)
| Screen | Why V1 |
|---|---|
| Command palette (⌘K) | power-user speed |
| Weekly transformation report surface | retention + proof |
| Reassessment flow polish | validity maintenance |
| Richer dimension-evidence views | trust deepening |
| Portfolio enhancements (ordering, themes) | stronger proof |
| Community feedback structuring + reputation seed | health + supply |

## 20.3 V2 (Wave 2 — flywheels & credential)
| Screen | Why V2 |
|---|---|
| Mentor dashboard + review queue [W2] | human-mentor flywheel |
| Creator Studio (authoring, performance, payouts) [W2] | supply flywheel |
| Certification claim + public verify [W2] | credential (validity-gated) |
| Global search | discovery at scale |
| AI Portfolio Reviewer | proof quality |
| Community summarization/moderation AI | scale |

## 20.4 Future (Wave 3–4 — enterprise & scale)
| Screen | Why Future |
|---|---|
| Enterprise: org dashboard, teams, members, org settings, org billing [W3] | after individual proof |
| SSO/SCIM admin, governance, local validation [W3] | enterprise trust |
| Native mobile app (if validated) [open Q12] | platform expansion |
| In-tool integrations (edit real Jira/GitHub) [W2/W3] | deeper real work |
| Multi-org benchmarks, ROI analytics [W4] | scale/enterprise |

## 20.5 Priority laws
1. Nothing ships MVP that isn't required for the first complete Loop + activation.
2. The Aha (workspace before/after) and the Identity Moment (portfolio publish) are non-negotiable MVP.
3. Trust surfaces (consent, evidence, security, validity console) are MVP, not later.
4. Flywheel surfaces (mentor/creator) wait for W2 by design (avoid cold-start over-build).
5. Enterprise waits for proof (W3) — never inverts the sequence.

---

## Appendix A — Screen ↔ Module ↔ Priority ↔ Flow traceability

| Screen | Module (PRD-2) | Priority | Primary flow (PRD-2) |
|---|---|---|---|
| Landing/Role/Pricing | Public | MVP | UF-01 |
| Signup/Login/Verify/Reset/MFA | M-01 | MVP | UF-01/02/18 |
| Onboarding set | M-02/03/18 | MVP | UF-03/04 |
| Today | M-05 | MVP | UF-06 |
| Readiness/Dimension/History | M-03 | MVP | UF-04/05 |
| Roadmap | M-04 | MVP | UF-05 |
| Catalog/Detail/Workspace/BYOW | M-06 | MVP | UF-07 |
| Projects | M-09 | MVP | UF-10 |
| Mentor | M-07 | MVP | UF-08 |
| Community | M-08 | MVP | UF-09 |
| Portfolio + public | M-10 | MVP | UF-11 |
| Notifications | M-16 | MVP | UF-17 |
| Settings (6) | M-18/17 | MVP | UF-19/20 |
| Mentor/Creator dashboards | M-14 | V2 | UF-12 |
| Certification | M-11 | V2 | UF-13 |
| Enterprise (5) | M-13 | Future | UF-15/16 |
| Internal (6) | M-15 | MVP-internal | — |

## Appendix B — Traceability to the knowledge base

| UX decision | Source |
|---|---|
| The Loop as the spine of IA/nav/flows | Bible §2 |
| Honest, non-shaming score UX + provisional treatment | Bible D9; Engine 8.6; Brand §3.8 |
| No dead ends; every state has a next step | Bible D2; PRD-2 GL-1 |
| Activation = Aha (workspace before/after) | Bible §15.2; PRD-2 UF-03 |
| Identity Moment = portfolio publish | Bible §11.2; PRD-2 UF-11 |
| Consent + confidentiality legibility | Bible C14; PRD-2 FR-051 |
| Coach-not-ghostwriter Mentor | Bible AG6; PRD-2 BR-050 |
| One nudge, deep-linked notifications | Bible AG7; PRD-2 M-16 |
| Screen inventory & waves | PRD-2 Parts B/A; Bible §9.4 |
| Vocabulary (workflows/readiness, not courses/grades) | Bible §1.3 (not-an-LMS) |
| Visual expression (one ember, whitespace, motion=measurement) | Brand §13/§10 |
| State-aware routing, resumability | PRD-1 §9; PRD-2 GL-2 |

---

### End of UX Bible v1.0

**What this document established:** the complete interaction architecture — the mental models to install (and the wrong ones to dispel); the zoned information architecture and full sitemap; the Loop-anchored navigation with a persistent readiness indicator; end-to-end journey maps with the two make-or-break moments (the Aha and the Identity Moment); a full screen inventory (every screen with purpose, users, data, actions, AI actions, CTAs, and empty/error/loading/success/a11y states); click-level flows from signup to AI-Ready; five role dashboards; deep experience specs for assessment, roadmap, mentor, community, workflow, portfolio, and enterprise; the notification, mobile, and desktop experiences; design heuristics; anti-patterns to avoid; and a full screen-priority ranking (MVP/V1/V2/Future) — all consistent with the Product Bible, PRD Parts 1–2, Readiness Engine, Brand System, and Engineering Architecture.

**This is interaction architecture, not UI. It is detailed enough that a UI designer can build the product without asking product questions — every screen's purpose, data, actions, states, and priority are specified.**

*Optimized for simplicity, trust, clarity, and long-term engagement. Extend it; do not dilute it.*
