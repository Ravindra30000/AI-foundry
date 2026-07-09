# docs/ — Source of Truth (router)

The agent should reach these **through skills** (progressive disclosure), not by reading whole files. Start every session at `implementation-plan.md`.

## Layout
- `implementation-plan.md` — **START HERE.** Build sequence (Phases 0–8) + citation map. Feed the agent ONE work package at a time.
- `bibles/` — the 16 locked documents (chunked ≤~1,500 lines each; see naming below). Loaded in sections by skills.
- `ux/screens/` — Stitch-generated screens, one folder per `SCR-nn` (markup + screenshot).
- `specs/` — per-package specs the agent writes before implementing (SDD artifacts).

## Bible file names (used by skills)
```
bibles/product-bible.md        bibles/prd-1.md            bibles/prd-2.md
bibles/readiness-engine.md     bibles/ux-bible.md         bibles/brand-system.md
bibles/frontend-bible.md       bibles/backend-bible.md    bibles/ai-bible.md
bibles/data-bible.md           bibles/api-bible.md        bibles/infra-bible.md
bibles/security-bible.md       bibles/market-research.md  bibles/competitive-analysis.md
bibles/product-strategy.md     bibles/engineering-architecture.md  bibles/visual-identity.md
```

## Chunking rule
If any bible is huge, split it by Part into `bibles/<name>/part-NN.md` and keep a `bibles/<name>/INDEX.md` mapping Part → file. Skills cite `§section`; keep section numbers stable so citations never rot.

## The golden rule
Never dump a whole bible into the agent. The skill for the task pulls only the cited section. Keep `AGENTS.md` + `.agents/rules/` short — they are always in context.
