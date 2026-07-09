# AI Foundry — Stitch Screen Prompt Pack

### Version 1.0 · Paste-ready Google Stitch prompts for every MVP screen, faithful to the Brand Design System & UX Bible

> **What this is:** a build tool, not a bible. One self-contained, paste-ready prompt per screen, so you can generate each UI in **Google Stitch** with output that matches the AI Foundry design language exactly. Every prompt is grounded in the **Brand Design System v1.0** (color, type, shape, the "1% Ember rule") and the **UX Bible v1.0** (screen purpose, data, actions, states, `SCR-nn` IDs).
>
> **How to use it (2 steps):**
> 1. **Once per Stitch project:** paste **§0 The Global Design System Block** into Stitch's theme/style/system field (or as the first message). This teaches Stitch the palette, type, shape, and rules so you don't repeat them.
> 2. **Per screen:** copy that screen's prompt (each starts with a one-line **STYLE ANCHOR** so it works even if pasted standalone) into Stitch, generate, iterate.
>
> **Order to build (matches the implementation plan):** Auth/Public → Onboarding → Today → Readiness → Roadmap → Workflows/Workspace → Mentor → Portfolio → Community → Notifications/Settings. Star ★ = highest-impact screens; build these first and most carefully.
>
> **Source of truth:** `Brand §0–4, §13` (design), `UX §5` (screen inventory), `UX §2–3` (IA/nav), `PRD-2 UF/M` (flows/modules). If Stitch output ever conflicts with the Brand System, the Brand System wins.

---

## 0. THE GLOBAL DESIGN SYSTEM BLOCK  *(paste this ONCE into Stitch's style/theme, or before your first screen)*

```
You are designing screens for "AI Foundry" — an AI-readiness operating system for professionals.
The feeling in 5 seconds: "This is serious and it's for me. Precise and premium — like a mission-critical
instrument — but warm enough to trust with my real work." Think Stripe/Linear/Notion precision with a
single warm ember spark. NOT a course platform, NOT a marketplace, NOT academic, NOT a chatbot.

── TWO SURFACE CONTEXTS (pick per screen) ──
• WARM / BRAND surface (landing, pricing, public portfolio, marketing): background Paper #F2EFE8, cards pure white #FFFFFF.
• COOL / PRODUCT surface (the app: dashboards, workspace, data): background Vapor #F5F7FA, cards pure white #FFFFFF.

── COLOR (use meaningfully, never decoratively) ──
• Text & structure: Deep Ink #14161A (all body text is Ink on light — never colored body text).
• SIGNATURE ACCENT — Ember #E1562A: the single "spark of transformation." ★THE 1% RULE: Ember appears exactly
  ONCE per screen, on the single most important element (primary CTA, or the readiness signal, or the Δ-improvement).
  Never scatter orange. For small ember text/dense buttons use Ember-700 #B23E18.
• Interactive / data / links: Signal Blue #2B5FFF (default), #0045DD (text-safe). Charts, selection, secondary actions,
  navigation use blue — blue does the calm work so ember stays rare.
• Live / calibrated / success status only: Calibration Mint #00C2A8 (rare).
• Borders/dividers/disabled: Steel #9AA3B2 (product borders #E7EBF1; paper borders #DBD5C7).
• Dark chips / code / tooltips: Slate #1C2333.

── TYPOGRAPHY ──
• Font: Geist (Geist Sans); fallback Inter. Headers Geist SemiBold 600, tight tracking. All-caps only for the wordmark/labels.
• ALL numerics, scores, metadata: JetBrains Mono — they read as instrument readouts and align like a table.
• Scale: display 48/56, page-title 32/40, card-title 24/32, sub 20/28, body 16/24, small 14/20.

── SHAPE, SPACE, DEPTH ──
• Master shape = the "squircle": rounded rectangles, corner radius 4–8px (product), larger for brand tiles.
• FLAT aesthetic: NO drop shadows, NO gradients on product surfaces. Depth = hairline borders + surface tint, not shadow.
• 8px spacing grid everywhere. Generous whitespace. One focal point per screen ("the instrument strategy").
• Row/list hover = subtle fill (Ink @ 4%), never a border pop.
• Every interactive element has a 2px Signal Blue focus ring.

── LOGO / MARK ──
• The mark is a black squircle "app tile" containing a blocky grotesque "F", with ONE small ember pixel low-left (the spark).
• Wordmark "AI FOUNDRY": geometric grotesque, all-caps, heavy (~700), tight tracking.

── VOICE (for any placeholder copy) ──
• Clinical, exact, encouraging, non-shaming. Vocabulary: readiness, score, level, dimension, evidence, artifact, the Loop.
• Never: grade, pass/fail, "course", "lesson". Uncertainty is shown honestly (confidence intervals, provisional tags), never hidden.

── UNIVERSAL RULES for every screen ──
• No dead ends: every empty/error/success state shows a forward action (CTA back into the work).
• Accessibility: WCAG-AA contrast, visible focus, keyboard-navigable, labels tied to inputs.
• Mobile-first responsive; the app is a calm instrument, not a busy dashboard.
```

> Below, each screen prompt is self-contained. The **STYLE ANCHOR** line repeats the essentials so a prompt still works if pasted alone. Replace `{…}` sample copy freely.

---

# MODULE A — AUTHENTICATION & PUBLIC  *(warm/brand surface)*

## SCR-01 · Landing `/` ★  — the 5-second pitch

```
STYLE ANCHOR: AI Foundry brand/warm surface — Paper #F2EFE8 background, white cards, Deep Ink #14161A text,
Geist type, JetBrains Mono for any numbers, ONE Ember #E1562A accent only, flat/no-shadow, 8px grid.

Design a premium marketing LANDING PAGE for "AI Foundry", an AI-readiness operating system for professionals.
Warm Paper #F2EFE8 background. Calm, confident, lots of whitespace — Stripe/Linear energy, NOT a course site.

Sections top to bottom:
1. Slim top nav: left = the AI Foundry mark (black squircle tile with a blocky "F" and one tiny ember pixel) + "AI FOUNDRY"
   wordmark (all-caps grotesque). Right = text links "For PMs / For Developers / For Marketers", "Pricing", and a
   Signal-Blue outline "Log in" + a solid Ember "Find your AI Readiness" button. (Ember appears ONCE — this CTA.)
2. Hero: big Geist SemiBold headline (48px) e.g. "Prove your AI readiness with real work." Sub-line 18px Ink-muted:
   "Not a course. An operating system that measures how you actually work with AI — and makes you provably better."
   Primary CTA already used ember above, so hero CTA is a Signal-Blue solid "Find your AI Readiness"; ghost secondary "See how it works".
3. The Loop strip: a horizontal 5-step diagram "assess → do real work → get measured → improve → prove", minimal line icons,
   Ink on white chips, connected by thin arrows. This is the product's spine — make it elegant, not busy.
4. Proof section: 2–3 clean "before → after" artifact cards showing a real work sample improving, each with a small mono
   Δ-readiness figure (e.g. "+7 readiness"). Cards are white, hairline border, flat.
5. A trust line: "Your work stays private. Your score is honest — we show the uncertainty." small, calm.
6. Footer: quiet, Ink on Paper, grouped links (Product, Company, Legal).

One ember moment total on the page. Everything else Ink + Signal Blue + Paper. No stock photos of students, no gradients.
Mobile: nav collapses to a menu; hero stacks; the Loop strip becomes vertical.
```

## SCR-02 · Role landing `/for/:role` — PM / Developer / Marketer

```
STYLE ANCHOR: AI Foundry brand/warm surface (Paper #F2EFE8), Deep Ink text, Geist, mono numbers, ONE Ember accent, flat, 8px grid.

Design a ROLE-SPECIFIC landing page (variant of the landing) tailored to one profession — e.g. "AI Foundry for Product Managers".
Same warm premium system. Hero headline speaks to that role's real work (e.g. "Turn your PM workflows into proof of AI readiness.").
Include a role-tailored version of the Loop and 2 before→after artifact examples relevant to that role (a PRD, a spec, a roadmap).
Single Ember CTA "Find your AI Readiness". Keep it calm and specific. Provide the same section rhythm as the landing but shorter.
```

## SCR-03 · Pricing `/pricing`

```
STYLE ANCHOR: AI Foundry brand/warm surface (Paper #F2EFE8), Deep Ink text, Geist, mono for prices, ONE Ember accent, flat, 8px grid.

Design a calm, premium PRICING page with three plans as white cards on Paper, hairline borders, NO gradients, NO price-shouting:
• Free — "Run the full first Loop, free." (emphasize: the first complete Loop is never blocked)
• Pro — everyday practice; list gated depth features.
• Pro+ — unlimited projects/pods, faster roadmap regeneration.
Prices in JetBrains Mono. Feature rows are quiet Ink text with subtle Signal-Blue check marks. The RECOMMENDED plan (Pro)
gets the single Ember accent — one ember-outlined card or one ember CTA. All other CTAs are Signal-Blue. A short honest FAQ below.
Mobile: cards stack. No dark patterns, no countdowns.
```

## SCR-04 · Signup `/signup`  &  SCR-05 · Login `/login`

```
STYLE ANCHOR: AI Foundry brand/warm surface (Paper #F2EFE8), Deep Ink text, Geist, ONE Ember accent, flat, 8px grid.

Design a focused SIGNUP screen (and its LOGIN twin). Centered white card on Paper, hairline border, generous padding.
• The mark + "AI FOUNDRY" wordmark at top of the card.
• Method buttons: "Continue with Google", "Continue with GitHub" (Signal-Blue outline, provider icons), a divider "or",
  then email + password fields with clear labels and helper text; password strength hint.
• Primary submit "Create account" is the SINGLE Ember button (signup's key action). A magic-link option link below.
• Small print: link to Terms/Privacy; "Already have an account? Log in".
States to show: inline field validation; a generic "that email can't be used — try logging in or resetting" error
(NEVER reveal whether an email exists); button loading spinner.
LOGIN twin: same layout, "Log in" ember button, "Forgot password?" link, generic error on failure, lockout-backoff notice.
Mobile: full-width card. Labels tied to inputs, keyboard-friendly, 2px blue focus rings.
```

## SCR-06/07/08 · Verify email · Reset password · MFA challenge

```
STYLE ANCHOR: AI Foundry brand/warm surface (Paper #F2EFE8), Deep Ink text, Geist, ONE Ember accent, flat, 8px grid.

Design three minimal, single-purpose UTILITY screens as centered white cards on Paper (generate as a small set):
1) VERIFY EMAIL: mark at top; headline "Check your email"; body "We sent a link to {email}."; a "Resend link" text button;
   a success variant "Email verified ✓" (the check in Calibration Mint) with an Ember "Continue" CTA.
2) RESET PASSWORD: "Set a new password" — two password fields with strength hint; Ember "Update password" CTA; success note
   "You're all set — sign in" (invalidates other sessions).
3) MFA CHALLENGE: "Enter your 6-digit code" — a clean 6-box code input (mono), "Verify" Ember CTA, "Use a recovery code" link.
All: calm, one ember action each, generic non-enumerating errors, keyboard focus, mobile full-width.
```

## SCR-09 · Public portfolio `/p/:handle` ★  — the proof surface (public)

```
STYLE ANCHOR: AI Foundry brand/warm surface (Paper #F2EFE8) for a premium public page, white cards, Deep Ink text,
Geist headers, JetBrains Mono for scores, ONE Ember accent, flat/no-shadow, 8px grid.

Design a PUBLIC PORTFOLIO page — a professional's shareable proof of AI readiness (like a premium personal site).
Layout:
• Header band: person's name (Geist SemiBold), role/profession, a short tagline, small avatar/monogram. To the right, a
  READINESS BADGE: a squircle chip showing their level + composite score in mono (e.g. "L3 · 71") — if provisional, mute it
  with a tilde "71~" and a small "provisional" tag (honesty rule). The badge is the ONE ember-touched element on the page.
• Selected work: a grid/list of ARTIFACT proof cards. Each card = title, one-line context, a small before→after indicator,
  and a mono Δ-readiness. White cards, hairline borders, flat. Clicking opens a detail (out of scope here).
• A quiet "How this is measured" link (transparency) and a subtle "Verify" affordance per artifact (employer verification).
• Footer: "Powered by AI Foundry" small + a soft "Build your own readiness" link.
Tone: credible, calm, premium — this is someone's professional reputation. No clutter, one focal accent.
Mobile: single column; badge under the name.
```

---

# MODULE B — ONBOARDING  *(transition to cool/product surface)*

## SCR-11 · Profession select ★

```
STYLE ANCHOR: AI Foundry PRODUCT/cool surface now — Vapor #F5F7FA background, white cards, Deep Ink text, Geist,
Signal Blue for selection, ONE Ember accent, flat, 8px grid, calm one-question-per-screen.

Design the first ONBOARDING step: "Which best describes your work?" — one clear question, three large selectable cards:
Product Manager · Developer · Marketer. Each card: an icon, the role name (Geist Medium), one line of context.
Selection state uses Signal Blue (blue border + blue-tint fill), NOT ember. A single Ember "Continue" CTA at the bottom.
Top: a slim progress indicator (step 1 of ~5) in Ink/Steel. Lots of whitespace. This sets the user's baseline & vocabulary.
Mobile: cards stack full-width. Keyboard selectable, focus rings.
```

## SCR-12 · Profile setup

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white card, Deep Ink, Geist, Signal Blue inputs, ONE Ember CTA, flat, 8px grid.

Design a minimal PROFILE SETUP step (progressive profiling — ask only what's needed): name, a unique handle (with live
availability check + mono handle preview "aifoundry.io/p/{handle}"), optional short role/seniority. Slim step progress at top.
Single Ember "Continue" CTA; "Skip for now" text link. One question-cluster, calm. Inline validation for handle uniqueness.
Mobile full-width. Focus rings, labeled inputs.
```

## SCR-13 · Consent ★  — the trust moment

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white card, Deep Ink, Geist, Signal Blue toggles, flat, 8px grid.
This screen is about TRUST — it must feel honest and calm, never a dark pattern. Minimal or NO ember (trust > accent here).

Design a CONSENT step that clearly separates two things with plain language:
• REQUIRED (to run the product): a short, honest statement of the minimal processing needed — presented as information, not a trap.
• OPTIONAL (toggle, default OFF): "Help improve AI Foundry's recommendations by contributing anonymized signals from your work."
  A clear, legible toggle (Signal Blue when on) with a one-line explanation and a "Learn what's shared" link.
Reassurance line: "Your actual work stays private. You can change this anytime in your Privacy settings. You can export or
delete everything." A single calm primary "Continue" CTA (Signal Blue, or a restrained Ember — pick one accent only).
Everything legible, no pre-checked opt-ins, no manipulation. Mobile full-width.
```

## SCR-14 · Assessment (baseline) ★  — feels insightful, not like an exam

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white card, Deep Ink, Geist, JetBrains Mono for any figures,
Signal Blue for selection/progress, ONE restrained Ember accent, flat, 8px grid. One question per screen.

Design the adaptive BASELINE ASSESSMENT screen. It must feel like an insightful diagnostic, NOT a school test.
Layout: a slim progress bar (Signal Blue) at top with a calm label ("Calibrating your readiness…"). A single scenario/question
in the center (Geist, readable), with 3–5 answer options as selectable rows/cards (blue selection state). A quiet
"one step at a time" pacing; a subtle "Pause — your progress is saved" affordance (resumable). Optional confidence/time is
captured invisibly. Primary "Next" is the single accent button. No score shown yet, no right/wrong feedback, no anxiety.
Empty/adaptive states: a gentle transition between items. Mobile: full-width single question.
```

## SCR-15 · Score reveal ★★  — the emotional first score

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white card, Deep Ink, Geist, JetBrains Mono for the score,
flat/no-shadow, 8px grid. THIS is the one screen where the readiness signal is THE ember moment.

Design the SCORE REVEAL — the user's first AI-readiness result. Emotional but honest, never shaming.
Center stage: a large READINESS DIAL/figure — composite score in big JetBrains Mono, the level (e.g. "Level 2 · Developing"),
and a clearly shown CONFIDENCE INTERVAL (e.g. "58 · range 52–64", or a subtle band) — uncertainty is visible, not hidden.
The score signal is the SINGLE ember element (an ember ring/spark on the dial). Below: a compact 8-dimension mini-breakdown
(small bars, Signal Blue, mono numbers) so they see where they're strong/uncertain. Framing copy is encouraging and
non-judgmental: "This is your starting line — here's the clearest path forward." A single primary CTA "See my roadmap" (Signal
Blue, since ember is used on the dial). No pass/fail language, no red "bad" coloring — low areas are just "high-opportunity".
Mobile: dial on top, dimensions stack below.
```

## SCR-16/17 · Roadmap intro · First-challenge handoff ★  — the Aha setup

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, mono numbers, ONE Ember accent, flat, 8px grid.

Design two quick handoff screens (generate as a pair) that drive the user into their first real challenge (the activation "Aha"):
1) ROADMAP INTRO: "Here's your path." A short, transparent ordered list of the first few roadmap steps (each a white row with a
   title + why-this ("chosen because your {dimension} is most uncertain")). Calm, legible. Primary CTA "Start your first challenge".
2) FIRST-CHALLENGE HANDOFF: a focused card introducing the first challenge — its goal, what real work they'll transform, an
   estimate ("~10 min"), and a reassuring line that the AI Mentor will guide them. The SINGLE Ember CTA: "Begin" — this is the
   moment of activation, so the ember lands here. Mobile full-width.
```

---

# MODULE C — TODAY / HABIT  *(cool/product surface)*

## SCR-18 · Today `/today` ★  — the daily home (the habit surface)

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, JetBrains Mono for streak/score,
Signal Blue for nav/secondary, ONE Ember accent, flat/no-shadow, 8px grid. Calm instrument, not a busy dashboard.

Design "TODAY" — the daily home that drives a sub-15-minute habit. This is the app's authenticated landing.
Persistent app chrome: a left sidebar (or top bar) with the mark, and nav items Today, Readiness, Roadmap, Workflows, Mentor,
Community, Portfolio — plus a PERSISTENT READINESS INDICATOR chip showing level + score in mono (e.g. "⟠ L2 · 58~" muted with
tilde if provisional). Nav is Ink/Signal-Blue; the active item subtly highlighted (blue), never ember.
Main column (one focal thing):
• A single TODAY'S MISSION card — the one recommended ~10-min action, with a clear title, why-this line, time estimate, and the
  SINGLE Ember CTA "Start". This is the day's one loud thing.
• A quiet STREAK row (mono day count + a calm 7-day dot strip; today's dot can use Calibration Mint when done).
• A small "Up next" preview of 1–2 roadmap items (Signal-Blue links), and a subtle Mentor entry.
No infinite feed, no notification noise, no vanity metrics. Empty state (brand new user) points to the first mission.
Mobile: sidebar becomes a bottom tab bar; mission card front and center.
```

---

# MODULE D — READINESS  *(cool/product "instrument" surface)*

## SCR-19 · Readiness overview `/readiness` ★  — the score, honestly

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, JetBrains Mono for ALL numbers,
Signal Blue for data/charts, ONE Ember accent (the composite signal), flat/no-shadow, 8px grid. This is an "instrument readout".

Design the READINESS OVERVIEW — the honest, precise view of the user's capability.
• Top: the COMPOSITE readiness — large mono score + level + a visible confidence interval/band (uncertainty always shown).
  This composite signal is the single ember element (a small ember spark/ring). "provisional" tag when CI is wide.
• The 8 DIMENSIONS: a clean list or radar of the eight capability dimensions, each with a mono score, a small Signal-Blue bar,
  and its confidence. Strong areas and "high-opportunity" areas are both neutral/blue — never red/shaming. Each dimension row
  links to its detail.
• "Evidence" affordance: a one-tap "See the evidence" link per dimension (Score DNA / provenance) — trust is one tap away.
• A subtle trajectory sparkline (mono/blue) linking to history.
Everything reads like a calibrated instrument: mono numerics aligned, hairline borders, flat, generous space. Mobile: composite
on top, dimensions stack.
```

## SCR-20 · Dimension detail `/readiness/:dimension`

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, JetBrains Mono numbers,
Signal Blue charts, ONE restrained Ember accent, flat, 8px grid.

Design a single DIMENSION DETAIL page (e.g. "Automation" or "Judgment"). Show: the dimension's current score + CI (mono),
a plain-language definition of what it measures, a trajectory chart over time (Signal Blue line, mono axes), and an EVIDENCE
LIST — the specific artifacts/attempts that moved this dimension, each with a small contribution weight and date (mono),
honest and transparent (Score DNA). A CTA "Practice this" that links to relevant challenges (Signal Blue). One accent max.
Mobile: score + chart on top, evidence list below.
```

## SCR-21 · Readiness history `/readiness/history`

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, JetBrains Mono, Signal Blue chart, flat, 8px grid.

Design a READINESS HISTORY / trajectory page. A prominent time-series chart of composite readiness (Signal-Blue line with a
subtle confidence band), mono axis labels, range toggles (30d / 90d / all). Below: a timeline of key snapshots/milestones
(level-ups, notable Δ from specific work), each an immutable, dated entry with mono figures. Honest and calm — show plateaus
truthfully, framed as normal. One accent max (a level-up marker may carry the single ember). Mobile: chart then timeline.
```

---

# MODULE E — ROADMAP  *(cool/product surface)*

## SCR-22 · Roadmap `/roadmap` ★  — the transparent plan

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, JetBrains Mono for any figures,
Signal Blue for structure, ONE Ember accent (the current step), flat/no-shadow, 8px grid.

Design the ROADMAP — an ordered, transparent, uncertainty-driven plan. NOT a generic course outline.
• A clear ordered list of roadmap items (cards/rows). Each item: title, type (challenge/project/practice), a time estimate
  (mono), and a transparent WHY-THIS line ("prioritized because your {dimension} is most uncertain / tied to your goal").
• The CURRENT/next item is elevated and carries the SINGLE Ember accent + "Start" CTA. Completed items show a calm Mint check.
  Future items are quiet (Ink/Steel), locked-by-order not by paywall for the first loop.
• A subtle "Regenerate plan" control (Signal Blue) with a note that it adapts to new evidence (Pro cadence hint).
• Transparency is the feature: the user should trust WHY each step exists. Calm, legible, one focal accent.
Mobile: vertical list; current item pinned near top.
```

---

# MODULE F — WORKFLOWS (the doing)  *(cool/product surface)*

## SCR-23 · Catalog `/workflows`

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, JetBrains Mono for figures,
Signal Blue for filters/selection, ONE Ember accent, flat/no-shadow, 8px grid. Calm & curated — NOT a marketplace grid.

Design the WORKFLOW CHALLENGE CATALOG. Curated, not cluttered (no thumbnail-spam, no price tags).
• A left filter rail (Signal Blue selectable): by profession, dimension, level, depth (quick / deep). Clean chips.
• A results list of challenge cards: each = title, the real-work outcome it produces, target dimension chip, an estimate
  (mono), and a subtle level indicator. White cards, hairline borders, flat. Hover = subtle fill.
• A prominent but singular "Bring your own workflow" entry (one Ember-accented card/button) — the differentiator.
• Calm empty/filtered states with a forward suggestion.
Mobile: filters collapse into a sheet; cards single-column.
```

## SCR-24 · Challenge detail `/workflows/:id`

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white card, Deep Ink, Geist, mono figures, Signal Blue, ONE Ember CTA, flat, 8px grid.

Design a CHALLENGE DETAIL page. Show: the challenge title, the concrete real-work artifact the user will transform, the target
dimension(s), an estimate (mono), a short "what you'll do" outline, and a reassurance that the AI Mentor guides (coach, not
ghostwriter). The SINGLE Ember CTA "Start challenge". A secondary "Save for later" (Signal Blue). Prereqs/plan gates shown
honestly if any (never blocking the first loop). Mobile: full-width, CTA pinned.
```

## SCR-25 · Challenge workspace `/work/:attemptId` ★★  — the core "doing" surface

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA / white workspace), Deep Ink, Geist, JetBrains Mono for the live
readiness delta, Signal Blue for interactive, ONE Ember accent (the live improvement signal), flat/no-shadow, 8px grid.
This is THE most important product screen — where real work happens and improves. Make it a focused, calm workbench.

Design the CHALLENGE WORKSPACE — a two-or-three-pane working surface:
• LEFT (or main): the WORK CANVAS — a clean editor/upload area where the user does or pastes their real work (a doc, a prompt,
  a spec, code). Supports an uploaded artifact and versioning. Autosave indicator (calm, mono timestamp). This is the hero area.
• RIGHT: the AI MENTOR panel — a grounded, embedded coaching conversation (NOT a generic chatbot): streaming responses,
  suggestions framed as coaching ("try…", "consider…"), and clear "this is AI" labeling. The mentor helps improve the work;
  it never just does it for them (coach-not-ghostwriter).
• A subtle BEFORE→AFTER / live signal: as the work improves, show a small live Δ-readiness or quality indicator in mono — THIS
  is the single ember moment (the spark of transformation, the payoff). Keep it honest and understated, not a slot machine.
• Bottom bar: "Submit for review" (Signal Blue) and, on completion, a clear path to see the measured result.
States: empty canvas prompt; mentor thinking/streaming; submit-in-progress (async review, "we'll notify you, keep working");
graceful fallback if the AI is slow ("here's guidance while we finish"). NEVER blocks the user.
Mobile: canvas full-screen with the Mentor as a slide-up panel/tab.
```

## SCR-26 · BYOW builder `/workflows/build`

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, Signal Blue inputs, ONE Ember CTA, flat, 8px grid.

Design the BRING-YOUR-OWN-WORKFLOW builder — where a user defines their own real workflow to be measured. A guided form:
name the workflow, describe the task/goal, define inputs & the expected artifact, pick target dimension(s). A calm "quality gate"
note explaining it must clear a bar before it counts toward the score/Graph (honest). Single Ember "Create workflow" CTA.
Live preview of how it'll appear. Mobile full-width, stepped.
```

## SCR-27/28 · Projects list `/projects` · Project workspace `/projects/:id`

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, mono figures, Signal Blue, ONE Ember accent, flat, 8px grid.

Design two screens (generate as a pair):
1) PROJECTS LIST: the user's multi-artifact projects (bigger than single challenges). Rows/cards with title, status, artifact
   count (mono), last activity. A single Ember "New project" CTA. Plan gate shown honestly (Pro = 1 project, Pro+ = unlimited),
   never blocking the first loop. Calm empty state.
2) PROJECT WORKSPACE: like the challenge workspace but for a multi-artifact project — a list/board of artifacts on the left,
   the active artifact's canvas + Mentor on the right, and an overall project readiness contribution in mono. One ember signal.
Mobile: list first, then per-artifact workspace.
```

---

# MODULE G — MENTOR  *(cool/product surface)*

## SCR-29 · Mentor `/mentor` (+ `/mentor/:threadId`) ★  — grounded coach, not a chatbot

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA / white), Deep Ink, Geist, Signal Blue for interactive,
ONE restrained Ember accent, flat/no-shadow, 8px grid. Must NOT look like a generic chat app — it's an embedded, grounded coach.

Design the AI MENTOR surface. Layout: a left rail of past threads (each tied to a piece of WORK/artifact, not free chat),
and a main conversation pane. The conversation: streaming assistant messages (Geist, readable), clearly labeled as AI, with
grounded/cited context where relevant, and coaching framed as suggestions ("try…", "here's why…") — never ghostwriting the
user's work. An input box at the bottom (Signal-Blue send). Because Mentor is embedded in work, show subtle references to the
artifact being discussed. A calm plan-cap notice if a message limit is near (soft, never mid-first-loop). Graceful fallback if
the model is slow ("here's a grounded pointer while I finish"). One accent max. Empty state suggests starting from a challenge.
Mobile: thread list collapses; conversation full-screen with a threads drawer.
```

---

# MODULE H — COMMUNITY  *(cool/product surface, MVP-light)*

## SCR-30/31/32 · Pods home · Pod · Post

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, Signal Blue, ONE Ember accent, flat, 8px grid.
Community is ARTIFACT-ANCHORED (not free chat), calm and low-noise.

Design three community screens (generate as a set):
1) PODS HOME `/community`: a short list of "pods" (small artifact-anchored groups) the user can join, each a white card with
   name, focus, member count (mono), and a Signal-Blue "Join". One Ember accent max (e.g. a "recommended pod"). Calm, curated.
2) POD `/community/:podId`: a pod's feed of ARTIFACT-anchored posts (each post references a real artifact — no free-chat spam).
   A "Share an artifact" action (Signal Blue) that requires the artifact be shareable (confidential artifacts need re-consent).
3) POST `/community/post/:id`: a single artifact-anchored post with the artifact preview, the author's context, and a calm
   feedback thread (structured, kind, non-toxic). Light moderation affordance (flag). One accent max.
Tone: supportive, professional, low-noise — the opposite of an engagement-farming social feed. Mobile: single column.
```

---

# MODULE I — PORTFOLIO  *(private editor → cool/product surface)*

## SCR-33 · Portfolio editor `/portfolio` ★  — curate your proof (private)

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, JetBrains Mono for scores,
Signal Blue for controls, ONE Ember accent, flat/no-shadow, 8px grid.

Design the PRIVATE PORTFOLIO EDITOR — where a user curates which artifacts become their public proof (SCR-09 is the public view).
Layout: a list/grid of the user's finalized artifacts, each a white card with title, the dimension it proves, a mono Δ-readiness,
and a visibility toggle (include in public portfolio — Signal Blue). Drag-to-reorder. A clear PRIVATE-BY-DEFAULT indicator, and
a "verify-before-publish" note. Confidential artifacts are clearly marked and cannot be published without explicit re-consent.
A prominent but SINGLE Ember action: "Publish portfolio" (or "Update public page"). A "Preview public page" link (Signal Blue)
and the public handle in mono. States: empty (guide to finish a first challenge), unpublished vs published. Mobile: single column,
publish CTA pinned.
```

---

# MODULE J — NOTIFICATIONS & SETTINGS  *(cool/product surface)*

## SCR-34 · Notification center `/notifications`

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white rows, Deep Ink, Geist, mono timestamps, Signal Blue links, flat, 8px grid.

Design a calm NOTIFICATION CENTER. A clean list of notifications, each ACTIONABLE and deep-linked (streak reminder, review ready,
level-up, pod feedback) — never engagement-noise. Row = icon, one-line message, mono timestamp, a Signal-Blue action link.
Unread state is a subtle blue dot (not ember). A "mark all read" text action. Honest empty state ("You're all caught up").
A quiet link to notification preferences. One accent max (a level-up notification may carry the single ember). Mobile: full-width rows.
```

## SCR-35–40 · Settings `/settings/*`  (Account · Security · Notifications · Billing · Privacy · Profile)

```
STYLE ANCHOR: AI Foundry product/cool surface (Vapor #F5F7FA), white cards, Deep Ink, Geist, Signal Blue controls, mono for
figures, ONE restrained Ember accent (destructive/critical actions use a clear warning treatment, NOT ember), flat, 8px grid.

Design a SETTINGS area with a left sub-nav (Account, Security, Notifications, Billing, Privacy, Profile) and a content pane.
Generate these key panels:
• ACCOUNT: name, handle, email (change flow), delete-account entry (clearly separated, warning-styled, reversible grace period).
• SECURITY: password, MFA setup/status, passkeys, active SESSIONS list with per-device revoke, new-device notifications.
• NOTIFICATIONS: channel toggles (email/push/in-app) per category; transactional ones marked non-optional; a daily-cap note.
• BILLING: current plan (mono price), manage/upgrade (Signal Blue → Stripe), invoices list, cancel flow (honest, no dark pattern).
• PRIVACY DASHBOARD ★: the honesty surface — WHAT we hold, WHAT is consented (per purpose, with version/date, grant/revoke inline),
  WHAT is shared, and self-serve EXPORT and DELETE actions. Calm, legible, empowering — transparency as a feature.
• PROFILE: public profile fields, avatar/monogram, tagline.
Controls are Signal Blue; only truly primary actions may take the single ember; destructive actions use a clear ink+warning style.
Mobile: sub-nav becomes a top segmented control or accordion.
```

---

# MODULE K — ENTERPRISE [W3] & INTERNAL (Zone F) [MVP-internal]  *(build later)*

> **Not for the MVP UI push.** Enterprise (`SCR-41–45`, `/org/:id/*`) is Wave 3; the internal Zone F console (`SCR-46–51`:
> curation, item bank, moderation, score-ops, support, admin) is a **separate application** with its own auth/MFA and a
> utilitarian, dense, no-ember internal aesthetic. Generate these only when you reach those waves. When you do, reuse the
> product/cool surface but drop brand warmth and prioritize density, tables (mono), and audit visibility over polish.

---

## Appendix A — Build order & screen checklist (MVP)

> Generate in this order (dependency + impact). ★ = do first / most carefully.

```
PHASE 1  Auth & entry:        SCR-04 Signup ★ · SCR-05 Login · SCR-06/07/08 Verify/Reset/MFA
PHASE 2  Public/brand:        SCR-01 Landing ★ · SCR-02 Role landing · SCR-03 Pricing · SCR-09 Public portfolio ★
PHASE 3  Onboarding→Aha:      SCR-11 Profession ★ · SCR-12 Profile · SCR-13 Consent ★ · SCR-14 Assessment ★ ·
                              SCR-15 Score reveal ★★ · SCR-16/17 Roadmap intro + First-challenge handoff ★
PHASE 4  Daily loop:          SCR-18 Today ★ · SCR-19 Readiness overview ★ · SCR-22 Roadmap ★
PHASE 5  The doing (core):    SCR-23 Catalog · SCR-24 Challenge detail · SCR-25 Workspace ★★ · SCR-29 Mentor ★
PHASE 6  Readiness depth:     SCR-20 Dimension detail · SCR-21 History
PHASE 7  Proof:               SCR-33 Portfolio editor ★  (public SCR-09 already built)
PHASE 8  Extend:              SCR-26 BYOW · SCR-27/28 Projects · SCR-30/31/32 Community
PHASE 9  Support surfaces:    SCR-34 Notifications · SCR-35–40 Settings (incl. Privacy Dashboard ★)
LATER    Enterprise/Zone F:   SCR-41–51  (Waves 3 / internal)
```

## Appendix B — Universal Stitch reminders (append to any prompt if output drifts)

```
• Enforce the 1% Ember rule: if you see more than ONE orange element, keep only the single most important one; make the rest
  Deep Ink or Signal Blue.
• No drop shadows, no gradients on product screens — use hairline borders (#E7EBF1) and surface tint for depth.
• All numbers/scores in JetBrains Mono; all headers in Geist SemiBold with tight tracking.
• Never use red for "low" scores or pass/fail language — low areas are neutral "high-opportunity".
• Always show a forward CTA in empty/error/success states (no dead ends).
• Product surface = Vapor #F5F7FA bg + white cards; Brand surface = Paper #F2EFE8 bg + white cards.
• Keep one focal point per screen; when in doubt, remove, don't add.
```

## Appendix C — Traceability

| This pack | Source of truth |
|---|---|
| Color, type, shape, 1% Ember rule, surfaces | Brand Design System §0–4, §13 |
| Screen list, purpose, data, actions, states (SCR-nn) | UX Bible §5 |
| Zoning, nav, persistent readiness indicator | UX Bible §2–3 |
| Flows, modules, plan gates | PRD-2 (UF-01…20, M-01…18) |
| "No dead ends", honesty, consent legibility | UX §0 (XP-1/3/6); Product Bible D-series |

---

### End of Stitch Screen Prompt Pack v1.0

**How this fits the build:** paste §0 once into Stitch, then generate screens phase-by-phase using the per-screen prompts. Every prompt encodes the AI Foundry design language (Ink + one Ember + Signal Blue, Geist + mono numerics, warm-brand vs cool-product surfaces, flat/no-shadow, the 1% rule) and the screen's UX intent (purpose, actions, states, no dead ends). Build the ★ screens first — Landing, Signup, the Onboarding→Score-reveal→First-challenge arc (the activation "Aha"), Today, Readiness, Roadmap, the Workspace, Mentor, and the Portfolio — because they carry the product's core value. Iterate in Stitch, then hand the generated screens to your implementation plan for wiring.

*This is a build accelerator, not a spec. On any conflict, the Brand Design System and UX Bible win.*
