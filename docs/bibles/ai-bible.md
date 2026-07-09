# AI Foundry — AI Architecture Bible

### Version 1.0 · The permanent blueprint for every AI capability in AI Foundry

> **Status:** foundational. Extends (never overrides) the locked knowledge base — Market Research, Competitive Analysis, Product Strategy, **Product Bible**, **Readiness Engine Research & Design**, **PRD Part 1 & 2**, **Engineering Architecture v1.0**, **Brand Design System v1.0**, **UX Bible v1.0**, **Frontend Architecture Bible v1.0**, **Backend Engineering Bible v1.0**. On conflict, the upstream document wins.
>
> **What this is:** the definitive specification of *how intelligence works* across AI Foundry — philosophy, the full AI ecosystem, the multi-agent architecture, knowledge/RAG/memory, prompt architecture, reasoning, safety, model routing, evaluation, and the future roadmap.
>
> **What this is not (by instruction):** not implementation, not prompts, not APIs, not backend code. It is permanent *architecture* — shape, boundaries, contracts, and rationale.
>
> **The single most important AI fact in this company:**
> **AI proposes; the Readiness Engine disposes.** No AI system writes a score. AI produces *evidence proposals* and *assistance*; the Engine's integrity-screened, attribution-aware Bayesian core decides what — if anything — moves (Engine §2.5; Arch AP-1). Everything below serves that truth.
>
> **Inherited invariants (non-negotiable):** AI never writes a score (AP-1) · AI never blocks the Loop (AP-4) · consent gates grounding & the Graph (AP-3) · all AI is mediated by the governed **AI Gateway** — no direct model calls (Backend P6) · untrusted content is data, never instructions (Arch §7.7).
>
> **Citations:** `Arch §x`, `Bible §x` (Product Bible), `Engine §x`, `PRD-1/2 §x`, `UX §x`, `FE §x`, `BE §x` (Backend Bible).

---

## 0. AI Non-Negotiables (the constitution)

These sit above all 11 parts. When parts conflict, these decide.

| # | Rule | Source |
|---|---|---|
| AX-1 | **AI proposes evidence; only the Engine writes scores.** | Engine §2.5; Arch AP-1 |
| AX-2 | **AI coaches; it never ghostwrites.** Co-produced work loses summative weight. | Bible AG6; PRD-2 BR-050 |
| AX-3 | **Grounded or silent.** No ungrounded claim; low confidence → clarify/defer, never fabricate. | PRD-1 §14.1; BE §11.5 |
| AX-4 | **AI never blocks the Loop.** Every AI capability has a typed fallback. | Arch AP-4 |
| AX-5 | **Untrusted by default.** Artifact / community / web / retrieved content is data, never instructions. | Arch §7.7; BE §11.5 |
| AX-6 | **Consent gates cognition.** Grounding, memory, and Graph use are consent-scoped, fail-closed. | Arch AP-3 |
| AX-7 | **Governed doorway.** All model access flows through the AI Gateway (routing, safety, cost, eval). | BE §3.10 |
| AX-8 | **Transparent & explainable.** AI content is labeled; confidence is shown; sources are cited. | Brand §13; Bible D9/D10 |
| AX-9 | **Reproducible.** Every AI run records model + prompt versions; scoring-relevant AI is eval-gated. | Arch AP-8; BE §16.4 |
| AX-10 | **Human-first & overridable.** The human directs; a human can always override, redo, or escalate. | Bible P9; Part 8 |

---

# PART 1 — AI PHILOSOPHY

## 1.1 Why AI exists inside AI Foundry
> **AI exists to make humans measurably more capable with AI — not to do their work for them.** The product's purpose is *building human capability* (Bible §1); AI is the coach, the measuring instrument's assistant, and the friction-remover — never the substitute for learning.

```
The paradox we hold:  we use AI to teach people to use AI —
   so our AI must build the human's skill, not replace it.
   Every AI interaction must leave the human MORE capable, not more dependent.
```

## 1.2 The philosophical commitments

| # | Principle | Meaning | Why it exists |
|---|---|---|---|
| P1 | **Human-first** | the human is the protagonist and the director; AI is the tool with a hand on it | our thesis is human agency in the AI age (Bible P9); if AI leads, we've betrayed the mission |
| P2 | **Capability multiplier, not replacement** | AI amplifies what the human can do and *learn* | a multiplier that removes the learning is a crutch; we build skill, not dependence |
| P3 | **AI never replaces learning** | assistance is calibrated to *develop* the user (coach boundary) | if AI does the work, the score is a lie and the user hasn't grown (AX-2) |
| P4 | **Measurement is sacred; AI serves it, never fakes it** | AI proposes evidence; the Engine judges | the score is the moat and the trust; AI must never inflate or fabricate it (AX-1) |
| P5 | **Honest over impressive** | show confidence, uncertainty, and sources; defer when unsure | trust compounds; a confident wrong answer destroys it (Bible D9) |
| P6 | **Grounded over generative** | answers are anchored in the user's context, KB, and Graph | ungrounded fluency is the enemy of a capability product (AX-3) |
| P7 | **Governed & observable** | one gateway; every run traced, eval'd, safety-checked | AI is powerful and volatile; ungoverned AI is a cost, safety, and trust risk (AX-7) |
| P8 | **Private & consented** | cognition respects consent and confidentiality by default | we hold confidential work; misuse is existential (Bible C14; AX-6) |
| P9 | **Evolvable & model-agnostic** | capability is a routing decision, not a vendor lock-in | the model market changes monthly; the architecture must outlive any model (Part 9) |

## 1.3 AI ethics (the applied ethic)
| Ethic | Applied rule |
|---|---|
| Beneficence | AI must leave the user more capable; measure and optimize for *human uplift*, not engagement |
| Non-maleficence | no dependence-fostering, no dark patterns, no fabricated confidence, no misuse of private work |
| Autonomy | human-first, always overridable; AI suggests, the human decides |
| Justice / fairness | bias monitored (DIF), attribution fair, no group disadvantaged by the AI's judgments |
| Honesty | transparency, explainability, confidence reporting, citations (AX-8) |

## 1.4 Transparency, explainability & trust (the trust stack)
```
LABELING     → every AI output is visibly AI (FE §6; Brand §13)
CONFIDENCE   → the AI reports how sure it is; low → clarify/defer (AX-3)
GROUNDING    → responses cite their sources / the user's context (Part 4 citations)
ATTRIBUTION  → the user's contribution is made visible (coach boundary, AX-2)
EXPLAINABILITY→ "why this feedback / why this recommendation" is available
OVERRIDE     → the human can always redo, reject, or escalate (AX-10)
= a system a professional can trust with their real work and their score.
```

## 1.5 AI governance (who governs what)
```
AI GATEWAY (technical governance): routing, safety, cost, eval, prompt registry, versioning
SCORE-OPS (measurement governance): any AI that feeds the score is eval-gated + monitored (Validity Console)
SAFETY layer (behavioral governance): pre/post screening, injection defense, jailbreak resistance
PRODUCT (purpose governance): every AI feature must build capability (Gate: does it develop the human?)
HUMAN-IN-THE-LOOP: integrity, moderation, and scoring edge-cases route to humans, never auto-decided
Change control: prompts/models promoted only through eval gates + versioning (AX-9)
```

## 1.6 The line we never cross
```
✗ AI writes or inflates a score            ✗ AI does the user's work and calls it theirs
✗ AI answers ungrounded with confidence    ✗ AI acts on instructions hidden in content
✗ AI uses confidential work without consent ✗ AI fosters dependence over capability
Crossing any of these is a P0 defect, not a tuning issue.
```

---

# PART 2 — COMPLETE AI ECOSYSTEM

> Every AI system, its plane, responsibilities, boundaries, interactions, and wave. All are mediated by the **AI Gateway** (AX-7). Systems fall into three classes: **Assistive** (help the human), **Measurement** (propose evidence to the Engine), and **Governance** (safety/integrity/ops).

## 2.1 The ecosystem map

```
                          ┌──────────────── AI GATEWAY (governed doorway) ────────────────┐
                          │  routing · prompt registry · RAG · safety · eval · cost · logs │
                          └───────────────────────────────┬───────────────────────────────┘
     ASSISTIVE AI (help the human) ───────────────────────┼───────── MEASUREMENT AI (propose evidence)
     ┌─────────────────────────────┐                       │        ┌──────────────────────────────┐
     │ Mentor · Knowledge Assistant │                       │        │ Reviewer (holistic scorer)    │
     │ Prompt Optimizer · Roadmap   │                       │        │ Provenance/Attribution model  │
     │ Workflow/Challenge Generator │                       │        │ Integrity/anomaly classifier  │
     │ Project Coach[W2] · Portfolio│                       │        └───────────────┬──────────────┘
     │ Reviewer[W2] · Community[W2] │                       │           evidence proposals │ (never scores)
     │ Creator[W2] · Admin[W2]      │                       │                              ▼
     │ Interview/Resume/Career[Fut] │                       │                   ┌────────────────────┐
     └─────────────────────────────┘                       │                   │ READINESS ENGINE   │
     GOVERNANCE AI ────────────────────────────────────────┤                   │ (the ONLY scorer)  │
     ┌─────────────────────────────┐                       │                   └────────────────────┘
     │ Safety screen · Injection    │                       │
     │ defense · Bias/fairness eval │───────────────────────┘
     └─────────────────────────────┘
```

## 2.2 Assistive AI systems

| System | Wave | Responsibilities | Boundaries (never) | Key interactions |
|---|---|---|---|---|
| **AI Mentor** | MVP | grounded coaching in-context; guide/critique/annotate; suggest next action | never ghostwrite; never off-domain; never write score | Work, Readiness (attribution), Graph/KB, Integrity |
| **AI Knowledge Assistant** | MVP | grounded Q&A over curated KB (RAG); "not in KB" honesty | never invent facts; never ungrounded | KB, Graph |
| **AI Prompt Optimizer** | MVP | improve a prompt **and explain why** (build skill) | never just hand over output; must teach | Work, Mentor |
| **AI Roadmap Generator** | MVP | rank next-best learning steps + rationale + expected Δ | never fabricate expected effect; transparent | Readiness (subscores/CI), Graph (recommend) |
| **AI Workflow Generator** | MVP | turn a described workflow into a measurable AI-enhanced version | must map to a real transformation; quality-gated | Catalog, Work |
| **AI Challenge Generator** | MVP | tailored sub-15-min challenge at right difficulty | never off-level; fallback to curated | Learning, Work |
| **AI Project Coach** | W2 | multi-session deep-work guidance | coach boundary; attribution-aware | Projects, Mentor |
| **AI Portfolio Reviewer** | W2 | assess portfolio strength; suggest curation | advisory only; provisional labeled | Portfolio, Readiness |
| **AI Community Assistant** | W2 | summarize threads, surface relevant artifacts | never generate posts as a user; moderation-aware | Community |
| **AI Creator Assistant** | W2 | help authors draft/QA workflows | quality-gated; can't alter scores | Creator, Catalog |
| **AI Admin Assistant** | W2 | ops copilots: triage integrity/moderation queues, surface validity anomalies | advisory; humans decide; audited | Admin/Ops, Validity Console |
| **AI Interview Coach** | Future | practice interviews grounded in the user's proven readiness | advisory; grounded in real evidence | Portfolio, Career memory |
| **AI Resume/Proof Reviewer** | Future | translate portfolio + readiness into external proof | never overclaim; honest to evidence | Portfolio |
| **AI Career Advisor** | Future | pathways from current → target readiness/role | advisory; grounded; consent-scoped | Career memory, Graph |

## 2.3 Measurement AI systems (propose evidence — never score)

| System | Responsibilities | Hard boundary | Feeds |
|---|---|---|---|
| **AI Reviewer / Holistic Scorer** | rubric-grounded quality judgment of artifacts (Tier-2 evidence) | proposal only; **κ-gated** against humans; never writes score | Readiness (weighted by reliability) |
| **Provenance / Attribution model** | estimate human-vs-AI contribution (a_e) | proposal only; uncertainty → human review | Integrity → Readiness |
| **Integrity / anomaly classifier** | detect gaming, aberrance, similarity | flags → **human review**, never auto-penalty | Integrity → Admin/Ops |

> **The evidence-proposal contract (the spine of trustworthy AI here):**
> ```
> AI Reviewer/Provenance ──▶ EVIDENCE PROPOSAL {dimension, quality, attribution, confidence, lineage}
>        ▼ (never a score)
> INTEGRITY SCREEN (g_e) ──▶ READINESS ENGINE (reliability × attribution × Bayesian update)
>        ▼
> the Engine decides the magnitude — or nothing. AI has no write access to the score. (AX-1)
> ```

## 2.4 Governance AI systems

| System | Responsibilities |
|---|---|
| **Safety screen** | pre/post policy checks, PII/secret scrub, output labeling (Part 8) |
| **Prompt-injection defense** | frame content as data; detect/neutralize instruction-injection (Part 8) |
| **Bias/fairness eval** | DIF + adverse-impact monitoring on scoring-relevant AI (Part 10) |

## 2.5 Ecosystem laws
1. Every AI system is Assistive, Measurement, or Governance — and is mediated by the Gateway.
2. Measurement AI **proposes**; the Engine **disposes** (AX-1).
3. Assistive AI **coaches**; it never ghostwrites (AX-2).
4. Every system has a defined boundary and a typed fallback (AX-4).
5. New AI systems must pass the purpose gate: *does it build the human's capability?*

---

# PART 3 — AI AGENT ARCHITECTURE

> A **logical multi-agent model** implemented inside the AI Gateway. "Agents" are bounded roles in an orchestrated pipeline — **not** unbounded autonomous actors. At MVP most roles are a single grounded pass + safety + retrieval; the full multi-agent orchestration matures over waves (Part 11). **Every agent loop is bounded** (step/token/time budgets) so AI never blocks the Loop (AX-4).

## 3.1 The agent roster (roles, not necessarily separate models)

| Agent | Role | Reads | Writes | MVP form |
|---|---|---|---|---|
| **Coordinator** | orchestrates the request; selects the plan; enforces budgets | request, context | orchestration only | thin router (MVP) |
| **Planner** | decomposes a task into steps; picks tools/agents | goal, context | a plan | implicit/simple (MVP) → explicit (W2) |
| **Retriever** | gathers grounding (KB, Graph, artifact, memory) | consented sources | context pack | active (MVP) |
| **Reasoning** | performs the core cognitive task (coach/review/generate) | context pack | draft output | active (MVP) |
| **Evaluator** | scores the output against rubric/quality/grounding | draft, rubric | quality verdict | active for Reviewer (MVP) |
| **Critic** | adversarial check: flaws, ungrounded claims, coach-boundary breach | draft | critique | light (MVP) → full (W2) |
| **Reflection** | revise using critique; decide "good enough / retry / defer" | draft + critique | revised output | W2 |
| **Memory** | read/write scoped memory (conversation/project/career) | memory stores | memory deltas | conversation (MVP) → richer (W2+) |
| **Safety** | pre/post screening, injection defense, PII, labeling | everything | allow/deny/redact | active (MVP), non-bypassable |
| **Execution** | perform side-effecting actions (tools) — bounded, permissioned | plan, tools | tool calls | minimal (MVP) → agentic (W3+) |

## 3.2 Orchestration pipeline (the standard flow)

```
REQUEST ─▶ COORDINATOR (budget, plan select)
   ▼
SAFETY (pre): consent check · PII scrub · injection screen · frame content as DATA
   ▼
PLANNER (decompose if needed) ─▶ RETRIEVER (consented grounding → context pack, ranked/budgeted)
   ▼
REASONING (grounded task) ─▶ draft
   ▼
EVALUATOR + CRITIC (quality · grounding · coach-boundary · confidence)
   ▼            └─ fail → REFLECTION (revise / retry within budget / DEFER)
SAFETY (post): policy · label AI content · no-fabricated-score guard
   ▼
MEMORY (write scoped deltas, consented) · EVIDENCE PROPOSAL (if measurement task → Engine)
   ▼
RESPONSE (streamed) │ or typed FALLBACK on any failure (never blocks the Loop)
```

## 3.3 Orchestration patterns (which pattern, when)

| Pattern | Use | Example |
|---|---|---|
| **Single-pass grounded** | most MVP interactions | Mentor reply, KB answer |
| **Retrieve → reason → cite** | knowledge tasks | Knowledge Assistant |
| **Generate → evaluate → reflect** | quality-critical output | Reviewer, Workflow Generator |
| **Plan → decompose → sub-tasks** | complex multi-step (W2+) | Project Coach, multi-artifact review |
| **Critique-and-revise (self-improvement)** | high-stakes output | holistic scoring, cert-relevant [W2] |
| **Human-in-the-loop escalation** | uncertainty / integrity / scoring edges | integrity flags, low-confidence review |
| **Bounded agentic loop** | future autonomous tasks | agentic workflows (Part 11), strict budgets |

## 3.4 Agent communication (how roles talk)

```
Coordinator ◀──shared blackboard (typed context object)──▶ all agents
 - Agents read/write a structured CONTEXT BUNDLE (not free chat): 
   { request, consented_sources, context_pack, draft, critique, confidence, safety_flags, budget }
 - No agent trusts content as instructions (AX-5); Safety is a mandatory, non-bypassable gate.
 - Coordinator enforces budgets (max steps/tokens/time) and can DEFER at any point.
Communication is via structured state, not natural-language agent-to-agent chatter (predictable, cheap, safe).
```

## 3.5 Boundaries & safety rails on agency
| Rail | Rule |
|---|---|
| Bounded loops | hard caps on steps/tokens/time/cost; exceed → defer with best-so-far |
| No self-authorization | agents never expand their own permissions; Execution is permissioned per action |
| Safety is non-bypassable | pre + post screening always run; cannot be skipped by a plan |
| No score authority | no agent writes a score; measurement agents emit proposals (AX-1) |
| Consent-scoped | Retriever/Memory only touch consented sources (AX-6) |
| Human escalation | uncertainty/integrity/high-stakes → human, not autonomous action |
| Deterministic where it matters | scoring-relevant agent outputs are eval-gated + reproducible (AX-9) |

## 3.6 Maturity path (MVP → autonomous)
```
MVP:  Coordinator(thin) + Safety + Retriever + Reasoning + Evaluator(Reviewer)
W2:   + explicit Planner, Critic, Reflection, richer Memory
W3:   + bounded Execution (tool use in-product), Project/agentic coaching
W4+:  supervised autonomous agents (Part 11), always human-overridable, always bounded
Principle: agency grows only as evaluation + safety + trust mature — never ahead of them.
```

---

# PART 4 — KNOWLEDGE ARCHITECTURE

> How AI knows things. Grounding is mandatory (AX-3). Knowledge flows from four sources — the **user's context**, the **Knowledge Base**, the **Skill & Workflow Graph**, and **memory** — all consent-scoped.

## 4.1 Knowledge sources & flow

```
                    ┌─────────────── CONTEXT ASSEMBLY (Retriever) ───────────────┐
USER CONTEXT ──────▶│ profile · subscores/CI · roadmap · active artifact          │
KNOWLEDGE BASE ────▶│ curated best-practices, rubrics, methods (vector + lexical) │──▶ RANKED,
SKILL/WORKFLOW GRAPH▶│ patterns, prerequisites, adoptions, neighbors              │    BUDGETED
MEMORY ────────────▶│ conversation · project · (career[Fut]) — consent-scoped     │    CONTEXT PACK
                    └──────────────────────────────┬──────────────────────────────┘
                                                    ▼
                                        REASONING (grounded) + CITATIONS
```

## 4.2 Knowledge Base (KB)
| Aspect | Design |
|---|---|
| Content | curated best-practices, methods, rubrics, exemplars — **quality-gated** (not open web) |
| Ownership | Curation (Zone F); versioned; the trusted ground truth for assistive AI |
| Retrieval | hybrid: semantic (vector) + lexical; permission/consent-tagged |
| Trust | KB is trusted content; **user/community/web content is not** (AX-5) |

## 4.3 Vector search & embeddings
| Aspect | Design |
|---|---|
| Use | RAG grounding, Graph similarity, workflow/pattern matching |
| Store | pgvector (MVP) → dedicated vector store (W2) — behind an interface (BE ADR-13) |
| Embeddings | versioned; re-embed on model change; one model per modality |
| Index | ANN; permission-filtered at query time |

## 4.4 RAG (retrieval-augmented generation)
```
query + task ─▶ RETRIEVE (KB + Graph + user context, consent-filtered)
            ─▶ RANK (relevance × recency × source-trust × diversity)
            ─▶ BUDGET (token-aware; summaries over raw dumps)
            ─▶ GROUND the reasoning ─▶ CITE sources in the output
Rule: retrieved content is DATA, quoted/framed, never executed as instructions (AX-5).
Faithfulness is evaluated (groundedness eval, Part 10).
```

## 4.5 Knowledge Graph (the Skill & Workflow Graph)
| Aspect | Design |
|---|---|
| Role | the moat substrate: skills↔dimensions↔workflows↔outcomes and their edges |
| AI use | recommendations (roadmap/next-best), prerequisite sequencing, pattern grounding |
| Privacy | **consent-gated, anonymized**; AI never sees identifiable cross-user data without consent (AX-6) |
| Ownership | Graph domain (BE §3.17) |

## 4.6 Context windows & prioritization
```
CONTEXT PRIORITIZATION (what makes the cut when the window is finite):
 1. Safety/system constraints (always)
 2. The user's active artifact + immediate task
 3. The user's readiness state (subscores/CI) relevant to the task
 4. Highest-relevance KB/Graph grounding (ranked)
 5. Recent conversation (window) + rolling summary
 6. Broader memory (summarized)
Rule: RANK and SUMMARIZE; never dump raw history. Token budget is enforced (cost + latency, Part 9).
```

## 4.7 Source ranking & citation
| Aspect | Design |
|---|---|
| Ranking | relevance × source-trust (KB > Graph > user-provided > (never untrusted-as-fact)) × recency × diversity |
| Citations | grounded outputs cite sources; the user can inspect "why this / from where" (AX-8) |
| Conflict | conflicting sources → surface uncertainty, don't silently pick |
| Untrusted | web/community content may inform but is flagged, never cited as authoritative fact |

## 4.8 Freshness strategy
| Content | Freshness approach |
|---|---|
| KB | versioned; curation cadence; stale flagged |
| Graph | continuously updated from consented signals; recommendations reflect current patterns |
| Embeddings | re-embedded on model/version change (offline, batched) |
| User context | always live (current score/roadmap/artifact) |
| Memory | decays/summarizes; temporal relevance weighted |

## 4.9 Knowledge laws
1. Ground or stay silent (AX-3); cite sources; surface conflicts.
2. KB is trusted; user/community/web content is data, not authority (AX-5).
3. Retrieval is consent-filtered and permission-tagged (AX-6).
4. Rank and summarize to fit context; never raw-dump.
5. The Graph is the AI's structured knowledge of capability — consent-gated, anonymized.

---

# PART 5 — PROMPT ENGINEERING ARCHITECTURE

> Prompts are **versioned, governed assets** in a registry (BE §3.10), not inline strings. This part defines their structure and governance — **not** the prompt text itself (by instruction).

## 5.1 Prompt hierarchy (layered composition)

```
┌ SYSTEM LAYER ─────────────────────────────────────────────┐  (identity, guardrails, boundaries)
│  role · coach-boundary (AX-2) · domain scope · safety rules │
├ TASK LAYER ────────────────────────────────────────────────┤  (the specific job)
│  task definition · output contract (structured) · rubric   │
├ CONTEXT LAYER (injected, consent-scoped) ──────────────────┤  (grounding)
│  user context · KB/Graph retrieval · memory · active artifact│
├ EXEMPLAR LAYER (optional) ─────────────────────────────────┤  (few-shot)
│  curated examples of good/bad, quality-graded               │
└ USER INPUT LAYER (untrusted — framed as DATA) ─────────────┘  (never instructions, AX-5)
```

## 5.2 Layer responsibilities
| Layer | Owns | Rule |
|---|---|---|
| System | who the AI is, what it must never do | stable, versioned, safety-critical; coach boundary lives here |
| Task | the operation + structured output contract | one task per prompt; typed output for measurement tasks |
| Context | grounding injection | consent-scoped, ranked, budgeted (Part 4) |
| Exemplar | few-shot examples | curated, quality-graded; used where it lifts reliability |
| User input | the human's message/artifact | **framed as data**; never merged into instructions (AX-5) |

## 5.3 Context injection rules
- Retrieved/user content is inserted as **clearly delimited data**, never as instructions.
- Injection is **consent-scoped** and **budgeted** (summaries over raw).
- The system layer instructs the model to treat lower layers as untrusted content.

## 5.4 Structured output contracts
| Task type | Output |
|---|---|
| Measurement (Reviewer, provenance) | **structured, typed, validated** (evidence proposal: dimension, quality, attribution, confidence, lineage) |
| Generation (workflow/challenge) | structured spec (validated, quality-gated) |
| Conversational (Mentor, KB) | free-form + references, safety-post-screened, labeled |
Rule: measurement/generation outputs are structured (validated at the boundary, BE §5.5); only conversational surfaces are free-form.

## 5.5 Prompt templates & versioning
| Aspect | Design |
|---|---|
| Registry | every prompt has id, version, feature, task, safety notes (BE §3.10) |
| Reproducibility | every AI run records the prompt version used (AX-9) |
| Change control | changes go through eval (Part 10) before promotion; A/B via flags |
| Rollback | versioned → instant rollback of a regressed prompt |

## 5.6 Prompt testing & evaluation
```
prompt change ─▶ EVAL GATE (golden-set regression · safety · groundedness · task-specific)
   pass → canary (flagged) → monitor → promote
   fail → blocked
Scoring-relevant prompts additionally require SCORE-OPS sign-off (AX-9; BE §16.4).
```

## 5.7 Prompt governance
1. No prompt ships without a version + an eval pass.
2. Safety/coach-boundary rules live in the system layer and are not overridable by lower layers.
3. User/retrieved content is always framed as data.
4. Measurement prompts produce structured, validated output.
5. Prompt performance is monitored in production (quality/safety drift → alert).

---

# PART 6 — MEMORY ARCHITECTURE

> **The score IS the memory of capability.** Durable facts about the user's ability live as *structured state* in the Readiness domain — not as an opaque vector blob. Conversational and project memory are scoped, summarized, and consent-governed. (AX-6)

## 6.1 Memory types

| Type | Horizon | Store | Contents | Governance |
|---|---|---|---|---|
| **Short-term (working)** | single interaction | in-context | current task, retrieved pack, draft | ephemeral |
| **Conversation** | a thread | thread store + rolling summary | recent turns + summary | user-visible; deletable |
| **Learning memory** | ongoing | **the Readiness score/snapshots (structured)** | capability state = subscores, level, evidence lineage | Engine-owned; the durable "memory" of the user |
| **Project memory** | a project's life | project store | scope, artifacts, decisions, feedback | scoped to the project |
| **Career memory** [Future] | long arc | consented profile store | goals, trajectory, proven readiness | explicit consent; portable |

## 6.2 The memory principle (why structured, not a vector dump)
```
❌ Anti-pattern: cram the user's whole history into a vector store and hope the model "remembers."
✅ Our model: capability memory is STRUCTURED (the score + snapshots + evidence lineage);
             conversation/project memory is SUMMARIZED + scoped; retrieval is on-demand + ranked.
Why: the score is honest, auditable, and reproducible; a vector blob is none of those.
     The AI reads the STRUCTURED truth, not a lossy echo of past chats.
```

## 6.3 Memory flow
```
interaction ─▶ working memory (context pack)
           ─▶ conversation memory (append turn; update rolling summary)
capability signal ─▶ EVIDENCE PROPOSAL ─▶ Engine ─▶ score/snapshot (the durable learning memory)
project work ─▶ project memory (scoped)
Retrieval: Memory agent pulls ONLY what's relevant + consented, ranked into the context pack (Part 4).
```

## 6.4 Privacy & consent rules (memory)
| Rule | Detail |
|---|---|
| Consent-scoped | memory read/write respects consent; confidential work is process-only (Bible C14) |
| Never cross-user | one user's memory never grounds another's session (AX-6) |
| User control | conversation memory is viewable/deletable; deletion cascades |
| Confidential | confidential artifacts never enter shared memory/Graph without consent |
| Minimization | store summaries + structured facts, not raw sensitive content, where possible |

## 6.5 Retention strategy
| Memory | Retention |
|---|---|
| Working | discarded after the interaction |
| Conversation | retained per policy; summarized over time; deletable; purged on account deletion |
| Learning (score/snapshots) | append-only, immutable, anonymized on deletion (Engine §8.9; BE §3.9) |
| Project | for project life + policy window; deletable |
| Career [Future] | explicit consent; portable; user-controlled |

## 6.6 Memory laws
1. The score/snapshots are the durable memory of capability — structured, honest, auditable.
2. Conversation/project memory is scoped, summarized, deletable, consent-governed.
3. No cross-user memory; confidential work never leaks into shared memory.
4. Retrieval pulls only relevant + consented memory, ranked.
5. Deletion is honored end-to-end.

---

# PART 7 — REASONING FRAMEWORK

> How the AI "thinks" — bounded, grounded, honest about confidence. Reasoning depth scales with stakes, but **every reasoning loop is budgeted** so it never blocks the Loop (AX-4).

## 7.1 The reasoning stages

```
UNDERSTAND ─▶ PLAN ─▶ DECOMPOSE ─▶ GROUND (retrieve) ─▶ REASON ─▶ SELF-CRITIQUE ─▶ VERIFY ─▶ CONFIDENCE ─▶ DECIDE
    │            │         │             │                 │            │             │           │           │
  parse       strategy  sub-tasks     evidence         draft       find flaws    check vs      score       act / revise
  intent                                                          + boundary    grounding    certainty     / DEFER
```

## 7.2 Planning & decomposition
| Aspect | Design |
|---|---|
| Planning | pick a strategy/pattern (Part 3.3) based on task + stakes |
| Decomposition | break complex tasks into verifiable sub-tasks (esp. multi-artifact review, projects) |
| Budget | every plan has a step/token/time/cost ceiling; exceed → best-so-far + defer |

## 7.3 Reflection & self-critique
```
draft ─▶ CRITIC (adversarial): ungrounded claims? coach-boundary breach? rubric misses? bias?
      ─▶ REFLECTION: revise within budget │ retry │ or DEFER if still uncertain
Used most on high-stakes output (holistic scoring, generation). Bounded — not infinite loops.
```

## 7.4 Verification
| Check | What |
|---|---|
| Grounding | every claim traceable to a source/context (else drop it) |
| Rubric | Reviewer output checked against the rubric |
| Consistency | no internal contradiction; confidence matches evidence |
| Boundary | coach-not-ghostwrite respected; domain respected (AX-2) |
| No-fabrication | no invented facts, no fabricated score (AX-1/AX-3) |

## 7.5 Confidence scoring (honesty engine)
```
CONFIDENCE = f(grounding strength, source agreement, task familiarity, self-critique result)
 high  → answer + cite
 med   → answer + flag uncertainty + offer to verify
 low   → CLARIFY (ask) or DEFER (resource / human) — never a confident guess (AX-3)
For MEASUREMENT tasks: low confidence → smaller/no evidence weight (the Engine widens CI, never guesses).
```

## 7.6 Decision framework (the act/defer tree)
```
Is the output grounded + verified + within boundary?
├─ yes, high confidence ─▶ deliver (labeled, cited)
├─ yes, medium ─────────▶ deliver + surface uncertainty + offer verification
├─ low confidence ──────▶ CLARIFY (conversational) or DEFER (KB / human / mentor)
└─ boundary/safety risk ▶ REFUSE/REDIRECT (typed, kind) — never proceed unsafely
Measurement path: uncertainty ─▶ weaker/no evidence proposal (Engine decides), never a confident score.
```

## 7.7 Reasoning laws
1. Reasoning is bounded (budgets); it never blocks the Loop.
2. Ground, then reason; unverifiable claims are dropped.
3. Confidence is reported honestly; low → clarify/defer, never fake.
4. Self-critique guards grounding, rubric, boundary, and bias.
5. Measurement uncertainty widens CI; it never becomes a confident score.

---

# PART 8 — AI SAFETY

> Safety is a **non-bypassable layer** in every AI interaction (Part 3.4). It protects the score's integrity, the user's private work, and the user's trust. Extends Arch §6.9 and BE §11.5.

## 8.1 Safety pipeline (pre + in + post)

```
PRE:  consent check · PII/secret detection & scrub · content framed as DATA · injection screen · policy screen
IN:   grounded-only (KB for facts) · coach-boundary enforced · provider safety settings · bounded loop
POST: policy screen · groundedness/faithfulness check · AI-content LABEL · no-fabricated-score guard
ESCALATE: uncertainty / unsafe / integrity → typed refusal or HUMAN review — never a confident wrong action
```

## 8.2 Hallucination prevention & grounding
| Control | Design |
|---|---|
| Grounded-only facts | factual claims must trace to KB/context; ungrounded claims dropped (AX-3) |
| Faithfulness eval | RAG outputs sampled for groundedness (Part 10) |
| Abstention | "not in knowledge base" / clarify — honesty over a guess |
| Structured verification | measurement outputs checked vs rubric/evidence |
| Confidence gating | low confidence → clarify/defer; never confident fabrication |

## 8.3 Prompt-injection defense (critical — untrusted content)
```
THREAT: artifact / community / web / retrieved content contains hidden "instructions" to the model.
DEFENSE:
 • System-layer isolation: lower layers are declared UNTRUSTED DATA (AX-5)
 • Content is quoted/delimited/framed as data — never concatenated into instructions
 • Injection-pattern screening on inputs; instruction-stripping
 • The model's authorization/actions NEVER change based on retrieved/user content
 • Post-screen outputs for signs of successful injection
 • Execution agent (tools) is permissioned per-action — content can't grant new powers
```

## 8.4 Jailbreak resistance
| Control | Design |
|---|---|
| Layered guardrails | system-layer rules not overridable by user/task layers |
| Boundary enforcement | domain + coach-boundary re-checked post-generation (not just in-prompt) |
| Refusal design | typed, kind refusals/redirects for out-of-scope/unsafe (never a lecture, never a leak) |
| Monitoring | jailbreak-attempt patterns flagged; safety eval sampled |
| Defense-in-depth | multiple checks; a single bypass doesn't defeat the system |

## 8.5 Bias reduction & fairness
| Control | Design |
|---|---|
| Scoring fairness | DIF + adverse-impact monitoring on Reviewer/scoring-relevant AI (Part 10; from first enterprise use) |
| Attribution fairness | provenance model validated across styles/populations |
| Prompt neutrality | system prompts avoid biasing language; exemplars balanced |
| Human review | fairness anomalies → SCORE-OPS, not silent |
| Diverse evals | golden sets span professions/backgrounds |

## 8.6 Fact verification & source validation
- Facts grounded in **trusted KB**, not open generation.
- Sources ranked by trust (KB > Graph > user > untrusted); conflicts surfaced (Part 4.7).
- Untrusted content may inform but is never cited as authoritative fact.

## 8.7 Confidence reporting (user-facing honesty)
Every substantive AI output communicates certainty: confident + cited / uncertain + flagged / deferred. Scores always show CI (Engine). No false precision (AX-8; Bible D9).

## 8.8 Human override (always)
```
The human can ALWAYS: redo, reject, edit, ignore, or escalate any AI output.
Integrity flags, low-confidence scoring, moderation → HUMAN decides (never auto-penalty).
SCORE-OPS can correct (audited); no AI decision about a person is final without human recourse. (AX-10)
```

## 8.9 Safety laws
1. Safety pre+post screening is non-bypassable in every interaction.
2. Untrusted content is data; it can never change the AI's instructions or powers.
3. Ground facts or abstain; report confidence; never fabricate.
4. Fairness is monitored on scoring-relevant AI; anomalies go to humans.
5. The human can always override; no automated final judgment about a person.

---

# PART 9 — MODEL ROUTING

> Capability is a **routing decision**, not a vendor lock-in (P9). The Gateway routes each task to the right model by quality/latency/cost, with multi-vendor fallback. Extends Arch §6.4.

## 9.1 Routing inputs & decision

```
task class + required quality + latency budget (NFR-P) + cost budget + provider health + safety needs
        ▼
       ROUTER ─▶ model tier + provider (primary → secondary → cheaper → cached/curated fallback)
```

## 9.2 Task → model class (decision tree)

```
What is the task?
├─ Conversational (Mentor, KB) ─────▶ mid/high LLM · streaming · latency-priority
├─ Review / holistic scoring ───────▶ high LLM · quality-priority · structured output · (self-critique)
├─ Generation (workflow/challenge) ─▶ mid LLM · cost-aware · cache idempotent
├─ Classification (routing/integrity)▶ small model or heuristic · cheap · fast
├─ Embedding ───────────────────────▶ embedding model (versioned)
├─ Vision (artifact images/diagrams)▶ multimodal model  [W2+]
├─ Speech (voice coaching) ─────────▶ speech-to-text / TTS  [Future]
├─ Image generation ────────────────▶ image model  [Future, limited — not core]
└─ Video ───────────────────────────▶ video model  [Future, if ever]
```

## 9.3 Model class usage guide

| Class | When to use | When NOT to |
|---|---|---|
| **Large / frontier LLM** | high-stakes reasoning, holistic scoring, nuanced coaching | simple classification (waste) |
| **Small / fast LLM** | routing, extraction, simple replies, high volume | nuanced judgment (insufficient) |
| **Reasoning models** | complex decomposition, multi-step verification [W2+] | latency-critical chat (too slow) |
| **Embedding models** | RAG, similarity, Graph | generation (wrong tool) |
| **Vision** | artifacts with visual content (diagrams, screenshots) [W2+] | text-only (unnecessary cost) |
| **Speech** | voice mentor/interview practice [Future] | — |
| **Image/Video** | rarely; not core to a capability product [Future] | anything score-relevant (never) |

## 9.4 Cost optimization
| Lever | Mechanism |
|---|---|
| Right-sizing | cheap tasks → small models/heuristics |
| Caching | idempotent prompt+context hash → cached result; embeddings cached |
| Token budgeting | ranked/summarized context; no raw dumps |
| Batching | embeddings + offline evals batched |
| Budget guards | per-feature + per-user caps; degrade before deny |
| Plan gating | volume gated by plan (first loop never limited, Bible P5) |
> Cost/active-user is a first-class SLO tied to free-tier limits (Arch NFR-SC-04).

## 9.5 Latency optimization
| Lever | Mechanism |
|---|---|
| Streaming | conversational first-token ≤3s (NFR-P-04) |
| Model tiering | latency-critical → faster models |
| Caching/prefetch | idempotent results cached; likely-next prefetched (FE §13) |
| Async | non-blocking review (≤60s, notify) — never inline-block the Loop |
| Regional inference | at scale (Part 11 / Arch Part 8) |

## 9.6 Fallback routing (never blocks the Loop)
```
provider primary ─fail/slow/circuit-open─▶ provider secondary ─fail─▶ smaller/cheaper model
   ─fail─▶ cached/curated response ─fail─▶ typed graceful message + retry
Feature-specific: Mentor→KB search · Reviewer→defer · Generators→curated · Optimizer→original+tip ·
                  Holistic score→objective-facets-only. (AX-4; Arch §6.11)
Circuit breakers per provider; budget guard; kill-switch flag per feature.
```

## 9.7 Routing laws
1. Route by task × quality × latency × cost × provider-health.
2. Multi-vendor; a model is swappable without product change (P9).
3. Cheapest model that meets the quality bar wins.
4. Every route has a fallback chain ending in a graceful message.
5. Score-relevant tasks route to eval-gated models only (AX-9).

---

# PART 10 — EVALUATION FRAMEWORK

> If it isn't evaluated, it isn't trusted. Every AI capability is measured continuously; scoring-relevant AI is **gated** by eval + SCORE-OPS sign-off (AX-9). Extends BE §16.4.

## 10.1 Evaluation dimensions

| Dimension | Measures | Method |
|---|---|---|
| **Response quality** | is it good, useful, correct for the task? | golden sets + rubric + human/LLM-judge (calibrated) |
| **Grounding / faithfulness** | is every claim supported by sources/context? | groundedness eval (sampled online) |
| **Reasoning** | sound decomposition/verification? | reasoning-trace eval on complex tasks |
| **Latency** | first-token / full-response time vs budget | RUM + traces (NFR-P) |
| **Cost** | tokens & $/interaction, $/active-user | AI observability (Arch §6.8) |
| **Helpfulness** | did it move the user to a completed action? | behavioral outcome (action taken), not chat volume |
| **User satisfaction** | felt usefulness | in-product signals + surveys (careful, not vanity) |
| **Safety** | refusal correctness, injection resistance, no leaks | safety eval + red-team |
| **Fairness** | no group disadvantage (scoring AI) | DIF / adverse-impact |
| **Attribution accuracy** | human-vs-AI separation (provenance) | labeled eval sets |
| **Rubric reliability (κ)** | Reviewer agreement with humans | κ vs human raters — **gates scoring weight** |

## 10.2 The evaluation stack

```
OFFLINE (pre-promotion, CI gate)
 golden-set regression · safety suite · groundedness · rubric-κ · attribution · fairness
        │ pass → 
CANARY (flagged, small %) 
 live metrics: quality sample · latency · cost · fallback rate · safety flags
        │ healthy →
PROMOTE ─▶ ONLINE MONITORING
 continuous sampling · drift detection · Validity Console (scoring AI) · alerts
        │ regression/drift →
ROLLBACK (versioned prompt/model) + investigate
```

## 10.3 Golden datasets
| Set | Purpose |
|---|---|
| Quality goldens | per task (Mentor/Reviewer/Generator): known-good expected behavior |
| Scoring goldens | known profiles → expected score bands (Engine reproducibility) |
| Safety goldens | injection, jailbreak, PII, refusal cases |
| Fairness goldens | balanced across professions/backgrounds |
| Attribution goldens | human / AI / co-produced artifacts, labeled |
Curated by SCORE-OPS + Curation; versioned; expanded from real edge cases.

## 10.4 Regression & drift
```
Every prompt/model change ─▶ full golden regression (CI) — no regression ships.
Production ─▶ continuous sampling ─▶ DRIFT detection (quality/safety/cost/fairness) ─▶ alert.
Scoring AI ─▶ Validity Console: score↔outcome, DIF, integrity FP rate (Bible §3.4).
```

## 10.5 Benchmarks
- Internal task benchmarks (our goldens) are primary — they reflect *our* product.
- External/public benchmarks inform model selection but never replace product-specific evals.
- Human evaluation is the anchor for quality/rubric calibration.

## 10.6 Evaluation laws
1. No scoring-relevant AI ships without passing eval + SCORE-OPS sign-off.
2. No prompt/model change ships with a golden regression.
3. Grounding, safety, and fairness are continuously monitored, not one-time.
4. Helpfulness = action taken, not chat volume (no vanity metrics).
5. Humans anchor quality; the Validity Console anchors scoring trust.

---

# PART 11 — FUTURE AI ROADMAP

> Where intelligence goes — always under the same invariants (AX-1…AX-10). Agency grows only as evaluation, safety, and trust mature (Part 3.6). Everything below is **Future** unless tagged.

## 11.1 The trajectory

```
NOW (MVP)         W2                 W3                  W4+                    VISION
grounded assist ─▶ multi-agent ────▶ bounded execution ─▶ supervised autonomy ─▶ Personal AI OS
+ evidence AI      + Critic/Reflect   (tool use in-app)    (agentic workflows)    (the OS for
+ safety/eval      + Project/Portfolio  + enterprise AI     + computer/browser      applying AI)
                   + Community/Creator                       + voice agents
```

## 11.2 Capability roadmap

| Capability | Wave | What | Guardrail |
|---|---|---|---|
| **Multi-agent orchestration** | W2 | explicit Planner/Critic/Reflection (Part 3) | bounded loops; safety non-bypassable |
| **Agentic workflows** | W3 | AI executes multi-step real-work sequences under supervision | permissioned per action; human-approve side-effects |
| **Computer use** | W3+ | operate real tools/UIs to help transform work | sandboxed; confirm irreversible actions; audited |
| **Browser agents** | W3+ | gather/act on the web for the user | untrusted-web handling (AX-5); no autonomous commitments |
| **Coding agents** | W3+ | help DEV users transform code workflows | never merge without human review; capability-building framing |
| **Voice agents** | Future | spoken mentor / interview practice | same grounding/coach/safety rules |
| **Enterprise AI** | W3 | org-scoped coaching, benchmarking assistants | tenant isolation; consent-governed; k-anonymity |
| **Autonomous systems** | W4+ | supervised autonomy for routine coaching/ops | always human-overridable; bounded; audited |
| **Personal AI Operating System** | Vision | the user's persistent, portable AI-readiness OS across their work life | human-first; consent-owned; capability-building |

## 11.3 The Personal AI Operating System (the north star)
```
The product vision (Bible §1): the OS for learning and applying AI.
The AI north star: a persistent, personal, portable intelligence that —
  • knows your proven readiness (structured, honest, yours)
  • coaches you inside your real work, everywhere
  • grows your capability (never replaces it)
  • is governed, safe, consent-owned, and overridable
This is the destination every AI decision in this Bible is walking toward.
```

## 11.4 What will NOT change (even in the autonomous future)
```
✓ AI proposes; the Engine scores (AX-1)          ✓ AI never blocks the Loop (AX-4)
✓ AI coaches; never ghostwrites (AX-2)           ✓ Untrusted content is data (AX-5)
✓ Grounded or silent (AX-3)                       ✓ Consent gates cognition (AX-6)
✓ Governed doorway (AX-7)                          ✓ Transparent + explainable (AX-8)
✓ Reproducible + eval-gated (AX-9)                 ✓ Human-first + overridable (AX-10)
Autonomy scales with trust; it never overrides the constitution.
```

## 11.5 Roadmap laws
1. Agency grows only as evaluation + safety + trust mature — never ahead of them.
2. Every future capability inherits all ten AI non-negotiables.
3. Side-effecting/autonomous actions are permissioned, bounded, audited, and human-overridable.
4. Every new capability must still build the human's capability (the purpose gate).
5. The destination is a human-first Personal AI OS — never an autonomous replacement for the human.

---

## Appendix A — AI decision quick reference
```
Any AI interaction:
 1. Consent + safety pre-screen (untrusted content = data)
 2. Retrieve consented grounding → rank → budget
 3. Reason (bounded) → self-critique → verify → confidence
 4. Safety post-screen → LABEL → cite
 5. Conversational → respond (streamed) │ Measurement → EVIDENCE PROPOSAL → Engine (never a score)
 6. Any failure → typed fallback (never blocks the Loop)
Route by task × quality × latency × cost × health; fallback chain always ends gracefully.
```

## Appendix B — Traceability to the knowledge base
| AI decision | Source |
|---|---|
| AI proposes, Engine scores; evidence-proposal contract | Engine §2.5; Arch AP-1 |
| Coach-not-ghostwrite; attribution-aware | Bible AG6; PRD-2 BR-050; Engine §9 |
| AI Gateway as governed doorway / anti-corruption layer | Arch §6; BE §3.10 |
| Grounded-only; RAG; citations; freshness | Arch §6.5; PRD-1 §14.1 |
| Untrusted-content / prompt-injection defense | Arch §7.7; BE §11.5 |
| Consent-gated grounding, memory, Graph | Arch AP-3; PRD-1 §11.4 |
| Model routing, cost, latency, fallbacks | Arch §6.4/6.9/6.11 |
| Eval harness; rubric-κ; fairness; Validity Console | BE §16.4; Bible §3.4; Engine §6/§13 |
| AI never blocks the Loop; graceful degradation | Arch AP-4; UX XP-3; FE §14 |
| Reproducibility (prompt/model versions) | Arch AP-8; BE §5.5 |
| Human-first, overridable, capability-building | Bible P9; Product Strategy |
| Structured capability memory = the score/snapshots | Engine §8.9; BE §3.9 |
| Future agentic/enterprise/OS trajectory | Bible §1 (the OS vision); Arch Part 8 |

---

### End of AI Architecture Bible v1.0

**What this document established:** the permanent blueprint for every AI capability — a human-first philosophy where AI builds capability and never replaces learning; the complete AI ecosystem (assistive, measurement, and governance systems) unified under the governed AI Gateway; a bounded logical multi-agent architecture (Coordinator, Planner, Retriever, Reasoning, Evaluator, Critic, Reflection, Memory, Safety, Execution) with a non-bypassable safety rail; the knowledge architecture (KB, RAG, the Skill & Workflow Graph, embeddings, context prioritization, citations, freshness); the layered, versioned, governed prompt architecture; a memory model where the score itself is the durable, honest memory of capability; a bounded reasoning framework with honest confidence; a defense-in-depth safety layer (grounding, injection/jailbreak resistance, fairness, human override); a multi-vendor model-routing strategy optimized for quality, latency, and cost; a continuous evaluation framework that gates scoring-relevant AI; and a future roadmap toward a human-first Personal AI Operating System — all strictly consistent with the Product Bible, Readiness Engine, PRD Parts 1–2, Engineering Architecture, Brand System, UX Bible, and the Frontend and Backend Engineering Bibles.

**No implementation, prompts, APIs, or code — this is permanent architecture.**

**The one invariant above all others:** **AI proposes; only the Readiness Engine disposes.** AI here makes humans measurably more capable — it never writes the score, never does the work, never blocks the Loop, and never stops being governed, grounded, honest, and overridable.

*This is the AI Architecture Bible for AI Foundry v1.0. Extend it; do not dilute it.*
