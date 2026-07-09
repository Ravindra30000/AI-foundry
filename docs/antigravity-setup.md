# AI Foundry — Antigravity Workspace Setup

Drop the contents of this kit into your repo root so Antigravity loads context correctly.

## 1. Place the files
```
<repo-root>/
├─ AGENTS.md                     ← always-on constitution (root)
├─ .agents/
│  ├─ rules/                     ← always-on: invariants + stack/conventions
│  ├─ skills/                    ← on-demand knowledge (load only when task matches)
│  └─ workflows/                 ← /build-feature slash command
├─ docs/
│  ├─ implementation-plan.md     ← START HERE each session (build order + citations)
│  ├─ bibles/                    ← the 16 locked docs (chunked) + stitch-prompt-pack.md
│  ├─ ux/screens/                ← Stitch exports, one folder per SCR-nn
│  └─ specs/                     ← the agent writes per-package specs here
└─ design/tokens/                ← brand tokens (colors/type/spacing)
```

## 2. Import your generated documents
Copy each generated bible into `docs/bibles/` using the names in `docs/README.md`. Copy the
implementation plan to `docs/implementation-plan.md` and the Stitch pack to `docs/bibles/stitch-prompt-pack.md`.
Copy your Stitch screen exports into `docs/ux/screens/SCR-nn-*/`.

## 3. Add the remaining skills (same template)
This kit ships 4 exemplar skills (readiness-engine, auth-identity, api-contracts, ui-screens).
Create the rest by copying the template — one per feature area from the citation map:
`onboarding-consent, assessment, roadmap, today-habit, workflows-workspace, ai-mentor, portfolio,
community, notifications, settings-privacy, billing, events-async, graph-consent, search,
infra-devops, admin-zonef`.
Each SKILL.md = YAML frontmatter (name + a precise "when to use" description) + which `docs/bibles/*.md §section`
to read + the domain's hard rules + a definition of done. Keep them short; they point, they don't duplicate.

Tip: you can ask Antigravity itself to generate the missing skills from `docs/implementation-plan.md`'s
Master Citation Matrix — one skill per row, using the exemplars as the pattern.

## 4. Build loop (per session)
1. Open the workspace in Antigravity. It auto-loads `AGENTS.md` + `.agents/rules/`.
2. Type `/build-feature`. The agent finds the next package, loads the matching skill, writes a spec, pauses.
3. Approve the spec → it implements → verifies against the Definition of Done → stops for review.
4. Review (Antigravity's review checkpoints catch guardrail violations), merge, next package.

## Why this shape
- **Rules stay tiny** → always in context, never truncated (the 10 invariants + stack).
- **Bibles live in skills' references** → loaded only when relevant → no context bloat, no hallucinated hunting.
- **The implementation plan is the router** → the agent always knows what to build next and exactly which section to read.
- Antigravity resets context between sessions; this structure is the persistence layer that survives that.
