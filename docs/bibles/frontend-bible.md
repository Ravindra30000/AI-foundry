# AI Foundry — Frontend Architecture Bible

### Version 1.0 · The permanent frontend engineering handbook

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Market Research, Product Strategy, **Product Bible**, **PRD Part 1 & 2**, **Readiness Engine Design**, **Engineering Architecture v1.0**, **Brand Design System v1.0**, **UX Bible v1.0**. On conflict, the upstream document wins.
>
> **What this is:** the engineering specification for *how the frontend is built* — philosophy, stack, structure, routing, layout, components, state, auth, token integration, accessibility, animation, responsiveness, performance, error handling, security, testing, i18n, and coding standards.
>
> **What this is not:** not implementation code, not UI mockups — by instruction. It specifies *shape, boundaries, contracts, patterns, and rationale*. Component "contracts" are expressed as prop/behavior tables, not source.
>
> **Inherited hard constraints (from upstream):**
> - Stack = **TypeScript + Next.js (React)**, server-composed **BFF** (Arch §1.1/§9).
> - **Score-write is never reachable from the client** (Arch AP-1); the frontend only *reads* scores.
> - **AI never blocks the Loop** — every AI surface has a typed fallback (Arch AP-4; UX XP-3).
> - **Consent gates the Graph**; artifact + AI content are **untrusted input** (Arch AP-3/§7.7).
> - Visual system = Brand tokens only (no hardcoded values); **one ember per surface** (Brand §13).
> - **WCAG 2.1 AA**, latency budgets per PRD-2 NFR-P, resumable flows (UX XP-8).
>
> **Citations:** `Arch §x`, `Brand §x`, `UX §x`, `PRD-1/2 §x`.

---

## 0. Frontend Non-Negotiables (the constitution)

| # | Rule | Source |
|---|---|---|
| FE-1 | **Server-first rendering.** Default to React Server Components; opt into client only for interactivity. | Arch §9; perf |
| FE-2 | **Tokens only.** No hardcoded color/space/radius/type — everything resolves to a Brand token. | Brand §13 |
| FE-3 | **The client never holds authority.** No score writes, no privileged mutations; the BFF/services enforce. | Arch AP-1 |
| FE-4 | **Every async surface degrades.** Loading → skeleton; failure → typed fallback; AI never hangs the Loop. | Arch AP-4; UX §5.0 |
| FE-5 | **Accessible by construction.** Keyboard, focus, SR, reduced-motion are acceptance criteria, not polish. | Brand §3.12; PRD-2 NFR-A |
| FE-6 | **No dead ends.** Every empty/error/success state renders a forward CTA. | UX XP-3 |
| FE-7 | **Untrusted content is escaped.** Artifact/AI/community text is never injected as HTML/instructions. | Arch §7.7 |
| FE-8 | **Resumable & optimistic where safe.** Multi-step flows persist; UI feels instant, reconciles truthfully. | UX XP-8 |
| FE-9 | **Feature-flagged & wave-gated.** W2/W3 surfaces ship dark behind flags. | Arch §5.10 |
| FE-10 | **Boundaries before cleverness.** Clear module seams > premature abstraction (mirrors the modular-monolith ethos). | Arch AP-6 |

---

# PART 1 — FRONTEND PHILOSOPHY

## 1.1 Thesis
> **The frontend is a precise instrument that makes the Loop feel effortless and the score feel trustworthy.** It is server-first, token-driven, accessible, and calm — the UI recedes so the user's work and readiness lead (UX XP-4).

## 1.2 The five philosophical commitments

| Commitment | Meaning | How it shows in code |
|---|---|---|
| **Server-first, stream everything** | RSC renders fast, streams progressively; the client hydrates only what's interactive | App Router + Suspense + partial prerendering; islands of interactivity |
| **Trust is a UI property** | honesty (confidence, provenance, consent) is rendered, never hidden | provisional-state components, "why this score" affordances, consent-aware rendering |
| **Calm performance** | sub-15-min loops demand instant-feeling UI | prefetch, optimistic UI, skeletons, cached reads (Arch §3.5) |
| **One system, two contexts** | warm brand surfaces + cool product surfaces share one token core | theme-context switch (brand/product/dark), never a fork of components |
| **Degrade with grace** | AI and network failures are designed states, not accidents | typed fallbacks, error boundaries per segment, offline drafts |

## 1.3 What we optimize for (in priority order)
```
1. Trust & correctness   (never show a wrong/confident score; never leak private work)
2. Accessibility          (AA, keyboard, SR, reduced-motion)
3. Perceived speed        (server-first, streaming, optimistic, prefetch)
4. Maintainability        (tokens, boundaries, typed contracts)
5. Developer velocity     (conventions, codegen, a design system)
```
When these conflict, the lower number wins (mirrors upstream constitutions).

## 1.4 Anti-goals
- No client-side authority over scores/entitlements/consent.
- No bespoke one-off styling (everything is tokens + system components).
- No blocking spinners where a skeleton or optimistic update fits.
- No unlabeled AI output; no raw HTML injection of user/AI content.
- No premature micro-frontends/module-federation at MVP (Arch AP-6).

---

# PART 2 — TECHNOLOGY STACK

> Every choice is justified against: fits the small MVP team, scales to 10M (Arch Part 8), maximizes maintainability, and protects the trust/latency constraints.

## 2.1 Core stack

| Layer | Choice | Why (rationale) |
|---|---|---|
| Language | **TypeScript (strict)** | shared types across app + BFF; safety at boundaries; matches Arch §9.2 |
| Framework | **Next.js (App Router)** | RSC + streaming SSR for public portfolio SEO/fast shares and AI streaming; file-routing maps cleanly to the zoned IA (UX §2); one framework for pages + BFF route handlers |
| UI runtime | **React (Server + Client Components)** | server-first default; client islands only where interactive; huge talent pool |
| Styling | **Tailwind CSS + CSS Variables (token-mapped)** | utility speed with **tokens as the single source of truth**; DESIGN.md already expresses tokens as CSS vars; no hardcoded values (FE-2) |
| Headless primitives | **Radix UI** | accessible, unstyled behavior (menus, dialogs, tabs, tooltips) we style with tokens — a11y correctness for free (FE-5) |
| Component variants | **CVA (class-variance-authority)** + `tailwind-merge` | typed, token-driven variant system for the design library |
| Server state | **TanStack Query** | caching, background refetch, optimistic updates aligned to Arch cache tiers (§3.5) |
| Global UI state | **Zustand** | tiny, unopinionated store for cross-cutting UI (nav, command palette, toasts) — no Redux boilerplate |
| Forms | **React Hook Form + Zod** | performant forms + schema validation shared with API contracts (FE-7 boundary safety) |
| Realtime | **SSE (Mentor streaming, score updates)**, WebSocket where bidirectional (live workspace) | matches Arch streaming/WSS; SSE is simpler for one-way token streams |
| Charts / data-viz | **Visx (or Recharts) + D3 scales**, token-styled | composable, accessible, no 3D/gradient-on-data (Brand §3.9); readiness trajectory/dimensions |
| Animation | **Framer Motion** (+ CSS transitions for micro) | declarative, respects reduced-motion; "motion = measurement" (Brand §10) |
| Rich text / editor | **Tiptap (ProseMirror)** or controlled textarea per artifact type | artifact authoring in the workspace; sandboxed, no HTML injection |
| Markdown (Mentor) | **react-markdown + rehype-sanitize** | render AI/markdown **safely** (untrusted content, FE-7) |
| i18n | **next-intl** | App-Router-native, externalized strings, locale routing, RTL-safe (Brand NFR-L) |
| Icons | **Lucide** (+ custom brand glyphs) | 1.5px geometric set matching Brand §6 |
| Fonts | **Geist + JetBrains Mono** via `next/font` | self-hosted, no layout shift; matches Brand §4 |

## 2.2 Tooling & platform

| Concern | Choice | Why |
|---|---|---|
| Package manager / monorepo | **pnpm + Turborepo** (single app + `packages/ui`, `packages/tokens`) | fast, cached builds; clean design-system boundary; extractable later (Arch AP-6) |
| Build/deploy | **Vercel** (or containerized Next on AWS to match Arch) | first-class Next support, edge, preview envs; if unified with AWS infra, containerize (Arch §5.1) |
| Lint/format | **ESLint + Prettier + TypeScript strict** | consistency; custom lint rules for FE laws (§18) |
| Component workshop | **Storybook** | isolated dev + a11y + visual regression + docs |
| Testing | **Vitest + React Testing Library, Playwright, axe-core** | unit/component/e2e/a11y (§16) |
| Codegen | **OpenAPI/schema → typed client**, token codegen (Style Dictionary) | typed API + tokens from source of truth |
| Observability | **OpenTelemetry web + Web Vitals + error tracking (Sentry)** | matches Arch §5.7; RUM + errors |
| Feature flags | **OpenFeature client (LaunchDarkly/self-host)** | wave gating + kill-switches (Arch §5.10) |

## 2.3 Stack decision matrix (key "why not X")

| Decision | Chosen | Rejected | Why |
|---|---|---|---|
| Router | Next App Router | Pages Router, Remix, plain SPA | RSC + streaming + SEO for public proof pages; matches Arch |
| Styling | Tailwind + CSS vars | CSS-in-JS (styled/emotion) | runtime cost + RSC friction; tokens+utilities are faster and SSR-clean |
| Server state | TanStack Query | Redux Toolkit Query, SWR | best caching + optimistic ergonomics; RSC-compatible |
| Global state | Zustand | Redux, MobX | minimal surface; UI-only global state is small |
| Primitives | Radix | build-from-scratch, MUI | a11y-correct + unstyled (we own the visual system) |
| Charts | Visx/Recharts | heavy BI libs, 3D chart libs | token-styleable, accessible, no decorative gradients on data |
| Editor | Tiptap | raw contentEditable, Draft.js | structured, sanitizable, extensible for artifact types |

## 2.4 Client/server component policy (the default)

```
Decision: Server Component or Client Component?
├─ Needs state/effects/handlers/browser APIs? ── yes ─▶ 'use client' (island)
├─ Purely presentational / data-fetching?     ── yes ─▶ Server Component (default)
└─ Interactive but leaf-level? ─▶ isolate the client boundary as small as possible
Rule: push 'use client' to the LEAVES; keep pages/layouts server-rendered.
```

---

# PART 3 — PROJECT FOLDER STRUCTURE

## 3.1 Monorepo top level (pnpm + Turborepo)

```
ai-foundry/
├─ apps/
│  ├─ web/                  # the main Next.js app (Zones A–D, E[W3])
│  └─ console/              # Zone F internal app (separate app, separate auth) [MVP-internal]
├─ packages/
│  ├─ ui/                   # design system: primitives + composed components
│  ├─ tokens/               # design tokens (source) → CSS vars + Tailwind preset
│  ├─ api-client/           # typed client generated from service schemas
│  ├─ config/               # eslint, tsconfig, tailwind preset, prettier shared
│  ├─ i18n/                 # shared message catalogs + helpers
│  └─ analytics/            # web telemetry, event helpers (OTel/Web Vitals)
├─ turbo.json
└─ pnpm-workspace.yaml
```
> `apps/console` is a **separate app** (Zone F isolation, Arch §7 — separate auth + MFA, never shares session with A–E).

## 3.2 `apps/web` internals (App Router + feature modules)

```
apps/web/
├─ app/                      # App Router (routing = Part 4)
│  ├─ (public)/              # Zone A: landing, /for/:role, /pricing, /p/:handle, /verify
│  ├─ (auth)/                # signup, login, verify, reset, mfa
│  ├─ (onboarding)/          # Zone B: profession→…→first-challenge
│  ├─ (app)/                 # Zone C: today, readiness, roadmap, workflows, mentor, community, portfolio, notifications
│  ├─ (settings)/            # Zone D: profile, account, notifications, privacy, security, billing
│  ├─ (org)/                 # Zone E [W3]
│  ├─ api/                   # BFF route handlers / server actions (server-only)
│  ├─ layout.tsx             # root layout (fonts, providers, theme)
│  ├─ error.tsx│not-found.tsx│global-error.tsx
│  └─ middleware.ts          # auth + state-aware routing (UX §3.5)
├─ features/                 # FEATURE MODULES (the seams) — colocated by domain
│  ├─ readiness/  roadmap/  workflow/  mentor/  community/
│  ├─ portfolio/  assessment/  onboarding/  notifications/
│  ├─ billing/    settings/    auth/
│  └─ each: { components/ hooks/ queries/ stores/ schema/ types.ts index.ts }
├─ components/               # app-level shared (not domain): shells, providers, layout parts
├─ lib/                      # fetchers, auth helpers, flags, utils, guards
├─ hooks/                    # cross-cutting hooks (useMediaQuery, useReducedMotion…)
├─ stores/                   # zustand slices (nav, command-palette, toasts)
├─ styles/                   # globals.css (imports token CSS vars), tailwind entry
└─ tests/                    # e2e (Playwright), test utils
```

## 3.3 Feature-module anatomy (the repeatable unit)

```
features/<domain>/
├─ components/     # domain components (dumb + connected), colocated
├─ hooks/          # domain hooks (useReadiness, useRoadmap…)
├─ queries/        # TanStack Query hooks + query keys (server state)
├─ stores/         # domain-local zustand slice (if any)
├─ schema/         # Zod schemas (API boundary validation)
├─ types.ts        # domain types (mirrors API-client types)
└─ index.ts        # public surface (only this is imported by others)
```
**Import law:** a feature is imported only via its `index.ts`; features never reach into each other's internals (mirrors Arch's bounded-context seams, FE-10).

## 3.4 `packages/ui` structure (the design system)

```
packages/ui/
├─ primitives/     # Button, Input, Select, Dialog, Tabs, Tooltip, Checkbox, Radio, Switch…
├─ patterns/       # Card, Table, Toast, Skeleton, EmptyState, ErrorState, Stat, Chip, Badge
├─ data-viz/       # ReadinessRing, TrajectoryChart, DimensionBar, Sparkline (token-styled)
├─ layout/         # AppShell, Sidebar, BottomNav, PageHeader, Section, Grid
├─ feedback/       # loading/empty/error/success state components
├─ hooks/          # useTheme, useControllableState…
└─ index.ts
```

## 3.5 Naming conventions (files)
| Kind | Convention | Example |
|---|---|---|
| Component file | `PascalCase.tsx` | `ReadinessRing.tsx` |
| Hook | `useX.ts` | `useRoadmap.ts` |
| Query hooks | `xQueries.ts` / `queryKeys.ts` | `readinessQueries.ts` |
| Zod schema | `x.schema.ts` | `artifact.schema.ts` |
| Route segment | folder + `page.tsx` / `layout.tsx` | `readiness/[dimension]/page.tsx` |
| Test | `X.test.tsx` / `X.e2e.ts` | `Button.test.tsx` |
| Story | `X.stories.tsx` | `Button.stories.tsx` |

---

# PART 4 — ROUTING ARCHITECTURE

## 4.1 Route groups ↔ zones (App Router)

| Route group | Zone | Rendering | Auth |
|---|---|---|---|
| `(public)` | A · Marketing/Proof | **static + ISR**; `/p/:handle` SSR/ISR (SEO, CDN) | none |
| `(auth)` | Auth | mostly client islands | none → session |
| `(onboarding)` | B | server + client steps | authed, `ONBOARDING_INCOMPLETE` |
| `(app)` | C · the Loop | **RSC + streaming**, client islands | authed, `ACTIVATED/ACTIVE` |
| `(settings)` | D | RSC + forms | authed |
| `(org)` [W3] | E | RSC | authed + org role |
| `console` app | F | separate app | separate IdP + MFA |

## 4.2 Route tree (maps to UX §2.2 sitemap)

```
(public)/  page(/)  for/[role]  pricing  p/[handle]  verify/[cert](W2)  about  legal/[doc]
(auth)/    signup  login  verify-email  reset  mfa
(onboarding)/ profession  profile  consent  assessment  score-reveal  roadmap-intro  first-challenge
(app)/
  today
  readiness/  page  [dimension]  history
  roadmap
  workflows/  page  [id]  build  ...(@modal for workspace)
  work/[attemptId]                     ← workspace (also intercepted as modal from catalog/today)
  projects/  page  [id]
  mentor/  page  [threadId]
  community/  page  [podId]  post/[id]
  portfolio
  notifications
(settings)/ profile  account  notifications  privacy  security  billing
(org)/[orgId]/ dashboard  teams  members  settings  billing        [W3]
```

## 4.3 Special routing patterns

| Pattern | Use | App Router mechanism |
|---|---|---|
| **Parallel routes** | persistent nav + content; dashboard slots | `@slot` folders |
| **Intercepting routes** | open Workspace / challenge / ⌘K as a modal over the current page, deep-linkable | `(.)`/`(..)` interceptors + `@modal` |
| **Route groups** | zone layouts without URL segments | `(group)` |
| **Dynamic + catch-all** | `[dimension]`, `[attemptId]`, `legal/[doc]` | dynamic segments |
| **Loading UI** | per-segment skeletons | `loading.tsx` |
| **Error UI** | per-segment boundaries | `error.tsx` |
| **Not found** | 404 (e.g., deleted portfolio) | `not-found.tsx` |

## 4.4 Middleware responsibilities (`middleware.ts`)
```
request ─▶ middleware
 1. verify session (httpOnly cookie → token introspection, cached)
 2. STATE-AWARE ROUTING (UX §3.5):
     UNVERIFIED→verify · ONBOARDING_INCOMPLETE→next step · SUSPENDED→notice · else→intended
 3. entitlement hint for gated routes (soft; server enforces hard)
 4. locale negotiation (next-intl)
 5. security headers (CSP nonce, etc. — §15)
Rule: middleware ROUTES; it never authorizes data. Services enforce authz (Arch §7.2).
```

## 4.5 Navigation & prefetch
- Primary nav links **prefetch on viewport/hover** (Loop surfaces are hot).
- Workspace opens via **intercepting route** (modal) for speed + deep-link fallback (full page on refresh).
- ⌘K command palette navigates + triggers actions (V1).
- Every terminal screen renders a forward CTA route (FE-6 / UX XP-3).

---

# PART 5 — LAYOUT ARCHITECTURE

## 5.1 Layout hierarchy (nested layouts)

```
RootLayout (fonts, ThemeProvider, QueryProvider, Toaster, a11y landmarks)
├─ (public) MarketingLayout      — warm brand theme, top nav, footer
├─ (auth) MinimalLayout          — centered, distraction-free
├─ (onboarding) OnboardingLayout — progress dots, single-column, resumable
├─ (app) AppShell                — sidebar/bottom-nav + persistent Readiness chip + header
│    └─ nested per-surface layouts (readiness tabs, workflows sub-nav)
├─ (settings) SettingsLayout     — settings sub-nav + content
└─ (org) OrgLayout [W3]          — org switcher + org nav
```

## 5.2 AppShell (the core authed frame)

```
DESKTOP                                   MOBILE
┌──────────┬───────────────────────────┐  ┌───────────────────────────┐
│ Sidebar  │ Header (context + ⌘K + ◔) │  │ Header (title + ⟠ chip)   │
│  ⟠ chip  ├───────────────────────────┤  ├───────────────────────────┤
│  nav     │                           │  │                           │
│  Today   │      <page content>       │  │      <page content>       │
│  Readi…  │      (RSC + islands)      │  │                           │
│  …       │                           │  ├───────────────────────────┤
│  ⚙ ◔     │                           │  │ BottomNav (5 max)         │
└──────────┴───────────────────────────┘  └───────────────────────────┘
```
| Element | Behavior | Source |
|---|---|---|
| Sidebar (desktop) | persistent; active state; collapsible | UX §3.2 |
| BottomNav (mobile) | ≤5 tabs (Today, Readiness, Mentor, Work, You) | UX §3.2 |
| **Readiness chip** | persistent level+composite+trend; provisional honest | UX §3.3 |
| Header | page context, ⌘K, account menu, notifications bell | UX §3.4 |
| Command palette | ⌘K overlay [V1] | UX §3.4 |
| Toaster | global, bottom; success/info/error | UX §5.0 |

## 5.3 Theme contexts (one system, three surfaces)
```
ThemeProvider resolves:  context ∈ { brand(warm), product(cool), dark }
 (public/onboarding/deck) → brand    (app/settings) → product    (user/system pref) → dark
Applied as a data-attribute on <html>; components read CSS vars — never branch on theme in JS.
```
(Brand §0.3 dual-context; §3.6/3.7 tokens.)

## 5.4 Grid & container (from Brand §5.3)
| Breakpoint | Columns | Gutter | Margin | Container max |
|---|---|---|---|---|
| Desktop ≥1024 | 12 | 24px | 24–48px | 1440px |
| Tablet 768–1023 | 8 | 20px | 24px | 100% |
| Mobile <768 | 4 | 16px | 16px | 100% |
Content reading max: 720px. All spacing on the 8px rhythm (FE-2).

## 5.5 Layout laws
1. Layouts are **server components**; interactivity is pushed into islands.
2. One AppShell; surfaces differ by content, not by forking the shell.
3. The Readiness chip is rendered by AppShell, always present (authed).
4. Modals use intercepting routes (deep-linkable) + focus trap (a11y).
5. No layout shift: reserve space for async (skeletons match final dimensions).

---

# PART 6 — COMPONENT ARCHITECTURE

> Components are specified as **contracts** (variants · key props · states · a11y · tokens), not code. Everything is token-driven (FE-2), Radix-backed for behavior (FE-5), and CVA-variant-typed.

## 6.1 Component layering (the taxonomy)

```
L4  SCREENS            route-level compositions (map to UX §5 screen inventory)
L3  FEATURE COMPONENTS domain-connected (ReadinessOverview, RoadmapList, Workspace)
L2  PATTERNS           composed, still generic (Card, Table, EmptyState, Stat)
L1  PRIMITIVES         atomic, Radix-backed (Button, Input, Dialog, Tabs)
L0  TOKENS             color/space/type/radius/motion (packages/tokens)
Dependency direction: L4→L3→L2→L1→L0 only (never upward). Enforced by lint (§18).
```

## 6.2 Design-system laws
1. Primitives are **presentational + accessible**; they hold no domain logic.
2. Feature components **connect** (queries/stores) and compose patterns/primitives.
3. Every interactive component: keyboard, focus-visible ring (2px Signal Blue), disabled, loading states.
4. **One ember accent per surface** — enforced by convention + review (Brand §13).
5. No component hardcodes a value; all styling via tokens/variants.
6. Every component ships a Storybook story with a11y + all states.

## 6.3 Primitives (L1)

### Button
| Aspect | Spec |
|---|---|
| Variants | `primary` (Ink), `accent` (Ember — the one CTA), `secondary` (Steel border), `ghost`, `danger` (Signal Red), `link` |
| Sizes | `sm` / `md` / `lg` (8px rhythm; targets ≥44px on touch) |
| Key props | `variant`, `size`, `loading`, `disabled`, `iconStart/iconEnd`, `fullWidth`, `asChild` |
| States | default / hover / pressed / focus (2px ring) / disabled / **loading (inline spinner, label preserved)** |
| a11y | native `<button>`; `aria-busy` when loading; never color-only; ember label ≥bold/large for contrast (Brand §3.12) |
| Tokens | bg/text/border/radius(4px)/motion(120–160ms) |

### Input / Textarea / Select / Combobox
| Aspect | Spec |
|---|---|
| Variants | default / error / **system-ready (mint border)** / disabled |
| Key props | `label`, `hint`, `error`, `required`, `iconStart`, `value/onChange` (RHF-controlled), `size` |
| States | rest / focus (2px Signal Blue) / error (red + message) / disabled / ready (mint) |
| a11y | `<label>` association, `aria-invalid`, `aria-describedby` for hint/error, keyboard; Select/Combobox via Radix (listbox semantics) |

### Checkbox / Radio / Switch / Slider
Radix-backed; token-styled; label association; keyboard; `aria-checked`; focus ring. Switch used for consent toggles (clear, never deceptive pre-check — UX §5 SCR-13).

### Dialog / Sheet / Popover / Tooltip / Dropdown Menu
| Aspect | Spec |
|---|---|
| Base | Radix (focus trap, ESC, scroll-lock, portal) |
| Variants | Dialog (center), Sheet (side, mobile), Popover, Tooltip, DropdownMenu |
| Elevation | **1px solid Ink border, no shadow** (Brand §9.3 cut-out); scrim `Ink@48%` |
| a11y | `role=dialog`, `aria-modal`, labelled title, focus return, ESC close |
| Motion | 200ms fade + 8px rise (reduced-motion → instant) |

### Tabs / Accordion / Breadcrumb / Pagination
Radix-backed navigation primitives; keyboard arrow nav; `aria-selected`/`aria-expanded`; used for Readiness tabs, settings, deep surfaces.

### Chip / Badge / Avatar / Tag
| Aspect | Spec |
|---|---|
| Chip/Badge | Vapor bg + Ink mono text; **Mint only for live/verified**; JetBrains Mono (Brand §4) |
| Avatar | image/initials fallback; squircle or full |
| a11y | status conveyed by text+icon, not color alone |

## 6.4 Patterns (L2)

### Card
Fill (Vapor/Paper) **or** 1px Steel@40% border, **no shadow**; 8px radius; header w/ 1px rule; slots: header/body/footer. (Brand §9.2)

### Table / DataGrid
| Aspect | Spec |
|---|---|
| Header | `label-caps` mono on Vapor; 1px Steel rules |
| Features | sort, sticky header, row hover (Vapor fill, not border), selection, empty state |
| Responsive | **reflow to stacked cards** on mobile or horizontal-scroll with sticky first col (Brand §5.4, UX §16) |
| a11y | native table semantics, `scope`, caption, keyboard row nav; never a div-grid without roles |

### Stat / MetricBlock
Big **JetBrains Mono** number + `label-caps` caption; optional trend arrow + Δ; ember only if it's the surface's one accent. Used across dashboards (UX §7).

### Toast / Inline Alert / Banner
Success/info/warning/error variants (semantic tokens Brand §3.8); toast bottom, auto-dismiss (except errors needing action); banner for consent/confidential notices.

### State components (feedback) — **the FE-4/XP-3 backbone**
| Component | Purpose | Contract |
|---|---|---|
| `Skeleton` | loading placeholder | matches final layout dims (no shift); Vapor shimmer; reduced-motion static |
| `EmptyState` | never-blank empties | icon + one-line explainer + **one primary CTA** (mandatory) |
| `ErrorState` | recoverable errors | plain-language cause + action + retry; calm, no hype |
| `LoadingState` | inline/section loading | skeleton/progress-line, **no spinner where skeleton fits** |
| `SuccessState` | confirmations | confirm + immediate next step; count-up for score deltas |
| `Fallback` | AI/dependency degraded | typed graceful message + retry/alt path (never blank/hang) |

## 6.5 Data-viz components (L2, token-styled)
| Component | Use | Notes |
|---|---|---|
| `ReadinessRing` | composite + level | ring/arc; provisional → dashed/steel + `~`; number in mono; non-color encoding |
| `DimensionBars` | 8 subscores + CI | bars with CI whiskers; label + value (not color-only) |
| `TrajectoryChart` | readiness over time | line **draws once** on first view (Brand §10); table alternative for a11y |
| `Sparkline` | inline momentum | tiny trend in chip/card |
| `Distribution` [W3] | team readiness | k-anonymity enforced upstream; aggregate only |
Rules: Signal Blue series + Steel/Ink + Mint(positive); **no 3D, no gradient fills on data** (Brand §3.9). All charts have a **text/table equivalent** (a11y).

## 6.6 Feature components (L3) — by domain

### AI Chat (Mentor) components
| Component | Contract |
|---|---|
| `MentorThread` | virtualized message list; grounded-reference chips; streamed assistant messages |
| `MentorMessage` | role-styled; **AI label**; markdown via `rehype-sanitize` (FE-7); references expandable |
| `MentorComposer` | input + send + stop; cap indicator (soft, Pro); suggested starters when empty |
| `StreamingText` | token stream; SR-polite announce; stop control; ≤3s first-token target |
| `SuggestedAction` | CTA the Mentor proposes → opens workspace/challenge (action-oriented, UX §10) |
| Fallback | provider down → KB-search result card ("full brain unreachable") |

### Assessment components
| Component | Contract |
|---|---|
| `AssessmentShell` | single-item-per-screen; **progress dots** (not %); pause/resume; no penalizing timer |
| `ScenarioItem` | prompt + options; "Not sure" valid; keyboard/SR navigable |
| `ArtifactPrompt` | optional upload/paste; skippable; format/size guard |
| `ScoreReveal` | composite/level/8 dims/CI; honest framing; "How measured?" affordance; gap→path CTA |

### Roadmap components
| Component | Contract |
|---|---|
| `RoadmapNext` | the one next item: rationale + expected Δ + Start |
| `RoadmapUpcoming` | next few (not 50); skip → re-rank |
| `RationalePopover` | "Why this?" transparency (Engine 12.3) |
| Empty | curation-gap honest note + adjacent item |

### Workflow components (the core "doing")
| Component | Contract |
|---|---|
| `Workspace` | multi-panel (desktop): `ArtifactEditor │ MentorPanel │ RubricPanel`; single-column mobile |
| `ArtifactEditor` | Tiptap/controlled per type; versions; autosave; **untrusted content sandboxed** |
| `RubricPanel` | criteria; reviewer feedback (async); resubmit |
| `PromptOptimizer` | improved prompt + **explanation** (skill-building, not just output) |
| `TransformationResult` | **before│after + Δscore + evidence + "what you did"** — the Aha; ember accent, count-up |
| `SubmitBar` | submit/save/ask; disabled+reason on gate; never blocks first loop |
| Fallbacks | AI outage → Mentor KB, Reviewer defer; net loss → autosave banner |

### Portfolio components
| Component | Contract |
|---|---|
| `PortfolioEditor` | select/curate artifacts (drag on desktop); readiness display config; visibility |
| `ArtifactCard` | preview; visibility badge; **confidential double-confirm** on include |
| `PublicPortfolio` | SSR/ISR `/p/:handle`; leads with artifacts + honest readiness; provisional labeled |
| `PublishBar` | publish (requires verified email); share; handle validation |

### Community components
| Component | Contract |
|---|---|
| `PodFeed` | artifact-anchored posts; join |
| `PostComposer` | **requires artifact reference** (health guardrail); structured feedback prompts |
| `FeedbackThread` | give/receive; flag → MOD |
| Share guard | permissioned; confidential re-consent |

### Dashboard components
| Component | Contract |
|---|---|
| `TodayDashboard` | one mission card + streak + momentum + next-up (UX §7.1) |
| `MentorDashboard` [W2] | review queue + attributed impact |
| `CreatorStudio` [W2] | content performance (uplift) + authoring gaps + payouts |
| `OrgDashboard` [W3] | distribution + at-risk (k-anonymous) |
| `AdminConsole` (console app) | **Validity Console** + queues (integrity/moderation) + flags |

### Navigation components
`Sidebar`, `BottomNav`, `ReadinessChip` (persistent), `CommandPalette` [V1], `Breadcrumb`, `AccountMenu`, `NotificationBell`. (UX §3)

### Notification components
`NotificationCenter` (list, deep-links), `NotificationItem` (actionable, type-iconed), `NotificationPreferences` (channel×type + quiet hours + mission-time). Every item deep-links to a Loop step (UX §15).

### Settings components
`SettingsNav`, `ProfileForm`, `ConsentControls` (legible toggles + data-sharing summary), `SecurityPanel` (sessions/MFA), `BillingPanel` (Stripe elements — **card data never touches our code**), `DangerZone` (export/delete w/ confirm). 

## 6.7 Component state coverage matrix (required per interactive component)

| Component class | Loading | Empty | Error | Success | Disabled | a11y-verified |
|---|---|---|---|---|---|---|
| Forms/inputs | ✓ | — | ✓ (field) | ✓ (toast) | ✓ | ✓ |
| Lists/tables | ✓ (skeleton) | ✓ (CTA) | ✓ (retry) | — | — | ✓ |
| AI surfaces | ✓ (stream) | ✓ (starters) | ✓ (**fallback**) | ✓ | (cap) | ✓ |
| Data-viz | ✓ (skeleton) | ✓ | ✓ | — | — | ✓ (table alt) |
| Workspace | ✓ | ✓ (bring artifact) | ✓ (autosave) | ✓ (Aha) | ✓ (gate) | ✓ |
> A component is **not done** until every applicable cell is implemented (Definition of Done, §19).

---

# PART 7 — STATE MANAGEMENT

## 7.1 The state taxonomy (four kinds, four tools)

```
┌ SERVER STATE ──────┐  ┌ GLOBAL UI STATE ──┐  ┌ LOCAL STATE ──┐  ┌ URL STATE ─────┐
│ TanStack Query      │  │ Zustand            │  │ useState/RHF   │  │ App Router      │
│ (readiness, roadmap,│  │ (nav open, ⌘K,     │  │ (form fields,  │  │ (filters, tabs, │
│  artifacts, threads)│  │  toasts, theme)    │  │  toggles)      │  │  modal, ids)    │
└─────────────────────┘  └────────────────────┘  └────────────────┘  └─────────────────┘
Rule: pick the NARROWEST scope that works. Don't globalize what's local.
```

| Kind | Tool | Examples | Never |
|---|---|---|---|
| **Server state** | TanStack Query (+ RSC initial fetch) | score, subscores, roadmap, catalog, threads, notifications | don't mirror server data into a global store |
| **Global UI** | Zustand (small slices) | sidebar/nav, command palette, toast queue, theme context | don't put server data here |
| **Local** | `useState`, React Hook Form | inputs, local toggles, wizard step UI | don't lift unless shared |
| **URL** | route params/searchParams | active dimension, catalog filters, open modal, thread id | don't duplicate in state |

## 7.2 Server state (TanStack Query) contract
| Concern | Policy |
|---|---|
| Query keys | typed, hierarchical (`['readiness', profileId]`, `['roadmap', profileId]`) per feature `queryKeys.ts` |
| Initial data | RSC fetches on server → hydrate Query cache (fast paint, no client waterfall) |
| Staleness | aligned to Arch cache tiers (§3.5): readiness/roadmap short stale + background refetch; catalog/taxonomy long |
| Invalidation | **event-driven**: on `ScoreUpdated`/`RoadmapGenerated` (via SSE) → invalidate relevant keys |
| Mutations | via BFF; optimistic where safe (§7.4) |
| Boundary validation | responses parsed with **Zod** before entering cache (FE-7) |

## 7.3 Realtime → cache sync (the score/mentor live path)
```
SSE channel (per session) ─▶ typed events:
   ScoreUpdated   → invalidate ['readiness'] , animate count-up
   ReviewCompleted→ invalidate ['work', attemptId] , toast + notify
   MentorToken    → append to streaming message (not cache)
   NotificationNew→ prepend ['notifications']
Rule: realtime NEVER writes authoritative state locally; it INVALIDATES/refetches (server = truth, FE-3).
```

## 7.4 Optimistic updates (where safe, never for scores)
| Action | Optimistic? | Rollback |
|---|---|---|
| Send mentor message | ✅ (append immediately) | mark failed + retry |
| Toggle notification pref | ✅ | revert on error |
| Skip roadmap item | ✅ (reorder) | revert |
| Save draft artifact | ✅ (local autosave) | queue + reconcile |
| Curate/publish portfolio | ⚠️ optimistic UI, confirm on server | revert + toast |
| **Score / level change** | ❌ **never** (server-authoritative, honesty) | n/a — always await truth (FE-3, XP-2) |
> **Law:** the score is never optimistically shown. Everything else may feel instant.

## 7.5 Caching layers (client)
```
L0 RSC render cache (server)   ← initial HTML/data
L1 TanStack Query cache        ← client server-state, background refetch
L2 Router cache (Next)         ← navigated segments, prefetch
L3 Browser (SW optional [V2])  ← offline drafts, static assets
```

## 7.6 Persistence
| Data | Where | Note |
|---|---|---|
| Session | httpOnly cookie (server) | never in JS-readable storage (§15) |
| Draft artifacts | IndexedDB (autosave) → sync on reconnect | offline resilience (Arch NFR-O) |
| UI prefs (theme, nav collapsed) | localStorage (non-sensitive only) | hydration-safe |
| Query cache | memory (optional persist for offline reads [V2]) | never persist sensitive score data long-term |
| **Never persisted client-side** | tokens (raw), PII, confidential artifact bodies beyond draft | FE-3/§15 |

## 7.7 State laws
1. Server data lives in Query, not global stores.
2. The score is never optimistic (FE-3).
3. URL is the source of truth for shareable/deep-linkable state.
4. Realtime invalidates; it doesn't author.
5. Validate at the boundary (Zod) before trusting any server/AI payload.

---

# PART 8 — AUTHENTICATION FLOW (frontend)

## 8.1 Session model
| Aspect | Choice | Why |
|---|---|---|
| Token storage | **httpOnly, Secure, SameSite cookies** (set by BFF/Auth) | not readable by JS → XSS-resistant (§15) |
| Access/refresh | short access + refresh; silent refresh via BFF | matches Arch §7.1 |
| Verify | server-side (BFF introspection, cached) | client never trusts its own token |
| MFA | TOTP challenge screen; recovery codes | Arch §7.1 |
| Zone F | **separate app + separate IdP + mandatory MFA** | isolation (Arch §7.9) |

## 8.2 Auth flow (frontend orchestration)
```
signup/login (client island) ─▶ BFF /auth ─▶ Auth service
   success → httpOnly cookie set (server) → client redirect by STATE (UX §3.5)
OAuth: button → provider → callback (server route) → cookie → redirect
Magic link: request → email → link → server verifies → cookie → redirect
Middleware guards every (app)/(settings)/(onboarding)/(org) route.
```

## 8.3 Route protection matrix
| Route group | Guard | Unauthed → | Wrong state → |
|---|---|---|---|
| (public) | none | — | — |
| (auth) | redirect if already authed | — | → /today |
| (onboarding) | authed | → /login | if complete → /today |
| (app) | authed + activated | → /login | if onboarding incomplete → resume |
| (settings) | authed | → /login | — |
| (org) [W3] | authed + org role | → /login | no role → 403 |
| console (F) | separate IdP + MFA | → console login | — |

## 8.4 Client auth responsibilities (and limits)
- **Does:** render auth forms, trigger BFF auth, react to session state, guard navigation, refresh silently, show MFA UI.
- **Never:** store raw tokens in JS storage, make authorization decisions on sensitive data, write scores/entitlements, hold privileged capabilities (FE-3, Arch AP-1).

## 8.5 Session-expiry UX
```
401 from BFF ─▶ attempt silent refresh
   ok → retry request transparently
   fail → soft interstitial: "Session expired — sign back in" (preserve in-progress draft)
Never lose the user's work: autosave draft before redirect (XP-8).
```

---

# PART 9 — DESIGN TOKEN INTEGRATION

> How the Brand Design System (Brand §3–§10) becomes code — the single source of truth pipeline. No hardcoded values anywhere (FE-2).

## 9.1 Token pipeline

```
packages/tokens/ (SOURCE OF TRUTH: JSON, one file per category)
        │  Style Dictionary build
        ├─▶ CSS variables (:root + [data-theme])         → styles/tokens.css
        ├─▶ Tailwind preset (colors/space/radius/type)   → packages/config/tailwind
        ├─▶ TS types (token unions for variant props)     → packages/tokens/types
        └─▶ Storybook docs (auto)                         → design reference
Components consume TOKENS via Tailwind classes / CSS vars — never raw hex/px.
```

## 9.2 Token categories (from Brand)
| Category | Source | Applied as |
|---|---|---|
| Color (semantic) | Brand §3.6/3.7 (`surface`, `on-surface`, `accent`, `interactive`, `live`, `error`…) | CSS vars per theme context |
| Color (ramps) | Brand §3.3/3.4 (Ember/Blue/neutrals) | Tailwind color scale |
| Typography | Brand §4.3 (display/headline/body/label-caps/score) | Tailwind text presets + `next/font` |
| Spacing | Brand §5.2 (4/8px scale) | Tailwind spacing preset |
| Radius | Brand §9.1 (4/8/12px, full) | Tailwind radius preset |
| Motion | Brand §10.2 (durations/easing) | CSS custom props + Framer variants |
| Elevation | Brand §9.3 (borders, **no shadow**) | border tokens only |

## 9.3 Theming (three contexts, zero component forks)
```
:root                → default (product/cool)
[data-theme="brand"] → warm (Paper + Ember)      ← (public)/(onboarding)/deck
[data-theme="dark"]  → graphite dark
Components reference semantic vars (var(--surface), var(--accent)); the CONTEXT swaps the values.
Never: theme-branching in component JS. Always: same component, different token values.
```

## 9.4 The token laws
1. **No literal values** in components — only tokens/variants (lint-enforced §18).
2. Semantic tokens (`--accent`) in components; raw ramps only inside the token layer.
3. **One ember accent per surface** — accent token used once (review gate, Brand §13).
4. Score states use tokens **+ shape** (provisional = steel + dashed), never color alone.
5. Motion uses motion tokens; reduced-motion disables/instant-swaps them.
6. Contrast pairings are pre-verified (Brand §3.12) — don't invent new fg/bg pairs without checking.

---

# PART 10 — ACCESSIBILITY IMPLEMENTATION

> Target: **WCAG 2.1 AA** across all surfaces (PRD-2 NFR-A; Brand §3.12). Accessibility is acceptance criteria (FE-5), verified in CI (axe) and review.

## 10.1 Implementation pillars
| Pillar | Implementation |
|---|---|
| Semantics | native elements first; landmarks (`header/nav/main/aside`); headings in order; Radix for complex widgets |
| Keyboard | every interactive element tabbable + operable; logical order; no keyboard traps (except intended modal focus-trap) |
| Focus | visible **2px Signal Blue ring** everywhere; focus return after modal/route; focus moved to new async results |
| Screen readers | `aria-*` only where native falls short; `aria-live` for streaming/score/toasts (polite); labelled controls |
| Color | never color-alone; pair with icon/label/shape (score states, statuses) |
| Motion | `prefers-reduced-motion` → instant/again-static equivalents (§11) |
| Forms | label association, `aria-invalid`, `aria-describedby`, inline errors tied to fields |
| Targets | ≥44px touch targets (mobile), ≥24px hit area min |

## 10.2 AI & dynamic content a11y (product-specific)
| Surface | a11y treatment |
|---|---|
| Mentor streaming | `aria-live="polite"`; announce "Mentor is responding"; stop control reachable; final message focusable |
| Score reveal/update | number + level **text label** + shape (not color); count-up respects reduced-motion; announce change |
| Charts (trajectory/dimensions) | **text/table equivalent** + `aria-label` summary; not the only representation |
| Assessment | SR-navigable items; no penalizing timers for AT; progress announced |
| Workspace | editor keyboard-operable; async review result announced + focused |

## 10.3 Testing & gating
- **axe-core** in unit/component + Playwright a11y scans (CI gate).
- Storybook a11y addon on every component.
- Manual: keyboard-only pass + screen-reader pass on MVP-critical flows (onboarding, workspace, readiness).
- Lint: `eslint-plugin-jsx-a11y` errors block merge.

## 10.4 a11y laws
1. Ship no interactive component without keyboard + focus + SR support.
2. Every chart/score has a non-visual equivalent.
3. Color never carries meaning alone.
4. Reduced-motion is always honored.
5. a11y regressions fail CI.

---

# PART 11 — ANIMATION STRATEGY

> "**Motion is measurement made visible**" (Brand §10). Precise, quick, purposeful — never decorative. Framer Motion for orchestration; CSS for micro.

## 11.1 Motion tokens (from Brand §10.2)
| Type | Duration | Easing |
|---|---|---|
| Micro (hover/toggle/focus) | 120–160ms | ease-out |
| Standard (enter/exit/expand) | 200–280ms | ease-in-out |
| Emphasis (score move, milestone) | 320–500ms | `cubic-bezier(0.2,0.8,0.2,1)` (no bounce) |
| Page transition | 200–300ms | fade + 8px rise |
| Ignite (ember, rare) | 150ms one-shot | ease-out |
| Live pulse (mint dot) | 1.6s loop | ease-in-out |

## 11.2 Signature motions (implemented as reusable variants)
| Motion | Where | Behavior |
|---|---|---|
| `countUp` | score/Δ changes | number animates to real value (never fake) |
| `drawLine` | TrajectoryChart first view | path draws L→R once |
| `riseFade` | content enter | 8px rise + fade, staggered ≤3 |
| `ignite` | milestone | ember scale 0.9→1 + fade (rare) |
| `streamIn` | mentor tokens | append without layout jank |

## 11.3 When NOT to animate (hard rules, Brand §10.5)
1. Never animate a score dishonestly (count-up reflects a real change only).
2. No motion on error states (calm, static).
3. No bounce/elastic overshoot.
4. No looping motion except the single live pulse.
5. No motion that delays reaching work.
6. Never animate dense tables/rows on load.
7. `prefers-reduced-motion` → disable/instant.

## 11.4 Performance guardrails
Animate only `transform`/`opacity` (GPU-friendly); no layout-thrashing properties; `will-change` sparingly; respect 60fps; heavy chart animations gated behind reduced-motion + visibility.

---

# PART 12 — RESPONSIVE STRATEGY

> Single responsive web app (PRD-1). **Parity of value, not layout** — mobile = habit device, desktop = workshop (UX §16/17).

## 12.1 Breakpoints (Brand §5.3)
| Name | Range | Columns | Primary role |
|---|---|---|---|
| Mobile | <768px | 4 | daily habit (Today, Mentor, Work, Readiness) |
| Tablet | 768–1023px | 8 | hybrid; adapt desktop patterns |
| Desktop | ≥1024px | 12 | deep work, multi-panel, dense data |
| Wide | ≥1440px | 12 (max container) | comfortable workshop |

## 12.2 Layout adaptations
| Element | Mobile | Tablet | Desktop |
|---|---|---|---|
| Nav | bottom tab (≤5) | bottom or rail | left sidebar |
| Readiness chip | header | header/sidebar | sidebar |
| Workspace | single column (tabs: Artifact/Mentor/Rubric) | 2-pane | 3-pane |
| Tables | **stacked cards** / h-scroll sticky | condensed table | full table |
| Dashboards | stacked | 2-col | multi-col |
| Modals | full-screen sheet | sheet/dialog | dialog |

## 12.3 Responsive method
- **Mobile-first** Tailwind breakpoints; progressive enhancement upward.
- Container queries [where supported] for component-level responsiveness (cards adapting to slot width).
- `useMediaQuery`/CSS for behavior swaps (bottom-nav ↔ sidebar).
- Touch-first: hover is enhancement only; ≥44px targets; no hover-only affordances.
- Test matrix: 360 / 390 / 768 / 1024 / 1440 widths in CI visual checks.

## 12.4 Responsive laws
1. Feature parity of value; layout differs by context.
2. Deep authoring/curation/admin nudge to desktop (available, not blocked) (UX §16.4).
3. No horizontal scroll except intentional data tables.
4. Body text ≥16px on mobile; no zoom-blocking.
5. Reflow > shrink for dense data.

---

# PART 13 — PERFORMANCE STRATEGY

> Latency is product-critical (sub-15-min loops, XP-9). Targets inherit PRD-2 NFR-P (page interactive ≤2s broadband; Mentor first token ≤3s; today-doc ≤1.5s).

## 13.1 Rendering & code splitting
| Technique | Application |
|---|---|
| **RSC default** | pages/layouts server-rendered; minimal client JS |
| **Streaming SSR + Suspense** | shell paints instantly; data/AI stream in |
| **Route-level splitting** | automatic per App Router segment |
| **Dynamic import** | heavy islands lazy-loaded: charts, Tiptap editor, command palette, code viewers |
| **Partial prerendering** [as available] | static shell + dynamic holes (e.g., public portfolio) |

## 13.2 Lazy loading
- Below-the-fold + non-critical islands `next/dynamic` (ssr:false where purely client).
- Heavy libs (editor, viz, markdown) loaded only on surfaces that use them.
- Images/artifacts lazy via `next/image` loading="lazy".

## 13.3 Prefetching
| Trigger | Prefetch |
|---|---|
| Nav link in viewport/hover | route + data (Loop surfaces are hot) |
| Today mission card | prefetch workspace route |
| Roadmap "next" | prefetch challenge |
| Catalog hover | prefetch challenge detail |
Rule: prefetch the **likely next Loop step**, not everything.

## 13.4 Caching (client)
Aligns to §7.5: RSC cache → Router cache → TanStack Query (background refetch) → optional SW [V2]. Static/taxonomy long-cached; readiness short-stale + realtime-invalidated.

## 13.5 Image & asset optimization
| Asset | Strategy |
|---|---|
| Images/avatars | `next/image` (AVIF/WebP, responsive srcset, blur placeholder) |
| Public portfolio artifacts | CDN + signed URLs; lazy; dimension-reserved (no CLS) |
| Fonts | `next/font` self-host (Geist/JetBrains Mono); `font-display: swap`; preloaded; no layout shift |
| Icons | Lucide tree-shaken; custom SVGs inlined/sprited |

## 13.6 Bundle optimization
| Lever | Rule |
|---|---|
| Tree-shaking | ESM-only deps; no barrel-file over-import |
| Bundle budgets | per-route JS budget enforced in CI (fail on regression) |
| Analyze | bundle analyzer in CI; watch heavy deps (editor/viz) |
| Dependencies | prefer small, focused libs; justify any >X KB add in PR |
| Client boundary | keep `'use client'` at leaves (§2.4) → less shipped JS |

## 13.7 Web Vitals targets
| Metric | Target |
|---|---|
| LCP | < 2.0s (p75) |
| INP | < 200ms |
| CLS | < 0.1 |
| Mentor first token | ≤ 3s (PRD-2 NFR-P-04) |
| Today interactive | ≤ 1.5s (NFR-P-07) |
Monitored via RUM (OTel web + Web Vitals) → Arch §5.7 dashboards; regressions alert.

## 13.8 Performance laws
1. Server-first; ship the least client JS that works.
2. Skeleton the shell; stream the rest; never a blank white wait.
3. Prefetch the next Loop step.
4. Never block the Loop on a slow AI call (fallback path).
5. Reserve space for async (no CLS).
6. Every heavy dep is lazy + justified.

---

# PART 14 — ERROR HANDLING

> Errors are **designed states**, not accidents (FE-4). Every error is calm, plain-language, and offers a next action (UX §5.0 / XP-3).

## 14.1 Error taxonomy & handling
| Class | Example | Handling |
|---|---|---|
| **Route render error** | data fetch throws in a segment | segment `error.tsx` boundary → friendly + retry; isolates blast radius |
| **Not found** | deleted portfolio, bad id | `not-found.tsx` → 404 with path home |
| **API/domain error** (typed) | validation, gate, conflict | inline/field or toast; explain + action (e.g., upgrade path on gate) |
| **Auth error** | 401/expired | silent refresh → else soft re-login (preserve draft) |
| **AI failure** | provider down/low-confidence | **typed fallback UI** (Mentor→KB, Reviewer defer) — never blocks (AP-4) |
| **Network/offline** | lost connection | offline banner; autosave; queued actions; retry on reconnect |
| **Unexpected** | uncaught | `global-error.tsx` + error tracking; generic recovery |

## 14.2 Error boundary hierarchy
```
global-error.tsx  (whole app crash — rare)
 └ (group) error.tsx      (zone-level)
     └ segment error.tsx  (surface-level — preferred: contain failures)
         └ component-level try/Suspense for islands (AI, charts)
Principle: fail as LOCALLY as possible; the rest of the app keeps working.
```

## 14.3 Typed errors at the boundary
- API responses parsed with **Zod**; failures become typed UI states (not raw throws).
- Error shape carries `code`, `userMessage`, `retryable`, `action` → components render consistently.
- Never surface raw stack/technical text to users; log full detail to tracking.

## 14.4 AI-specific error UX (critical)
```
AI call ─▶ timeout/error ─▶ typed Fallback component:
   Mentor:   "I can't reach my full brain — here's the relevant guide" (KB search)
   Reviewer: "Manual/mentor review suggested — your work is saved"
   Generator:curated fallback content
Always: user can proceed; work is never lost; one retry offered. (AP-4, UX §10/§12)
```

## 14.5 Error laws
1. Every error state renders a forward action (no dead ends).
2. Fail locally; contain blast radius per segment.
3. AI errors are graceful fallbacks, never blockers.
4. Never lose user work — autosave before any disruptive error path.
5. Plain language to users; full detail to tracking.

---

# PART 15 — FRONTEND SECURITY

> The client holds no authority (FE-3). Treat all external + AI + artifact content as untrusted (Arch §7.7).

## 15.1 Controls
| Threat | Control |
|---|---|
| XSS | no `dangerouslySetInnerHTML` on user/AI content; markdown via `rehype-sanitize`; escape by default; strict CSP (nonce-based) |
| Token theft | tokens in **httpOnly Secure SameSite cookies**, never JS storage |
| CSRF | SameSite cookies + CSRF token on state-changing BFF calls |
| Clickjacking | `frame-ancestors 'none'`; X-Frame-Options |
| Injection via artifacts/AI | artifact/AI text rendered as **data, never executed/instructions**; sanitize before render |
| PII in URLs | never put PII/secrets in query params (Arch privacy) |
| Supply chain | pinned deps, lockfile, `npm audit`/Snyk in CI, SRI for any external script |
| Secret exposure | **no secrets in client bundle**; only public config via `NEXT_PUBLIC_`; LLM/Stripe keys server-only |
| Payment data | Stripe Elements/hosted fields — **card data never touches our code** (PCI, PRD-1 §12.6) |

## 15.2 Content Security Policy (posture)
Nonce-based CSP: `default-src 'self'`; explicit allowlist for LLM stream endpoints (via BFF proxy, not direct), image/CDN origins, analytics; `object-src 'none'`; no inline scripts without nonce.

## 15.3 Untrusted-content rendering rules
1. AI/markdown → sanitize (allowlist) → render; strip scripts/iframes/handlers.
2. Artifact previews sandboxed (no active content execution).
3. User/community text escaped; links `rel="noopener noreferrer"`, external-flagged.
4. Never eval/Function() user or AI content.

## 15.4 Client authority limits (restated)
- No score writes, entitlement decisions, or consent bypass client-side.
- Route guards are UX convenience; **services enforce authorization** (Arch §7.2).
- Feature flags gate visibility, not security.

---

# PART 16 — TESTING STRATEGY

## 16.1 The testing pyramid
```
        ▲  E2E (Playwright)         — the Loop happy path + critical branches (few, high-value)
       ███ Integration/component    — RTL + MSW; feature components with mocked BFF
      █████ Unit                     — Vitest; pure logic, hooks, schemas, utils (many)
     ───────  + a11y (axe), visual (Storybook), contract (schema) as cross-cutting gates
```

## 16.2 Layers & tools
| Layer | Tool | Scope |
|---|---|---|
| Unit | Vitest | utils, hooks, Zod schemas, reducers, formatting |
| Component | RTL + MSW | components with mocked network; all states (loading/empty/error/success) |
| Visual regression | Storybook + Chromatic-style | catch unintended visual drift |
| a11y | axe-core (unit + e2e) | AA violations fail CI |
| E2E | Playwright | signup→activation (the Aha), workspace transform, readiness, publish portfolio |
| Contract | schema tests | frontend types match API/event schemas (Arch) |
| Performance | Lighthouse CI / Web Vitals | budgets per route |

## 16.3 Required E2E journeys (MVP)
```
1. Visitor → signup → onboarding → assessment → score reveal → first challenge → ACTIVATED
2. Today → start mission → workspace transform → submit → Δscore → streak
3. Readiness → dimension detail → targeted challenge
4. Portfolio → curate → publish → public /p/:handle loads
5. Mentor → ask → grounded reply → suggested action → workspace
6. AI outage path → graceful fallback (no block)
```

## 16.4 Testing laws
1. Every component test covers all applicable states (loading/empty/error/success/a11y).
2. The Loop happy path + AI-fallback path are always green before release.
3. Mock the network (MSW); don't hit real services in component tests.
4. a11y + contract + budget checks are merge gates.
5. Tests assert behavior/contracts, not implementation details.

---

# PART 17 — INTERNATIONALIZATION

> **i18n-ready from day one; English at MVP** (Brand NFR-L). No hardcoded copy anywhere.

## 17.1 Setup
| Aspect | Choice |
|---|---|
| Library | **next-intl** (App-Router-native) |
| Strings | externalized message catalogs (`packages/i18n`); keys, never inline literals |
| Routing | locale segment ready (`/[locale]/...`) — dormant at MVP (en) |
| Formatting | locale-aware dates/numbers/relative-time (Intl APIs) |
| Pluralization | ICU message format |
| RTL | logical CSS properties (`margin-inline`, `text-align: start`) → RTL-safe layouts |
| India-first | currency/locale hooks reserved (open Q18) |

## 17.2 i18n laws
1. No user-facing string literal in components — always a message key.
2. Never concatenate translated fragments (use ICU params).
3. Layouts use logical properties (RTL-safe).
4. Dates/numbers/currency always locale-formatted.
5. Copy lives with keys; designers/PMs edit catalogs, not components.

---

# PART 18 — CODING STANDARDS

## 18.1 TypeScript
| Rule | Standard |
|---|---|
| Mode | `strict: true`; no implicit any; `noUncheckedIndexedAccess` |
| `any` | banned (use `unknown` + narrowing) |
| Boundaries | Zod-validate all external/AI/API data before use (FE-7) |
| Types vs interfaces | `type` for unions/props; `interface` for extendable object shapes |
| Enums | prefer union literals / `as const` over TS enums |
| Nullability | explicit; no non-null `!` without justification |

## 18.2 React / Next
| Rule | Standard |
|---|---|
| Components | function components; small; single responsibility |
| Client boundary | `'use client'` at leaves only (§2.4) |
| Data | fetch in RSC/queries, not ad-hoc effects |
| Effects | minimize; derive, don't sync; no data-fetching in `useEffect` when a query fits |
| Keys | stable, meaningful list keys (never index for dynamic lists) |
| Props | explicit, typed; no prop drilling >2 levels (compose/context) |

## 18.3 Styling
| Rule | Standard |
|---|---|
| Tokens only | no hex/px literals (lint-enforced); use Tailwind token classes / CSS vars |
| Variants | CVA for component variants; `tailwind-merge` for overrides |
| One ember | one accent per surface (review) |
| No inline style | except dynamic computed values that can't be tokens (rare, justified) |

## 18.4 Lint rules (custom, enforced in CI)
```
✗ hardcoded color/space/radius literal            → error (use token)
✗ import across feature internals (not via index) → error (boundary)
✗ layer-direction violation (L1 importing L3)     → error
✗ 'use client' on a page/layout without need      → warn
✗ dangerouslySetInnerHTML on user/AI content      → error
✗ jsx-a11y violations                             → error
✗ missing loading/empty/error story               → warn (Storybook coverage)
```

## 18.5 Git & PR
| Rule | Standard |
|---|---|
| Branches | short-lived; feature-scoped |
| Commits | conventional commits |
| PR size | small, reviewable; one concern |
| PR checklist | states covered · a11y · tokens-only · tests · no client authority · flag-gated if W2/W3 |
| CI gates | typecheck, lint, unit, component, a11y, contract, bundle budget, e2e (critical) |

---

# PART 19 — FRONTEND DEVELOPMENT GUIDELINES

> Best practices for every future engineer. The **Definition of Done** and the habits that keep AI Foundry's frontend trustworthy and calm.

## 19.1 Definition of Done (a feature is done when…)
```
☐ Server-first: RSC where possible; client islands minimal
☐ All states implemented: loading (skeleton) · empty (CTA) · error (recover) · success · disabled
☐ AI/async has a typed fallback (never blocks the Loop)
☐ Accessible: keyboard · focus ring · SR · reduced-motion · color-not-alone
☐ Tokens only (no literals); one ember per surface
☐ Responsive: mobile/tablet/desktop verified
☐ No dead ends (every terminal state has a forward CTA)
☐ Boundary-validated data (Zod); typed errors
☐ No client authority (no score writes / privileged decisions)
☐ Tests: unit + component (all states) + a11y; e2e if on a critical path
☐ Storybook story with states; i18n keys (no literals)
☐ Feature-flagged if W2/W3; bundle budget respected
☐ Telemetry: key events instrumented
```

## 19.2 Golden rules (the daily heuristics)
| # | Rule |
|---|---|
| 1 | Push `'use client'` to the leaves; keep the tree server-first. |
| 2 | If it's server data, it lives in TanStack Query — not a global store. |
| 3 | The score is never optimistic and never client-written. |
| 4 | Treat AI + artifact + community content as untrusted — sanitize, escape, label. |
| 5 | Every async surface: skeleton → content → typed fallback. |
| 6 | No literal values — reach for a token. |
| 7 | One ember accent per surface; whitespace over clutter. |
| 8 | Every empty/error/success renders a next step. |
| 9 | Accessibility is not optional; it's a merge gate. |
| 10 | Import features via their `index.ts`; respect the seams. |
| 11 | Autosave before anything that could lose work. |
| 12 | When unsure, render the calmer, simpler thing. |

## 19.3 Code review focus (what reviewers check first)
```
1. Client authority?    → no score/entitlement/consent decisions client-side
2. Untrusted content?   → sanitized/escaped/labeled
3. All states?          → loading/empty/error/success/disabled + no dead end
4. a11y?                → keyboard/focus/SR/contrast/reduced-motion
5. Tokens?              → no literals; one ember
6. Boundaries?          → feature seams; layer direction; small client islands
7. Perf?                → lazy heavy deps; prefetch next step; no CLS
```

## 19.4 Onboarding a new engineer (first-week path)
```
read: Brand System §3–§10 · UX Bible §5 (screens/states) · this Bible §0/§1/§6/§19
build: a primitive in Storybook (all states + a11y) → a feature component → a screen
learn: the token pipeline (§9), the state taxonomy (§7), the DoD (§19.1)
ship:  a small flag-gated improvement behind review
```

---

## Appendix A — Layer & dependency rules (quick reference)
```
Tokens (L0) ◀ Primitives (L1) ◀ Patterns (L2) ◀ Feature (L3) ◀ Screens (L4)
Features import each other only via index.ts. Client islands at leaves.
Server = truth. Client = presentation + orchestration. Score = read-only.
```

## Appendix B — Traceability to the knowledge base

| Frontend decision | Source |
|---|---|
| Next.js + RSC + streaming; TS; BFF | Arch §1/§9 |
| Score read-only on client; no client authority | Arch AP-1; PRD-2 FR-010 |
| AI typed fallbacks; never block the Loop | Arch AP-4; UX XP-3; PRD-2 BR-055 |
| Consent-aware rendering; untrusted content handling | Arch AP-3/§7.7 |
| Tokens/theme pipeline; one-ember; no-shadow depth | Brand §3–§10 |
| Screen inventory, states, nav, dashboards | UX §3/§5/§7 |
| Latency/Web-Vitals targets | PRD-2 NFR-P |
| WCAG 2.1 AA | PRD-2 NFR-A; Brand §3.12 |
| Resumability, state-aware routing | PRD-1 §9; UX §3.5; PRD-2 GL-2 |
| Wave-gated W2/W3 surfaces via flags | Arch §5.10; Bible §9.4 |
| i18n-ready, English MVP, RTL-safe | Brand NFR-L |

---

### End of Frontend Architecture Bible v1.0

**What this document established:** the permanent frontend engineering handbook — a server-first philosophy; a fully-justified stack (Next.js App Router, TypeScript, Tailwind+tokens, Radix, TanStack Query, Zustand, RHF+Zod, Framer Motion); the monorepo + feature-module structure with enforced seams; routing, layout, and a complete component architecture expressed as contracts; the four-kind state model with score-never-optimistic; the auth/session model with no client authority; the design-token pipeline that makes the Brand System real in code; accessibility, animation, responsive, and performance strategies tied to measurable targets; error handling as designed states; frontend security treating AI/artifact content as untrusted; a testing strategy centered on the Loop; i18n-readiness; coding standards; and the Definition of Done — all strictly consistent with the Product Bible, PRD Parts 1–2, Readiness Engine, Engineering Architecture, Brand System, and UX Bible.

**No implementation code, no mockups — this is the specification those artifacts must follow.**

**Invariants that never change:** the client never holds authority · the score is read-only and never optimistic · AI never blocks the Loop · untrusted content is always escaped · tokens only · accessible by construction · no dead ends.

*This is the Frontend Architecture Bible for AI Foundry v1.0. Extend it; do not dilute it.*
