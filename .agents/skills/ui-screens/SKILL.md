---
name: ui-screens
description: When building or styling any UI screen, React/Next.js component, page, or design-system primitive. Use to apply the AI Foundry brand (Ink + one Ember + Signal Blue, Geist + mono numerics, flat, 8px) and wire the Stitch-generated screens correctly.
---

# Skill: UI Screens & Design System

> [!NOTE]
> MVP STACK NOTE (see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md)):
> Next.js is deployed on Vercel. Wire Stitch screens in `docs/ux/screens/` as Next.js components, reading data via the Supabase client under RLS.

## Read for the task
- The screen's spec (purpose, data, actions, states) → `docs/bibles/ux-bible.md` §5 (find the `SCR-nn` id).
- Its generated markup → `docs/ux/screens/SCR-nn-*` (Stitch output — use as the visual/layout starting point, then wire to real data).
- Design tokens & rules → `design/tokens/` and `docs/bibles/brand-system.md` §0–4, §13.
- Frontend architecture (RSC vs client, BFF, state, streaming) → `docs/bibles/frontend-bible.md`.

## Hard rules (the brand)
- Surfaces: warm Paper (`#F2EFE8`) for brand/marketing; cool Vapor (`#F5F7FA`) and pure white cards for the product/app interface.
- Text = Deep Ink (`#14161A`). **Exactly ONE Ember (`#E1562A`) element per screen** (the single most important action/signal). Signal Blue (`#2B5FFF`) for data/interactive/nav; Calibration Mint (`#00C2A8`) for live status only.
- Geist type; **JetBrains Mono for every number/score**. Flat — no shadows/gradients; hairline borders `#E7EBF1`. 8px grid.
- Read operations can query the Supabase database directly from client components (using standard RLS constraints). Mutations must be sent to BFF route handlers.
- No red/pass-fail; low scores are "high-opportunity". **No dead ends** — every empty/error/success state has a forward CTA. WCAG-AA, visible 2px blue focus rings, keyboard-navigable.
- Build reusable primitives in `packages/ui`; consume tokens, never hardcode hex in components.

## Definition of done
Screen matches its SCR spec + brand tokens; one ember max; mono numerics; flat; responsive; no dead ends; a11y passes; data wired to the real contract (client queries Supabase via RLS; mutations run through BFF route handlers).
