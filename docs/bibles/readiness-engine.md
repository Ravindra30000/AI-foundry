# AI Foundry — Research Validation Report for the Readiness Engine

### A scientific-foundations review to determine what must be true before the Readiness Engine can be designed

> **Authorship stance:** Written as a joint work product of a Principal Research Scientist, Staff Product Strategist, Psychometrician, AI-Evaluation Researcher, and Enterprise AI-Transformation Consultant. It is a *research validation report*, not a product specification and not the engine design. Its single objective: establish **what must be empirically true, and what is still unknown or assumed,** before AI Foundry commits engineering to the Readiness Engine (PRD Part 2).

> **Relationship to prior documents:** The Product Bible (constitution) and PRD Part 1 are upstream. PRD Part 1 §20 flagged the engine's open questions as the company's highest-risk assumptions and deliberately deferred building the engine until they were validated. This report is that validation pass. It does not modify the Bible or the PRD.

> **Discipline of evidence:** Every substantive claim is tagged by confidence (scale in §1.2) and labeled **[PROVEN]** (established in peer-reviewed literature and/or industry practice), **[EMERGING]** (promising but unsettled), **[CONTESTED]** (real but with documented failure modes or conflicting evidence), or **[ASSUMPTION]** (an AI-Foundry-specific belief not yet supported by external evidence). Where the honest answer is "the literature does not settle this," that is stated plainly rather than papered over. Sources are attributed inline and collected in §8.

---

## 1. Method, Scope, and How to Read This Report

### 1.1 Method
Two evidence streams were combined: (a) the academic measurement literature — psychometrics, educational measurement, learning analytics, AI evaluation, privacy-preserving ML; and (b) an industry scan of how the organizations named in the brief actually operate their measurement systems (Duolingo, GitHub, Microsoft, Google, OpenAI, Coursera, LinkedIn, CodeSignal, HackerRank, Pearson, ETS, SHL, Gallup, and the AI-benchmark community). Where a company's public materials assert a property (e.g., predictive validity) without published evidence, this report says so and downgrades confidence accordingly.

### 1.2 Confidence scale (used throughout)
- **[PROVEN]** — Multiple independent peer-reviewed sources and/or long-standing industry consensus. Safe to build on.
- **[EMERGING]** — Real, promising evidence exists, but the science is young or the practice is not yet standardized. Build with caution and instrumentation.
- **[CONTESTED]** — The approach works in some conditions but has documented, non-trivial failure modes or conflicting findings. Build only with explicit mitigations.
- **[ASSUMPTION]** — An AI-Foundry-specific belief with no external validation yet. Must be tested by AI Foundry before it is relied upon.

### 1.3 Structure
- **§2 State of the Science** — the 17 required domains, each summarized as: what is proven, what is open, and the confidence. This is the shared evidence base.
- **§3 Application to the Open Questions** — each engine-relevant question from PRD §20 gets the full ten-point treatment (why it matters → industry → academia → startups → strengths/weaknesses → recommendation → trade-offs → risks → confidence), drawing on §2 rather than repeating it.
- **§4 Preconditions** — the things that *must be true* before engine design begins.
- **§5 Non-research questions** — the PRD §20 items that are product/business decisions, not scientific ones, handled briefly and honestly.
- **§6 Confidence & risk register.** **§7 What this changes for PRD Part 2.** **§8 Sources.**

---

## 2. State of the Science (the 17 domains)

### 2.1 AI-Readiness Measurement (as a construct)
**Proven:** There is no single, industry-standard, validated instrument for *individual professional* "AI readiness." What exists are (a) organizational AI-readiness/maturity indices from consultancies and vendors (Gartner, Deloitte, IBM, Cisco-style indices) that measure *company* readiness, and (b) a fast-growing set of **AI-literacy scales** in the academic literature. Validated literacy scales converge on a small number of dimensions: e.g., Wang et al. (2023) AILS — *Awareness, Usage, Evaluation, Ethics*; Ning et al. (2025) AILST — *Perception, Knowledge & Skills, Application & Innovation, Ethics*; Biagini et al. (2025) CAILS — *Knowledge, Operational, Critical, Ethical*. Chee et al. (2025, *BJET*) frame workforce AI literacy as experiential and andragogical (learning by doing, reflecting, conceptualizing, experimenting) — directly consonant with the Bible's "learn on your real work." **[PROVEN]** that competency-style AI-literacy constructs can be defined and validated; **[ASSUMPTION]** that AI Foundry's specific 8-dimension model predicts real professional performance — no external evidence exists for that yet.

**Open:** "AI readiness" as *applied capability in a real role* (not literacy/attitude self-report) has essentially no validated instrument. This is simultaneously AI Foundry's biggest risk and its biggest whitespace/moat. Confidence that the category can be measured: **[EMERGING]**.

### 2.2 Psychometrics (the measurement foundations)
**Proven:** The foundational apparatus is mature and standardized. **Classical Test Theory** and **Item Response Theory (IRT)** (Lord 1980; Embretson & Reise) model the probability of a response as a function of person ability and item parameters (difficulty, discrimination, guessing). Scores are estimated (e.g., **EAP** — expected a posteriori) by pooling information across items rather than summing raw grades. The professional bar is set by **The Standards for Educational and Psychological Testing** (AERA/APA/NCME), which make **validity, reliability, and fairness** the three pillars of any defensible instrument. **[PROVEN]** and non-negotiable: any credible readiness score must speak this language.

**Open/Contested:** IRT assumes a reasonably unidimensional latent trait per scale and requires calibrated items; naive application to messy, multidimensional "readiness" will violate assumptions. Multidimensional IRT and cognitive-diagnostic models exist but add complexity. Confidence that IRT-style scoring *can* anchor part of the engine: **[PROVEN]**; that it is *sufficient alone* for AI Foundry: **[CONTESTED]**.

### 2.3 Adaptive Assessment (CAT)
**Proven:** **Computerized Adaptive Testing** — selecting each next item based on prior responses to converge on ability efficiently — is well established and used in high-stakes testing (GRE, GMAT lineage; van der Linden & Glas 2010). Duolingo English Test (DET) is the most relevant modern exemplar: it is a CAT built on IRT with EAP scoring, on a 10–160 scale, and — critically for AI Foundry's cold-start — it **solved item calibration without expensive human pilots by using ML/NLP to predict item difficulty directly** (Settles, LaFlair & Hagiwara 2020, *TACL*; Duolingo Research Reports; BanditCAT/AutoIRT 2024). It auto-generated a 25,000+ item bank binned by predicted difficulty, and monitors quality continuously via a real-time QA system (AQuAA). **[PROVEN]** that adaptive, ML-calibrated assessment is viable and that the cold-start item problem is solvable with ML difficulty prediction.

**Open:** DET measures a *well-defined, stable construct* (English proficiency) with largely objective items. AI-readiness is fuzzier and faster-moving. Confidence the DET playbook transfers to *objective sub-skills* (e.g., prompt quality, tool selection): **[EMERGING]**; to *holistic applied readiness*: **[CONTESTED]**.

### 2.4 Skill Graphs
**Proven:** Large-scale skill graphs are real and operational. **LinkedIn's Skills Graph** encodes ~39,000 skills, ~374,000 aliases, and 200,000+ inter-skill relationships across 26 languages, built by a **hybrid of human taxonomists and ML** (KGBert for relationship prediction; two-tower multilingual-BERT for skill extraction; multitask learning with uncertainty weighting for *proficiency estimation*). The lesson: a useful skill graph is **curated + learned**, not purely inferred, and quality depends on a controlled vocabulary maintained by humans. **[PROVEN]**.

**Open:** LinkedIn infers *presence/importance* of skills from text at population scale; inferring *demonstrated proficiency* reliably at the individual level is far harder and LinkedIn treats it probabilistically. Confidence AI Foundry can seed a *workflow* graph (narrower than 39k skills) with hybrid curation: **[EMERGING]**; that graph-inferred proficiency alone is trustworthy for scoring: **[CONTESTED]**.

### 2.5 Competency Frameworks
**Proven:** Competency modeling (defining role → competencies → observable behaviors) is standard in HR and education (e.g., SHL's Universal Competency Framework; O*NET; the AI-literacy frameworks in §2.1). Evidence-Centered Design (below) is the rigorous way to connect competencies to evidence. **[PROVEN]** that a per-role competency model is the correct backbone.

**Open:** Competency frameworks are only as good as the job analysis behind them; for a novel construct (AI-transformed PM/dev/marketer work) the analysis must be done fresh. **[ASSUMPTION]** that AI Foundry's chosen competencies are the right ones until validated against outcomes.

### 2.6 Evidence-Based Scoring & Validity Theory
**Proven — this is the single most important body of theory for the engine.** **Evidence-Centered Design (ECD)** (Mislevy, Almond & Lukas 2003, ETS) frames assessment as an *evidentiary argument* built from three linked models: the **Student model** (claims about what the person knows/can do), the **Evidence model** (what observations justify those claims and how they're scored), and the **Task model** (situations that elicit the evidence) — together the Conceptual Assessment Framework, delivered via a four-process architecture. **Kane's argument-based validity** requires first writing an **Interpretation-Use Argument (IUA)** — the explicit chain of inferences from observed performance to score meaning to intended use — and then a **Validity Argument (VA)** marshalling evidence for each link. **Messick's** unified validity adds construct validity and *consequential* validity (the social consequences of score use). **[PROVEN]** and directly prescriptive: AI Foundry must specify its IUA before it computes a single score.

**AI-era wrinkle [EMERGING/CONTESTED]:** Recent ECD scholarship (2025–26) notes that when a person works *with* AI, performance becomes a property of a **human-AI assemblage**, not the individual alone. This is not a footnote for AI Foundry — it is the core measurement problem: *the engine must decide whether it measures the human, the human+AI system, or the human's skill at directing AI.* The literature raises this but does not resolve it. **[CONTESTED]** and a required design decision (see §3.1, §4).

### 2.7 Portfolio Assessment
**Proven:** Portfolio and performance assessment (scoring authentic work products against rubrics) is well studied in education and licensure. Its known strength is **high authenticity/content validity**; its known weakness is **reliability** — inter-rater agreement and generalizability across tasks are historically the hard part, addressed via detailed rubrics, rater training, moderation, and generalizability theory (Shavelson & Webb). **[PROVEN]** that authentic-work scoring is valid *in content* but **[CONTESTED]** in *reliability* without heavy rubric/rater infrastructure.

**Relevance:** AI Foundry's "score from real artifacts" (PRD §20 Q3) inherits exactly this tension: maximally authentic, hardest to score reliably.

### 2.8 Behavioral Analytics
**Proven:** Behavioral/telemetry signals (time-on-task, response latency, edit patterns, tool usage) are widely used as *auxiliary* evidence and for anti-gaming (e.g., DET's signed-residual-time model uses response time; CodeSignal's Suspicion Score uses behavioral telemetry and paste events). **[PROVEN]** as a *supporting* signal.

**Contested:** Behavioral signals are noisy proxies for capability and easily confounded (a slow response may mean care or struggle). Using them as *primary* score inputs is not well supported. **[CONTESTED]** as a primary measure; **[PROVEN]** as corroboration/integrity signal.

### 2.9 AI Evaluation Frameworks
**Proven:** The AI-benchmark community offers two paradigms directly analogous to scoring AI-related capability. **HELM** (Stanford CRFM) is *holistic and multi-metric* — it refuses to collapse capability into one number, reporting accuracy, calibration, robustness, fairness, bias, toxicity, efficiency, and favors **absolute, interpretable ratings** over opaque single scores. **Chatbot Arena** (LMSYS) uses **pairwise, blind human preference** aggregated via the **Bradley-Terry/Elo** model (~8,000 votes/model), which is **more resistant to gaming and data contamination** than static benchmarks. **[PROVEN]** lessons: multidimensionality and contamination-resistance matter.

**Contested:** Elo/arena methods have documented reliability problems — Elo can violate reliability/transitivity axioms (Boubdir et al. 2023; "am-ELO" reformulation 2025), and statistical separability is often weak (LMSYS's own analysis: only ~22.6% of model pairs separable on MT-Bench vs ~87.4% on Arena-Hard). Static benchmarks suffer **data contamination / benchmark saturation**. **[CONTESTED]** — ranking methods need confidence intervals and separability checks, not just point scores.

### 2.10 Anti-Gaming Mechanisms
**Proven:** Real anti-gaming stacks combine: **item exposure control and question rotation / leak sweeps** (CodeSignal, DET large item banks); **proctoring and integrity telemetry** ("Suspicion Score": code similarity, behavioral patterns, paste events); **aberrant-response and plagiarism detection**; and the structural defense that **performance-on-real-work is harder to fake than a fixed test**. The DORA/SPACE world contributes the cautionary law: **any single productivity metric can be hacked** ("you can hit 'elite' by burning out the team") — which is why SPACE insists productivity is multidimensional and no one number should drive decisions. **[PROVEN]**.

**Open:** Gaming an *AI-readiness* score has a novel vector — using AI to fake AI-readiness (e.g., an LLM completing the challenge). Mitigations exist (process signals, provenance, live/oral components) but are **[EMERGING]** for this specific threat.

### 2.11 Confidential Enterprise Data Handling
**Proven:** A mature toolkit exists: **k-anonymity** (Samarati & Sweeney 1998), **l-diversity**, **t-closeness** for structured data; **differential privacy** (calibrated noise, privacy budget ε); **federated learning** (McMahan et al. 2016 — train without centralizing data); **homomorphic encryption**; and **confidential computing / TEEs** (protect data in use). Under GDPR (and analogously India's DPDP), **properly anonymized data is no longer personal data** — the legal target that makes AI Foundry's "contributions survive deletion" claim (PRD §11.4) valid *if achieved*. **[PROVEN]** these techniques exist and compose.

**Contested/hard:** Classical k-anonymity is for *structured tabular* data. AI Foundry's artifacts (PRDs, code diffs, campaign briefs) are **unstructured** and **cannot be classically anonymized** — they require NLP-based quasi-identifier redaction, DP over derived statistics, or federated/on-device processing (Duality, 2026; privacy-preserving-ML literature). Membership-inference and reconstruction attacks against ML models are real (Shokri et al.). **[CONTESTED]** that AI Foundry can *cheaply* anonymize confidential artifacts well enough to both feed the Graph and survive deletion — this is a genuine open engineering/research problem (see §3.7).

### 2.12 Privacy Architecture
**Proven:** Best practice is **layered/composable**: data minimization first, then the technique matched to the data type and threat (redaction for text, DP for aggregates, FL/TEE for training on sensitive corpora). No single technique is sufficient; leading regulated-industry deployments use multi-layered platforms. **[PROVEN]**. The **consent-scoped, two-grant** model in PRD §11.4 is consistent with this and with GDPR/DPDP data-minimization. **[PROVEN]** as sound architecture; **[EMERGING]** in the specifics of applying it to unstructured professional artifacts.

### 2.13 Human-in-the-Loop Evaluation (incl. LLM-as-Judge)
**Proven:** Rubric-based evaluation with **human-refined "golden" rubrics** materially raises agreement; **LLM-as-judge** can reach substantial agreement with human consensus (e.g., Cohen's κ ≈ 0.75 on code-patch validity; κ up to ~0.95 with multi-judge consensus). Calibration via **anchor examples** and agreement metrics (Cohen's κ, Spearman) is standard. **[PROVEN]** that calibrated, rubric-guided LLM scoring is a viable, scalable evaluator *for well-specified criteria*.

**Contested — critical caveats:** LLM judges carry **systematic biases** (position, length, self-enhancement); they are **non-deterministic** even at fixed prompt/rubric; they are **prompt-sensitive**; and, most importantly, **LLM judges agree with each other more than with humans** (the "inter-LLM consensus ≠ human alignment" finding, 2026), so multi-judge consensus can amplify *shared bias* rather than truth. Agreement drops sharply on **subjective, open-ended** tasks — exactly AI Foundry's domain. Even human raters are not a clean gold standard ("Human Feedback Is Not Gold Standard": assertive-but-wrong outputs rated 15–20% higher). **[CONTESTED]** — LLM-as-judge is usable *only* with human-anchored rubrics, bias controls, uncertainty estimates, and human-in-the-loop on the hard cases.

### 2.14 Benchmarking Systems
**Proven:** Two families: **absolute** (score vs a fixed standard/rubric — HELM Instruct, standard-setting via Angoff-style methods) and **relative** (rank vs peers/models — Elo/Bradley-Terry). Absolute is more *interpretable and actionable* ("how far from good?"); relative is *robust and contamination-resistant* but tells you only *ordering*. Enterprise benchmarking distinguishes **internal, external, and temporal** comparisons. **[PROVEN]**.

**Relevance:** AI Foundry needs *absolute* for the individual's "where do I stand / what to improve," and *relative* for enterprise benchmarking later — different methods for different jobs.

### 2.15 Longitudinal Skill Measurement
**Proven:** **Knowledge tracing** models capability over time: **BKT** (Corbett & Anderson 1994 — HMM with learn/guess/slip/forget), **DKT** (Piech et al. 2015 — LSTM, higher accuracy, less interpretable), and **Half-Life Regression** (Settles & Meeder 2016, Duolingo — models forgetting/spacing). BKT and IRT have been unified into one longitudinal-mastery framework. **[PROVEN]** that skill trajectories can be modeled.

**Contested:** Models suffer **"detector rot"** — degraded generalization across time/cohorts as populations and content drift; deep models overfit short interaction logs; forgetting dynamics are individual. For a field moving as fast as AI, **model and construct drift are near-certain**. **[CONTESTED]** — longitudinal measurement requires continuous recalibration, not a fixed model. This is decisive for AI Foundry's North Star (Δreadiness over 90 days), which *depends on* a stable-enough longitudinal measure.

### 2.16 Career-Readiness Measurement
**Proven:** Personnel-selection science is the most rigorous analog for "does this score predict real success." Meta-analytic validity coefficients are well known: general cognitive ability ~.51, work-sample tests ~.54, combined ~.63 (Schmidt & Hunter 1998); **work samples and structured job-relevant tasks predict performance better than most alternatives** — supporting AI Foundry's "score from real work" thesis. Fairness is legally governed: **adverse-impact / the 4/5ths rule** (EEOC), **sensitivity review** for item bias, and **local validation** (validating in *your* context) as the gold standard. Criterion validity requires an **outcome to predict**, established via **predictive** (gold standard) or **concurrent** designs. **[PROVEN]**.

**Implication:** A readiness score's ultimate validity claim ("predicts better AI-era job performance") requires outcome data AI Foundry **does not have at launch** — so at t=0 the score can claim **content and construct** validity but **not** criterion/predictive validity. That must be stated honestly.

### 2.17 AI-Transformation KPIs (enterprise)
**Proven:** The enterprise measurement field has converged on a **causal hierarchy**: adoption → proficiency → business value, measured at model / product / business-unit levels, with explicit attribution controls, and compressed for boards (34+ operational KPIs → 5–8 executive indicators). The field's own strongest warning mirrors the Bible: **move beyond vanity metrics** ("number of users with access") to proficiency and value. Benchmarking is internal/external/temporal. **[PROVEN]** and directly reusable for the (later) enterprise layer.

**Open:** Attribution of business outcomes to AI (and to a *readiness* score specifically) is genuinely hard and contested in practice. **[CONTESTED]** that AI Foundry can cleanly attribute ROI to readiness uplift early.

---

## 3. Application to the Open Questions (PRD §20)

Each engine-relevant question below follows the required ten points. Industry/academic detail lives in §2 and is referenced, not repeated.

---

### Q1 — Scoring methodology & psychometric validation from a cold start
*(PRD §20 Q1 — flagged the single highest-stakes question in the company.)*

1. **Why it matters.** The score is the spine (Bible L1). If it is not valid, everything above it — roadmap, portfolio, certification, enterprise analytics, the standard itself — is built on sand, and the credibility that *is* the company (Bible §3.4) collapses. The hardest sub-problem is the **cold start**: at launch there is no historical outcome data, so criterion validity cannot yet be demonstrated.
2. **Industry.** DET solved cold-start item calibration with **ML-predicted difficulty** and continuous QA (AQuAA), proving you can launch a rigorous adaptive test without human pilots [PROVEN]. CodeSignal produces a familiar single "Coding Score" (recently rescaled 300-850 → 200-600) but — importantly — **no public predictive-validity whitepaper exists**; its validity claims are vendor assertions [CONTESTED]. SHL/ETS/Pearson show the *rigorous* path: explicit construct, technical manuals, reliability (test-retest, internal consistency), and local validation studies [PROVEN].
3. **Academia.** ECD (Student/Evidence/Task models) + Kane's IUA/VA + Messick's construct/consequential validity is the prescriptive backbone [PROVEN]. IRT/EAP for scoring; generalizability theory for reliability of performance tasks.
4. **Startups.** Typical startup path: ship a plausible score, iterate on face validity, backfill rigor later (CodeSignal-style). Fast, but accrues "validity debt" that is dangerous for a product whose entire value is a *trusted* number.
5. **Strengths/weaknesses.** ML-calibration (DET) is strong for *objective* sub-skills but weaker for holistic applied judgment. Pure expert-rubric scoring is high-content-validity but reliability-fragile (§2.7). Single composite scores are motivating but gameable and opaque (§2.9–2.10).
6. **Recommendation for AI Foundry.** **A hybrid, ECD-structured, explicitly-provisional score.** Concretely: (a) Write the **IUA first** — state exactly what the score claims and how it will be used — *before* building. (b) Structure via ECD: the **Student model** = the per-role competency/dimension set; the **Evidence model** = how assessment items, artifacts, and behaviors map to dimension claims with weights reflecting each source's reliability; the **Task model** = challenges/assessments/projects. (c) **Measure with a weighted triangulation**: IRT-based adaptive *scenario* items (proven, DET-style, ML-calibrated to beat cold start) as the reliable backbone; **rubric-based artifact scoring** via calibrated human-anchored LLM-judges (emerging) as the authenticity layer; behavioral signals as *corroboration only*. (d) At launch, claim **content + construct validity**, explicitly **not** criterion/predictive validity, and label the score **provisional/formative** until outcome data accrues — aligning with Bible P8 and PRD C11 (don't market as a credential until validated).
7. **Trade-offs.** Rigor slows launch and constrains the "one clean number" marketing. The honest "provisional" framing sacrifices some early authority for long-term trust — the correct trade under Bible §3.4. Triangulation adds engineering complexity vs a single test.
8. **Implementation risks.** Construct mis-definition (measuring the wrong thing confidently); reliability shortfall on artifact scoring; over-claiming validity and getting publicly falsified; item-bank exhaustion.
9. **Confidence.** That a *defensible, provisional* score can be built at cold start: **[EMERGING → high-moderate]**. That a *criterion-valid* score can exist at launch: **[PROVEN false]** — it cannot; criterion validity is a program, not a launch feature.
10. **Bottom line.** The engine is buildable, but **only** if AI Foundry accepts that launch validity = content + construct, and commits to an ongoing validation program. Writing the IUA is precondition #1 (§4).

---

### Q2 — Score honesty vs. motivation at first reveal
1. **Why it matters.** The baseline reveal must be honest (Bible D9/P8) yet not so discouraging it causes churn at the Aha threshold (PRD B5). Honesty and retention appear to conflict.
2. **Industry.** DET/SHL present scores against interpretable bands and norms, not bare numbers. Duolingo's consumer app is the master of *framing progress as encouraging* without lying (streaks, "you're X% there"). Gallup's CliftonStrengths deliberately frames results as strengths, not deficits — a motivational framing choice (with its own validity debates).
3. **Academia.** Self-efficacy and feedback research (and Messick's *consequential* validity) hold that feedback framing changes behavior and is part of validity — a demotivating-but-accurate score can be *invalid in use* if it causes disengagement that misrepresents capability.
4. **Startups.** Growth practice: lead with the gap-as-opportunity, pair every deficit with a next action.
5. **Strengths/weaknesses.** Norm-referenced framing ("most PMs start here") reduces threat but requires a norm sample AI Foundry lacks at launch. Pure absolute honesty risks churn; pure encouragement risks dishonesty.
6. **Recommendation.** Report the honest number, but (a) always paired with a concrete improvement path (D9), (b) framed as a *starting line with a trajectory*, not a verdict, and (c) **without peer norms until a valid norm sample exists** (avoid fabricated "you're below average"). This is a *presentation* problem layered on a valid score — not a reason to soften the score itself.
7. **Trade-offs.** Encouraging framing may slightly inflate perceived standing; mitigated by keeping the underlying number honest and evidence-linked.
8. **Risks.** Framing drifting into flattery (violates P8); norm claims before norms are valid.
9. **Confidence.** That framing can reconcile honesty and motivation: **[PROVEN]** (Duolingo-class precedent). That AI Foundry can do it without valid norms early: **[EMERGING]**.
10. **Bottom line.** Not a blocker to engine *design*; it is a presentation-layer requirement. Resolvable.

---

### Q3 — Artifact-based scoring reliability
1. **Why it matters.** Scoring real PRDs/diffs/campaigns is the authenticity core of the whole thesis (Bible P2), and the hardest measurement problem (§2.7 reliability; §2.13 LLM-judge caveats; §2.6 human-AI assemblage).
2. **Industry.** CodeSignal scores code via **hidden test cases** (objective, reliable) — but that only works where correctness is executable. There is no strong industry precedent for reliably scoring *open-ended professional artifacts* (a strategy doc, a campaign) at scale. LLM-as-judge is emerging in code/eval but degrades on subjective work (§2.13).
3. **Academia.** Performance/portfolio assessment: high content validity, reliability achievable *only* with detailed rubrics, rater calibration, and multiple tasks (generalizability theory). LLM-as-judge reaches κ≈0.75 with human-refined golden rubrics on *well-specified* criteria.
4. **Startups.** Tempting shortcut: single-LLM scoring with a loose prompt. The literature shows this is non-deterministic, biased, and prompt-sensitive — unsafe as a sole scorer.
5. **Strengths/weaknesses.** Artifact scoring's strength (authenticity) is inseparable from its weakness (reliability). Objective sub-dimensions (does the code pass tests? does the PRD contain required sections?) are reliably scorable; holistic quality is not, cheaply.
6. **Recommendation.** **Decompose and hybridize.** (a) Score *objective, rubric-checkable* facets of artifacts programmatically or with tightly-specified LLM checks. (b) For *holistic* quality, use **human-anchored golden rubrics + calibrated multi-judge LLM scoring with uncertainty estimates**, and **route low-confidence/high-stakes cases to human (mentor/curator) review** (human-in-the-loop). (c) Weight artifact-derived evidence in the composite score **proportional to its measured reliability** (Cohen's κ vs human panels), and be willing to weight it *low* at launch. (d) For v1, lean the score more on the reliable adaptive-assessment backbone (Q1) and treat artifacts as strong *formative* feedback + *lower-weight* summative evidence until rubric reliability is demonstrated.
7. **Trade-offs.** Down-weighting artifacts early slightly undercuts the "your work is the curriculum" purity, in exchange for a trustworthy number. Human-in-the-loop costs money and limits scale.
8. **Risks.** Over-trusting LLM judges (shared-bias amplification, §2.13); the human-AI assemblage confound (scoring the AI, not the person); rubric-quality bottleneck.
9. **Confidence.** Objective facets reliably scorable: **[PROVEN]**. Holistic artifact scoring reliable enough to *dominate* the score at launch: **[CONTESTED — likely no]**. Reliable enough as *formative + weighted evidence*: **[EMERGING — yes]**.
10. **Bottom line.** Artifacts are launch-viable as feedback and weighted evidence, **not** as the primary summative scorer. A rubric-reliability study (κ vs human panel per artifact type) is a precondition to raising their weight.

---

### Q4 — Cross-role score comparability
1. **Why it matters.** Is a PM's 62 equivalent to a developer's 62? Affects benchmarking, the standard, and honest communication.
2. **Industry.** Professional credentials generally are **not** cross-comparable (a CPA ≠ a PMP score); IRT scales are equated only within a construct via common anchor items. LinkedIn keeps skills distinct rather than forcing a universal proficiency number.
3. **Academia.** Cross-construct comparability requires **linking/equating** with shared anchors or a common external criterion — expensive and often not defensible across genuinely different constructs.
4. **Startups.** Usually punt: role-relative scores at launch.
5. **Strengths/weaknesses.** A universal number is seductive for the "standard" vision but risks a false equivalence that experts will attack (validity risk).
6. **Recommendation.** **Role-relative scores at launch**, explicitly. Treat the "AI Readiness Score" as a *family* of role-calibrated scores sharing a common *framework and level language* (L1–L5 meaning) but not a common metric. Pursue cross-role linking only later, via a shared external criterion (e.g., independent performance ratings) — and only if defensible.
7. **Trade-offs.** Weakens the "one number for everyone" marketing; strengthens validity. Correct trade under P8.
8. **Risks.** Marketing/PR implying comparability the science doesn't support.
9. **Confidence.** Role-relative is correct and defensible: **[PROVEN]**. Cross-role equivalence at launch: **[PROVEN unsafe]**.
10. **Bottom line.** Not a blocker for MVP; a hard constraint on claims. Defer comparability to a later, criterion-anchored study (also PRD's own tag).

---

### Q5 — Anti-gaming
1. **Why it matters.** A gameable score is worthless (Bible §14.4). Novel threat: using AI to fake AI-readiness.
2. **Industry.** Proven stack (§2.10): large rotating item banks + ML-generated items (DET), integrity telemetry / suspicion scoring / paste detection / leak sweeps (CodeSignal), and the DORA/SPACE law that any single metric is hackable → measure multidimensionally.
3. **Academia.** Aberrant-response detection, item-exposure control, and the structural insight that **authentic work is costlier to fake** than a fixed test.
4. **Startups.** Often under-invest until abused; then bolt on proctoring.
5. **Strengths/weaknesses.** Proctoring adds friction (hurts the low-friction habit loop, Bible D5); pure trust invites gaming. Real-work scoring resists *test* gaming but opens *AI-ghostwriting* gaming.
6. **Recommendation.** **Layered, mostly invisible defenses**: (a) score from *real work + process/provenance signals* (edit trajectories, not just final artifacts) so ghostwritten submissions look anomalous; (b) triangulate across evidence sources so no single fakeable signal dominates; (c) rotate ML-generated items and control exposure for the assessment backbone; (d) reserve **light identity/liveness or oral defense only for high-stakes moments** (certification, Wave 2), not the daily loop; (e) monitor a "suspicion" signal (CodeSignal-style) for review, not automatic penalty.
7. **Trade-offs.** Provenance capture raises privacy/consent surface (ties to Q6/Q7); heavier proctoring trades habit-friction for integrity — apply it *only* where stakes justify it.
8. **Risks.** The AI-ghostwriting vector is genuinely hard and **[EMERGING]**; false-positive integrity flags damaging trust; privacy cost of process capture.
9. **Confidence.** Test-style gaming is defensible with known methods: **[PROVEN]**. AI-ghostwriting of AI-readiness is *mitigable but not solved*: **[EMERGING]**.
10. **Bottom line.** Design the engine to be *evidence-triangulated and process-aware* from day one; treat AI-ghostwriting as an explicit, monitored, unsolved threat rather than assuming it away.

---

### Q6 & Q7 — Confidential artifact handling & anonymization sufficiency
1. **Why it matters.** Users must trust the product with confidential work or they won't submit real artifacts — and no real artifacts means no real transformation (Bible C14). Separately, the Graph/deletion boundary (PRD §11.4) legally depends on *true* anonymization: GDPR/DPDP treat properly anonymized data as no longer personal.
2. **Industry.** Regulated-industry practice (§2.11–2.12): layered privacy — data minimization, redaction, DP, federated learning, confidential computing/TEEs. Enterprise AI-adoption vendors anonymize/aggregate and never expose individual data.
3. **Academia.** k-anonymity/l-diversity/t-closeness (structured), differential privacy, federated learning (McMahan), membership-inference risk (Shokri). Key finding: **unstructured content (text, code) cannot be classically k-anonymized** — needs NLP redaction of quasi-identifiers, DP over derived features, or on-device/federated processing.
4. **Startups.** Often rely on contractual promises + access controls rather than technical anonymization — insufficient for the "survives deletion / feeds shared Graph" claim.
5. **Strengths/weaknesses.** Technical anonymization of a *PRD or code diff* well enough to be non-personal **and** still useful for the Graph is genuinely hard; aggressive redaction destroys the signal, weak redaction leaves re-identification risk.
6. **Recommendation.** **Separate two data uses with two architectures** (already split in PRD §11.4): (a) *scoring the user's own work* — process with strict minimization, encryption, short retention, optionally on-device/TEE; personal data, fully deletable. (b) *feeding the shared Graph* — only **derived, aggregated, de-identified features** (e.g., "workflow pattern X improved outcome Y by Z"), never raw artifacts, produced via NLP redaction + DP, with a documented re-identification-risk assessment. Offer a **"process-but-never-store / never-contribute" mode** for maximally sensitive (NDA) artifacts. Treat "anonymized → non-personal" as a **claim to be validated by a privacy engineer + counsel per artifact type**, not assumed.
7. **Trade-offs.** Strong privacy reduces the richness of Graph signal and adds engineering cost; on-device/TEE limits some ML. Privacy vs Graph-fuel is a real tension (P3 vs P7).
8. **Risks.** Re-identification from unstructured text; membership-inference on models trained on artifacts; over-promising anonymization and breaching GDPR/DPDP; enterprise refusal without contractual DPAs.
9. **Confidence.** The techniques exist and compose: **[PROVEN]**. That AI Foundry can cheaply anonymize unstructured confidential artifacts *well enough to be legally non-personal and still Graph-useful*: **[CONTESTED — must be validated]**.
10. **Bottom line.** This is a **genuine precondition and a potential architectural constraint on the Graph moat.** A privacy-architecture validation (can we de-identify a real PRD/diff to a documented low re-identification risk while retaining useful signal?) must be run before the Graph is fed. If it fails, the moat strategy needs adjustment (e.g., per-tenant graphs, consent-only contribution).

---

### Q8 — Graph cold-start seeding
1. **Why it matters.** The Graph is the moat (Bible P7); it is empty at t=0 and cannot deliver its intelligence until seeded (Bible §12.5).
2. **Industry.** LinkedIn built its 39k-skill graph with **human taxonomists + ML**, not pure inference — proof that curation is the cold-start answer [PROVEN]. DET hand-designed formats then scaled with ML.
3. **Academia.** Knowledge-graph construction consistently pairs expert seeding with learned expansion; controlled vocabularies are maintained by humans.
4. **Startups.** "Do things that don't scale" — hand-build the first high-value nodes.
5. **Strengths/weaknesses.** Manual curation is slow and small but high-quality; pure ML inference on no data is impossible. Quality of the seed sets the ceiling for early recommendations.
6. **Recommendation.** **Hybrid seed:** experts + founding power-users hand-author the initial per-role workflow library and taxonomy (the PRD's 5–10 killer workflows/role), with a controlled facet vocabulary; then expand via ML as real usage accrues; gate BYOW/creator contributions through curation before they enter the shared Graph (quality gate, Q14).
7. **Trade-offs.** Curation cost and slower breadth vs quality and trust. Correct under Bible C3.
8. **Risks.** Seed bias (the graph reflects the founders' opinions, not reality) → must be validated against real outcomes as data arrives.
9. **Confidence.** Hybrid curation is the proven cold-start method: **[PROVEN]**. That AI Foundry's seed will be *representative* (not idiosyncratic): **[ASSUMPTION — validate against outcomes]**.
10. **Bottom line.** Not a scientific blocker; a resourcing and curation-governance task with a known playbook. Seed quality must be treated as a hypothesis, not ground truth.

---

### Q10 — AI Mentor "coach vs. do-it-for-you" boundary (research dimension)
1. **Why it matters.** If the Mentor *does* the work, no learning or valid evidence is produced (the human-AI assemblage confound, §2.6) and the score measures the AI. If it only coaches, it's less immediately useful. This directly threatens score validity.
2. **Industry/academia.** ECD's assemblage problem is unresolved in the literature; intelligent-tutoring research favors *scaffolding that fades* (support that decreases as competence grows). Prompt-optimizer-style features that *explain* improvements build skill vs black-box output.
3. **Recommendation.** The Mentor should **scaffold and explain, with fading support**, and — critically — **evidence for scoring must be attributable to the human's contribution** (e.g., score the user's direction/judgment/edits, capture the human-vs-AI provenance of the artifact). Where the Mentor effectively co-produces the artifact, that artifact's *summative* weight must drop.
4. **Risks/confidence.** That we can cleanly separate human vs AI contribution to a joint artifact: **[EMERGING/CONTESTED]** — a core research task, not a settled technique.
5. **Bottom line.** The assemblage boundary is a **first-order validity question**, not just a UX one. It must be decided in engine design and is a precondition (§4).

---

### Q14 & Q19 & Q20 — BYOW quality gate; trusted certification; score portability (research dimensions)
- **Q14 (BYOW quality gate).** Precedent (LinkedIn curation, CodeSignal item QA) says user-generated workflows must pass a **curation/quality bar** before counting toward score or entering the Graph. Confidence this is necessary: **[PROVEN]**. The specific bar is a design choice.
- **Q19 (trusted certification).** Personnel-selection science is unambiguous: a credential is trusted only when backed by **demonstrated criterion validity and fairness (adverse-impact) evidence** and, ideally, local validation. This *depends on Q1* and on accumulated outcome data. Confidence a certification can be *externally trusted at launch*: **[PROVEN false]** — trust is earned post-validation (aligns with Bible AG3/P8, PRD C11).
- **Q20 (portability/standard/API).** Becoming a standard (Bible N2) is a long-horizon, adoption-driven outcome; technically feasible to expose a score API, but external trust again gates it. Confidence: **[ASSUMPTION]** for the standard; technical portability itself is **[PROVEN]** trivial.

---

## 4. Preconditions — What Must Be True Before Engine Design Begins

These are the gates. Engine design (PRD Part 2) should not start until each is satisfied or explicitly, consciously waived.

1. **A written Interpretation-Use Argument (Kane).** State exactly what the score claims, for whom, and for what use, and the inference chain from evidence to claim. *Without this, "validity" is undefined.* **[PROVEN necessity]**
2. **A resolved construct definition, incl. the human-AI assemblage decision.** Decide whether the engine measures the individual, the human+AI system, or skill-at-directing-AI — and define the per-role competency (Student) model accordingly. **[CONTESTED — must be decided]**
3. **An ECD evidence model with reliability-weighted sources.** Specify how assessment items, artifacts, and behaviors map to claims, with each source's weight tied to its *measured* reliability. **[PROVEN framework]**
4. **A cold-start measurement plan that does not over-claim.** IRT/ML-calibrated adaptive backbone for objective sub-skills; artifacts as formative + low-weight summative until a rubric-reliability study (κ vs human panel per artifact type) justifies more. Launch claims limited to content + construct validity. **[EMERGING — feasible]**
5. **A privacy-architecture validation for confidential unstructured artifacts.** Demonstrate that a real PRD/diff/campaign can be de-identified to a documented low re-identification risk while retaining Graph-useful signal — *or* adopt a fallback (per-tenant graphs / consent-only contribution). **[CONTESTED — must be validated]**
6. **An anti-gaming design that is evidence-triangulated and process-aware,** with the AI-ghostwriting threat explicitly acknowledged as unsolved and monitored. **[PROVEN for test-gaming; EMERGING for ghostwriting]**
7. **A standing validation program, not a one-off.** Continuous score-validity monitoring (DET/AQuAA-style), planned local/criterion-validation studies as outcome data accrues, drift detection (detector-rot), and fairness/adverse-impact monitoring from first enterprise use. **[PROVEN necessity]**
8. **Explicit, honest scope of validity claims** wired into product copy and GTM: provisional/formative at launch; role-relative (not cross-role); not a credential until validated. **[PROVEN necessity under P8]**

---

## 5. The Non-Research Questions (handled honestly, not forced)

PRD §20 also contains questions that are **product, engineering, or business decisions — not scientific-validation questions** — and this report should not pretend otherwise:

- **Q9 (model provider & grounding architecture)** and **Q11 (AI cost per user)** are engineering/cost decisions for the AI-Engineering PRD Part; research informs the *evaluation* of the models (use the LLM-as-judge reliability methods in §2.13), not the vendor choice.
- **Q12 (mobile vs web)**, **Q15 (community size/curation)**, **Q16 (free/paid limits)**, **Q17 (dormancy thresholds)**, **Q18 (India-first pricing)** are product/growth/monetization decisions best resolved by **experimentation and business judgment**, not literature review. They are correctly deferred to product experiments, and this report makes no scientific claim about them beyond one carry-over principle: the enterprise-KPI literature's warning against **vanity metrics** (§2.17) should govern how any of these are measured.

Forcing a "research" answer onto these would be false rigor.

---

## 6. Confidence & Risk Register (summary)

| Question | Core finding | Confidence |
|---|---|---|
| Q1 Scoring/validation | Defensible *provisional* score buildable at cold start; criterion validity is a program, not a launch feature | EMERGING (design), PROVEN (that criterion validity ≠ launchable) |
| Q2 Honesty vs motivation | Framing reconciles them; no fabricated norms early | PROVEN (framing works), EMERGING (without norms) |
| Q3 Artifact scoring | Objective facets reliable; holistic scoring formative + low-weight until κ-validated | PROVEN / CONTESTED split |
| Q4 Cross-role comparability | Role-relative at launch; equivalence unsafe | PROVEN |
| Q5 Anti-gaming | Test-gaming defensible; AI-ghostwriting mitigable, unsolved | PROVEN / EMERGING split |
| Q6–Q7 Confidential data & anonymization | Techniques exist; cheap anonymization of unstructured artifacts is *not* proven | PROVEN (tools) / CONTESTED (sufficiency) |
| Q8 Graph seeding | Hybrid human+ML curation is the proven cold-start method | PROVEN (method), ASSUMPTION (representativeness) |
| Q10 Assemblage boundary | First-order validity question; clean human/AI attribution unproven | CONTESTED |
| Q14/Q19/Q20 Gates/cert/standard | Curation gate needed; trusted cert requires post-launch validation; standard is long-horizon | PROVEN / PROVEN-false-at-launch / ASSUMPTION |

**Top three risks to the company, in order:**
1. **Construct & assemblage risk (Q1, Q10):** confidently measuring the wrong thing, or measuring the AI instead of the person. *This is the existential one.*
2. **Anonymization-sufficiency risk (Q6–Q7):** the Graph moat may be constrained by the difficulty of de-identifying unstructured confidential work.
3. **Validity-overclaim risk (Q1, Q4, Q19):** marketing a "score/credential" beyond what the evidence supports, and being publicly falsified — fatal to a trust-based standard.

---

## 7. What This Changes for PRD Part 2

PRD Part 2 (the Readiness Engine spec) should be **reframed and sequenced** by this report:

1. **Open with the IUA and construct/assemblage decision** (Precondition 1–2) — the engine spec's first section, before any algorithm.
2. **Adopt the ECD three-model structure** (Student/Evidence/Task) as the spec's skeleton.
3. **Specify a reliability-weighted triangulated scorer** (adaptive IRT backbone + human-anchored rubric/LLM-judge artifact layer + behavioral corroboration), *not* a single-method score, with launch weights honest about reliability.
4. **Include a validation-program section** (monitoring, local/criterion studies, drift, fairness) as a first-class part of the engine, not an afterthought.
5. **Gate the Graph on a privacy-architecture validation** and specify the fallback if anonymization proves insufficient.
6. **Bound all validity claims** (provisional, role-relative, non-credential) in the spec so downstream surfaces inherit honest language.
7. **Run three pre-build studies** before or alongside Part 2 drafting: (i) an **artifact-scoring rubric-reliability study** (LLM-judge vs human panel, per role, report κ); (ii) a **privacy de-identification feasibility study** on real artifacts; (iii) a **small criterion-anchoring pilot** (do early scores correlate with any independent signal of capability?) to begin the validity argument.

The engine is buildable. It is not buildable *as a confidently-valid single number at launch*. Built as a rigorously-structured, honestly-provisional, continuously-validated instrument, it becomes the moat the Bible envisions.

---

## 8. Sources (selected, by domain)

*Attributions are to the works and organizations underlying the findings above; specific figures (e.g., validity coefficients, κ values, taxonomy sizes) are drawn from these.*

- **Adaptive testing & ML calibration:** Settles, LaFlair & Hagiwara (2020), *Machine Learning–Driven Language Assessment*, TACL; Duolingo English Test Research Reports & scoring whitepapers (IRT/EAP, AQuAA); *BanditCAT / AutoIRT* (2024); van der Linden & Glas (2010).
- **Coding/skill assessment industry:** CodeSignal GCA/Coding Score documentation and third-party reviews (scale change 300-850→200-600; Suspicion Score; leak sweeps; note: no public predictive-validity whitepaper located).
- **Validity theory & ECD:** Mislevy, Almond & Lukas (2003), *A Brief Introduction to Evidence-Centered Design*, ETS; Mislevy & Haertel (2006); Kane (2006, 2013) argument-based validity / IUA; Messick (1989, 1995) unified & consequential validity; AERA/APA/NCME *Standards for Educational and Psychological Testing*; 2025–26 ECD-and-GenAI "human-AI assemblage" scholarship.
- **Developer/role productivity:** Forsgren, Storey, Maddila, Zimmermann, Houck & Butler (2021), *The SPACE of Developer Productivity*, ACM Queue; DORA (Google Cloud) metrics.
- **Skill graphs:** LinkedIn Engineering — *Building LinkedIn's Skills Graph* / *Skills Taxonomy* (Structured Skills, KGBert, two-tower mBERT, proficiency estimation); LinkedIn/Microsoft Graph patents.
- **AI evaluation:** Liang et al. — HELM (Stanford CRFM); HELM Instruct; Chiang et al. (2024) & Zheng et al. (2023) — Chatbot Arena / MT-Bench (Bradley-Terry/Elo); Boubdir et al. (2023) & am-ELO (2025) on Elo reliability; contamination literature.
- **Knowledge tracing / longitudinal:** Corbett & Anderson (1994) BKT; Piech et al. (2015) DKT; Settles & Meeder (2016) Half-Life Regression; EDM (2023) "detector rot" longitudinal analysis; BKT-IRT unification (Deonovic et al. 2018).
- **Personnel selection / fairness:** Schmidt & Hunter (1998) meta-analytic validity; SHL assessment/technical materials (reliability, adverse impact, user reactions); EEOC 4/5ths rule; sensitivity-review literature (Zieky 2006).
- **Privacy:** Samarati & Sweeney (1998) k-anonymity; Machanavajjhala et al. (2006) l-diversity; Li et al. (2007) t-closeness; McMahan et al. (2016) federated learning; Shokri et al. membership inference; privacy-preserving-ML workflow literature (2026); GDPR anonymization standard.
- **LLM-as-judge / human-in-the-loop:** rubric-guided golden-rubric patch evaluation (Cohen's κ≈0.75, 2025); multi-judge consensus (κ≈0.95); *A Survey on LLM-as-a-Judge* (2026); *The Geometry of LLM-as-Judge: Inter-LLM Consensus Is Not Human Alignment* (2026); *Human Feedback Is Not Gold Standard*.
- **AI literacy & transformation KPIs:** Wang et al. (2023) AILS; Ning et al. (2025) AILST; Biagini et al. (2025) CAILS; Chee et al. (2025) AI-literacy competency framework, *BJET*; enterprise AI-adoption KPI literature (adoption→proficiency→value hierarchy; vanity-metric warnings).

---

### End of Research Validation Report

**Bottom line for the founding team:** The Readiness Engine is scientifically buildable, but the evidence forbids the tempting version of it — a single, confidently-valid, cross-role number at launch. What the science supports is an **ECD-structured, IUA-grounded, reliability-weighted, explicitly-provisional** instrument, wrapped in a **standing validation program** and a **validated privacy architecture** for the Graph. The three preconditions most likely to be underestimated are (1) the **human-AI assemblage** construct decision, (2) **anonymization sufficiency** for unstructured confidential work, and (3) the discipline to **not over-claim validity**. Resolve those, run the three pre-build studies (§7), and PRD Part 2 can proceed on solid ground.

*This report is the scientific foundation for PRD Part 2. It makes no changes to the Product Bible or PRD Part 1. Awaiting your direction on whether to (a) commission the three pre-build studies, (b) proceed to draft PRD Part 2 on these foundations, or (c) deepen any single domain above into a standalone technical brief.*


# AI Foundry — The Readiness Engine Design Document (EDD)

### The constitutional design of the measurement engine · v1.0

> **Status:** Constitutional for the Readiness Engine. Every future PRD, model card, and engineering document about scoring, assessment, or measurement inherits from this document. It is *design*, not implementation — no code, no UI, no schemas-as-DDL. It specifies what the engine is, what it measures, how it reasons about evidence, and how it stays honest, fair, explainable, and auditable at worldwide scale.

> **Lineage & authority.** Upstream and binding: the **Product Bible** (constitution) and **PRD Part 1** (system skeleton). Scientific foundation: the **Readiness Engine Research Validation Report**. This document never contradicts the first two and never exceeds the evidence established by the third. Where the three conflict, precedence is **Bible → PRD Part 1 → this EDD**, and the conflict is filed as a defect.

> **Epistemic discipline (non-negotiable).** Every load-bearing statement is tagged **[PROVEN]** (established science/industry practice per the Research Report), **[EMERGING]** (promising, unsettled — build with instrumentation), **[CONTESTED]** (works with documented failure modes — build with mitigations), or **[DESIGN CHOICE]** (an AI Foundry decision, justified here, not claimed as science). The reader must always be able to tell the difference between what is known and what we are choosing.

> **The five design mandates** (from the brief), applied to every part: **explainability** (every number traces to evidence), **auditability** (every change is immutable and reconstructable), **fairness** (measured, monitored, corrected), **enterprise-readiness** (governed, private, locally validatable), **worldwide scale** (stateless, asynchronous, graph-backed).

---
---

# PART 1 — PHILOSOPHY

## 1.1 Why the engine exists
The Bible makes the Readiness Score the spine of the company (Layer L1) and states plainly that its credibility *is* the company (Bible §3.4). The engine exists to answer one question honestly, repeatably, at scale, for every professional: **"How capable are you, right now, at producing superior real-world outcomes by working with AI — and what is the evidence?"** Everything else in AI Foundry (roadmap, portfolio, certification, enterprise analytics, the standard) is a consumer of that answer. If the answer is not *valid, explainable, fair, and auditable*, nothing above it can be trusted. The engine is therefore not a feature; it is the trust substrate.

## 1.2 What the engine measures — the construct decision
The Research Report identified the **human-AI assemblage problem** as a first-order, unresolved question: when a person works *with* AI, performance belongs to the human+AI system, not the individual [CONTESTED]. An engine that ignores this measures the *tool*, not the *person*, and collapses the moment an enterprise finds a "Level 4" employee who cannot perform.

**[DESIGN CHOICE] — The Orchestration Construct.** AI Foundry measures **applied AI-orchestration capability**: the professional's demonstrated ability to *direct, evaluate, integrate, and govern* AI to produce superior outcomes in their real work. We do **not** measure raw output quality alone (the AI can produce that); we measure the *human's contribution to the joint result* — judgment, direction, selection, correction, verification, and integration into a real workflow. Concretely, evidence must be **attributable to the human's orchestration**, and the engine down-weights any evidence it cannot so attribute. This decision resolves the assemblage problem by *defining the construct as the human orchestration layer*, and it dictates the entire evidence and provenance design (Parts 4, 6, 7, 9).

This construct is instantiated as the Bible's **eight dimensions** (Part 3), weighted per role, and reported on the Bible's **0–100 scale / five levels** (L1 Exploring → L5 Architect).

## 1.3 What the engine never claims
Honesty is a feature (Bible D9/P8; Research §Q1). The engine's claims are explicitly bounded:
- **[PROVEN constraint] It does not claim criterion/predictive validity at launch.** Criterion validity requires outcome data that does not exist at cold start; it is *earned* over time (Research §Q1, §2.16). At launch the score claims **content and construct validity only**, and is presented as **provisional/formative** (wide confidence intervals, §8).
- **It does not claim cross-role equivalence.** A PM's 62 is not a developer's 62. Scores are **role-relative** until a common external criterion enables defensible linking (Research §Q4). [DESIGN CHOICE grounded in PROVEN equating theory.]
- **It does not claim to measure innate ability, intelligence, or worth.** It measures a *learnable, changeable capability* — deliberately, because the product's thesis is transformation (Bible P6).
- **It does not claim certainty.** Every score is a distribution with uncertainty, never a bare point (§8).
- **It does not issue credentials before validation.** Certification waits for demonstrated validity (Bible AG3; PRD C11; Research §Q19).

## 1.4 Scientific assumptions (stated so they can be tested)
The engine rests on assumptions inherited from the science. Each is tagged and each has a falsification path (Part 13):
1. **[PROVEN]** A latent-trait model (IRT-family) can represent capability as estimable ability parameters from responses. *Assumption for us:* AI-orchestration capability is sufficiently trait-like per dimension to be modeled this way. **[ASSUMPTION — test via internal-structure/factor analysis.]**
2. **[PROVEN]** Work-sample/performance evidence predicts real performance better than most proxies (Schmidt & Hunter). *Assumption:* our artifacts are valid work samples of orchestration. **[ASSUMPTION — test via criterion studies.]**
3. **[EMERGING]** Calibrated, human-anchored rubric scoring (incl. LLM-as-judge) can reach usable reliability on well-specified criteria. *Assumption:* our rubrics reach acceptable κ vs human panels. **[test continuously.]**
4. **[PROVEN]** Heterogeneous evidence can be fused with reliability-weighted Bayesian updating. *Assumption:* our reliability estimates are approximately correct. **[test via calibration.]**
5. **[CONTESTED]** Capability is longitudinally trackable despite drift ("detector rot"). *Assumption:* continuous recalibration keeps drift bounded. **[monitor, Part 14.]**

## 1.5 Limitations (honest, up front)
- **Cold-start weakness:** at launch, criterion validity is absent and confidence intervals are wide; the score is provisional. [PROVEN limitation]
- **Subjective-artifact ceiling:** holistic quality of open-ended professional work is hard to score reliably; such evidence is weighted low until proven (Research §Q3). [CONTESTED]
- **Assemblage residue:** even with provenance, cleanly separating human vs AI contribution is imperfect (Research §Q10). We bound, not eliminate, this error. [EMERGING]
- **Ghostwriting threat:** using AI to fake AI-readiness is mitigable but unsolved; treated as monitored risk, not solved problem (Research §Q5). [EMERGING]
- **Privacy-vs-graph tension:** anonymizing unstructured artifacts well enough to feed the graph is unproven and may constrain the moat (Research §Q6–Q7). [CONTESTED]

## 1.6 Validation philosophy — the Interpretation-Use Argument (IUA)
The Research Report's Precondition #1: **write the IUA before scoring anything** (Kane; Research §2.6). The engine is designed *around* this argument, stated here as the engine's spine:

> **IUA (the chain of inferences the score depends on):**
> 1. **Scoring:** an observation (assessment response, artifact, behavior) is scored against a rubric/model → *inference: the score reflects the quality of that performance.* Warrant: calibrated rubrics/IRT items; validity of this link = reliability evidence.
> 2. **Generalization:** the scored performance generalizes across tasks/occasions → *inference: it reflects stable capability, not a one-off.* Warrant: multiple tasks, reliability/generalizability studies.
> 3. **Extrapolation:** the capability generalizes to real-world professional work → *inference: it reflects real AI-orchestration capability on the job.* Warrant: work-sample authenticity + (eventually) criterion validity.
> 4. **Attribution (AI-Foundry-specific):** the performance is attributable to the human's orchestration, not the AI alone → *inference: we measured the person.* Warrant: provenance/process evidence (§6, §7, §9).
> 5. **Decision/Use:** the score supports its intended uses (self-improvement, portfolio, later hiring) *and no others.* Warrant: bounded claims (§1.3), fairness evidence, consequence monitoring (Messick).

**Validation philosophy [DESIGN CHOICE]:** validity is not a launch gate but a **standing program** (Part 13) that accumulates evidence for each IUA link over time; the engine reports *which links are currently well-warranted* and sets its confidence and claims accordingly. This is the operational meaning of "provisional."

---
---

# PART 2 — ENGINE ARCHITECTURE

## 2.1 Architectural philosophy
The engine is designed as an **evidence-processing pipeline feeding a Bayesian measurement core**, wrapped by integrity, explainability, and audit layers. Three architectural laws, all inherited:
- **L-A [from PRD data laws] Snapshots are immutable and append-only.** The engine never overwrites a score; it emits a new snapshot. This is what makes the North Star, audit, and appeals possible.
- **L-B [from Bible P8 / PRD] Score-write is a privileged, system-only path.** No user, growth, or support action writes a score; only the measurement core does, and only SCORE-OPS may issue an audited correction.
- **L-C [from Bible §10.3] One source of truth for capability.** No component computes a competing readiness measure; all read/write the same core.

## 2.2 Components (the anatomy)
```
                         ┌───────────────────────────────────────────┐
                         │        COMPETENCY MODEL (Student)         │  Part 3
                         │  8 dimensions × role weights × levels     │
                         └───────────────────────┬───────────────────┘
                                                 │ defines claims
     EVIDENCE SOURCES                            ▼
 ┌───────────────┐   ┌──────────────────────────────────────────────┐
 │ Assessment    │──▶│                                              │
 │ Engine (P5)   │   │            EVIDENCE MODEL (P4)                │
 ├───────────────┤   │  maps observations → competency claims;      │
 │ Artifact      │──▶│  assigns reliability, weight, confidence,    │
 │ Assessor (P6) │   │  trust level, provenance/attribution         │
 ├───────────────┤   │                                              │
 │ Behavioral    │──▶│                                              │
 │ Intelligence  │   └───────────────────────┬──────────────────────┘
 │ (P7)          │                            │ evidence events
 └───────────────┘                            ▼
                         ┌───────────────────────────────────────────┐
   ┌──────────────┐      │        MEASUREMENT CORE (P8)              │
   │ ANTI-GAMING  │◀────▶│  Bayesian, reliability-weighted fusion;   │
   │ / INTEGRITY  │      │  dimension posteriors + uncertainty;      │
   │ (P9)         │      │  composite + levels; temporal decay;      │
   └──────────────┘      │  cold-start priors; missing-data handling │
                         └───────┬───────────────────────┬───────────┘
                                 │ score + CI + lineage   │
             ┌───────────────────▼─────┐        ┌─────────▼───────────────┐
             │  READINESS SNAPSHOT      │        │  EXPLAINABILITY / SCORE  │
             │  (immutable, append-only)│        │  DNA + AUDIT LOG         │
             └───────────┬──────────────┘        └──────────────────────────┘
                         │
        ┌────────────────┼───────────────────────────────┐
        ▼                ▼                                ▼
 ┌─────────────┐  ┌──────────────┐              ┌──────────────────┐
 │ RECOMMEND    │  │ ROADMAP GEN   │              │ SKILL & WORKFLOW │
 │ ENGINE (P11) │  │ (P12)         │              │ GRAPH (P10)      │
 └─────────────┘  └──────────────┘              └──────────────────┘
        ▲                                                 ▲
        └──────────── CONTINUOUS LEARNING LOOP (P14) ─────┘
                 (recalibration · drift · reliability re-estimation)
                                 ▲
                    VALIDATION FRAMEWORK (P13) — standing program
```

## 2.3 Pipelines
Three asynchronous pipelines, decoupled for scale and auditability [DESIGN CHOICE]:
1. **Evidence ingestion pipeline.** Any capability-bearing event (assessment completion, artifact submission/review, behavioral signal) is normalized into a canonical **Evidence Event** (Part 4) — with source, competency mapping, raw score, reliability, provenance, consent scope, timestamp — and queued. Idempotent; replayable (audit).
2. **Measurement pipeline.** Consumes evidence events, runs anti-gaming checks, updates the affected dimension posteriors in the core, recomputes composite + level + confidence, and emits an immutable snapshot with full lineage. Deterministic given inputs and model version (reproducibility → auditability).
3. **Learning pipeline (offline/periodic).** Recalibrates item parameters, re-estimates evidence-source reliabilities against criteria, retrains rubric/judge calibration, detects drift, updates priors/norms — then versions and publishes new model parameters that the measurement pipeline picks up (Part 14).

## 2.4 Data flow (one evidence event, end to end)
Observation → normalized Evidence Event → integrity screen (Part 9) → reliability & attribution weighting (Part 4) → Bayesian update of dimension posterior(s) (Part 8) → composite/level/CI recompute → immutable snapshot + Score DNA (explainability) + audit log entry → (consented, derived) projection to Skill Graph (Part 10) → triggers Recommendation/Roadmap refresh (Parts 11–12).

## 2.5 Decision flow (how the engine decides *how much to move a score*)
For each incoming evidence event, the core asks, in order:
1. **Is it trustworthy?** (integrity screen; suspicious → quarantine for review, do not silently score — Part 9).
2. **Is it attributable to the human?** (provenance; low attribution → down-weight — §1.2, §4).
3. **How reliable is this source, empirically?** (reliability coefficient → precision of the update — Part 4).
4. **How much does it agree with existing evidence?** (consistency; large disagreement widens uncertainty rather than lurching the mean — robustness).
5. **How old is corroborating evidence?** (temporal decay — capability and evidence stale; §8).
→ The magnitude of the score update is the product of these gates, not the raw performance alone. **This decision flow is the anti-fragility of the score: no single event can dominate.** [DESIGN CHOICE, built on PROVEN Bayesian precision-weighting + PROVEN multidimensional-anti-gaming lessons.]

## 2.6 Feedback loops
- **Measurement → Recommendation → Learning → Measurement:** the score's *uncertainty* drives what evidence to seek next (recommend activities that both teach and measure the least-certain dimensions — Part 11), which produces evidence that sharpens the score. A virtuous, information-maximizing loop [DESIGN CHOICE mirroring PROVEN CAT next-item selection].
- **Evidence → Reliability re-estimation:** as criteria accrue, each source's measured reliability updates, changing its future weight (Part 14). The engine *learns how much to trust each kind of evidence.*
- **Validation → Claims:** the standing validity program updates which IUA links are warranted, which updates the engine's public claims and confidence (Part 13).

---
---

# PART 3 — COMPETENCY FRAMEWORK (the Student Model)

## 3.1 Method
[PROVEN] Per ECD, the Student Model defines the *claims* the engine makes about a person. [DESIGN CHOICE] We instantiate it as the Bible's **eight dimensions**, split into **shared** (cross-role) and **role-weighted**, defined by *observable behaviors* (so evidence can attach), and organized by the five levels.

## 3.2 The eight dimensions (canonical; from Bible §20)
Each dimension is defined by what a capable person *does*, not what they *know* (Bible P6):

1. **Foundations** *(shared)* — accurate mental model of AI capabilities/limits; selecting the right tool for the task; understanding failure modes.
2. **Prompting & Direction** *(shared)* — eliciting high-quality results through clear instruction, context, iteration, and critique of AI output.
3. **Workflow Maturity** *(role-weighted)* — redesigning real, repeated professional workflows around AI rather than bolting AI onto unchanged processes.
4. **Automation & Leverage** *(role-weighted)* — building repeatable, compounding systems (chained steps, reusable assets, agents later) vs one-off use.
5. **Judgment & Decision-Making** *(role-weighted)* — knowing when to trust, when to verify, when *not* to use AI; evaluating correctness and risk.
6. **Ethics, Safety & Governance** *(shared)* — responsible use: privacy, IP, disclosure, bias awareness, policy compliance.
7. **Collaboration & Diffusion** *(role-weighted)* — sharing workflows, raising a team's readiness, integrating AI into collaborative work.
8. **Reflection & Habit** *(shared)* — deliberate improvement, keeping current as tools change, metacognition about one's own AI use.

## 3.3 Shared vs role-specific and relationships
- **Shared competencies** (1, 2, 6, 8) carry meaningful weight for every role — they are the transferable core of orchestration.
- **Role-weighted competencies** (3, 4, 5, 7) are weighted by role because the *workflows* differ (a developer's Automation ≠ a marketer's).
- **[DESIGN CHOICE] Role weights** are a per-role vector **w_role** over the eight dimensions, expert-defined at launch (content validity), and **empirically refined** as data shows which dimensions predict real outcomes for each role (Part 13/14). Example intent (illustrative, not final): a Developer weights Automation/Workflow/Judgment high; a Marketer weights Prompting/Workflow/Collaboration high; a PM weights Judgment/Workflow/Collaboration high. Final weights are set in the role model cards, validated, and versioned.
- **Relationships (the intra-competency graph):** dimensions have **prerequisite and reinforcement edges** (e.g., Foundations underpins Prompting; Workflow Maturity enables Automation). These edges live in the Skill Graph (Part 10) and drive roadmap sequencing (Part 12). [DESIGN CHOICE informed by PROVEN knowledge-tracing prerequisite structures.]

## 3.4 Levels (from Bible)
The 0–100 scale is banded into five levels via **cut scores set by standard-setting** [PROVEN method — Angoff-style expert panels]: **L1 Exploring · L2 Practitioner · L3 Integrator · L4 Leader · L5 Architect.** Levels are defined by *can-do descriptors* per dimension, so a level is interpretable ("what an Integrator PM can do") and defensible. Cut scores are versioned and re-examined as validity evidence accrues.

---
---

# PART 4 — EVIDENCE MODEL

## 4.1 Philosophy
[PROVEN, ECD] The Evidence Model connects observations to competency claims and specifies *how much each observation should move a claim.* [DESIGN CHOICE] Every observation becomes a canonical **Evidence Event** carrying six properties that the measurement core consumes: **(a) competency mapping, (b) raw performance score, (c) reliability, (d) weight, (e) confidence, (f) provenance/attribution** — plus source, consent scope, and timestamp.

## 4.2 Every evidence source (v1) and its trust level
| Source | What it evidences | Reliability (launch) | Trust level | Notes |
|---|---|---|---|---|
| **Adaptive assessment** (Part 5) | objective sub-skills (Foundations, Prompting, Judgment scenarios) | **High** (IRT-calibrated) | **Tier 1** | most reliable at launch; the backbone |
| **Artifact assessment — objective facets** (Part 6) | checkable properties of real work (structure, correctness, test-pass) | **High** | **Tier 1** | reliable where correctness is decidable |
| **Artifact assessment — holistic quality** (Part 6) | open-ended quality of real work | **Low→Medium** (κ-gated) | **Tier 2** | authentic but reliability-limited; weight rises only as measured κ rises (Research §Q3) |
| **Behavioral / process signals** (Part 7) | corroboration, provenance, effort, consistency | **Low** | **Tier 3** | corroboration & integrity only, never primary (Research §2.8) |
| **Peer/mentor review** (W2) | human judgment of real work | **Medium** | **Tier 2** | added Wave 2; human-in-the-loop |
| **Tool/integration telemetry** (W2) | real AI use in real tools | **Medium (potential High)** | **Tier 2** | Wave 2; strong authenticity, privacy-gated |

**[DESIGN CHOICE] Trust tiers cap influence:** a Tier-3 source can *corroborate or flag* but can never, alone, move a dimension across a level boundary. Tier-1 sources anchor; Tier-2 sources contribute proportional to *measured* reliability; Tier-3 sources adjust confidence and integrity, not primarily the mean. This operationalizes the Research Report's core recommendation: **reliability-weighted triangulation, not single-source scoring.**

## 4.3 Reliability, weight, confidence — precise meanings
- **Reliability r_s ∈ [0,1]:** the *empirically measured* consistency/validity of source s (test-retest, internal consistency, or inter-rater κ vs human panel for artifacts). **Not guessed — measured and updated** (Part 14). At launch, artifact-holistic r is set deliberately low pending study. [PROVEN concept; measured value is the discipline.]
- **Weight in the update = precision:** an evidence event's influence on a dimension posterior is proportional to r_s (reliability-weighted Bayesian precision, §8). High-reliability evidence sharpens the posterior; low-reliability evidence barely moves it. [PROVEN Bayesian principle; DESIGN CHOICE to bind weight = reliability.]
- **Confidence c_e ∈ [0,1]:** per-event certainty (e.g., an LLM-judge's calibrated confidence, or assessment information at that ability level). Modulates weight further.
- **Provenance/attribution a_e ∈ [0,1]:** how attributable the performance is to the *human* (vs AI). Low attribution → down-weight (§1.2). This is the engine's answer to the assemblage problem.

Net influence of an event ≈ **r_s × c_e × a_e** (× integrity gate). [DESIGN CHOICE — the "evidence quality product."]

## 4.4 Evidence lineage (explainability & audit)
Every Evidence Event is retained (subject to consent/retention policy) with its full derivation, and every snapshot links to the exact events that produced it. This yields **Score DNA** (Part 8/Explainability): any score is decomposable into "these events, weighted this way, produced this dimension posterior." [DESIGN CHOICE — mandated by the explainability and auditability mandates.]

---
---

# PART 5 — ASSESSMENT ENGINE

## 5.1 Role and scientific basis
The assessment engine is the **Tier-1 backbone** at cold start, because adaptive, IRT-calibrated assessment is the most *proven* reliable measurement we have (Research §2.3; Duolingo English Test) and does not require historical outcome data. [PROVEN]

## 5.2 Baseline assessment
- **Purpose:** establish the first posterior across dimensions (the North Star's t=0 anchor) in a single sitting (Bible D5).
- **[DESIGN CHOICE] Scenario-based, not trivia.** Items present realistic role situations (choose the tool, critique this AI output, decide whether to trust this result, improve this prompt) — measuring *judgment and orchestration*, not recall. This aligns items to the Orchestration Construct (§1.2).
- **[PROVEN] Adaptive (CAT):** each item is selected to maximize information at the current ability estimate, converging faster with fewer items (van der Linden & Glas). Scored via IRT/EAP.
- **[PROVEN, cold-start solution] ML-predicted item difficulty:** item parameters are estimated via NLP/ML from item content (Duolingo's approach), so the bank launches calibrated without expensive human pilots, then refines online as responses accrue (Part 14).
- **Output:** dimension posteriors with wide-but-informative priors; explicitly provisional.

## 5.3 Adaptive assessment (ongoing)
- Short, targeted adaptive checks are triggered by the recommendation engine to *reduce uncertainty* on specific dimensions (information-maximizing, §2.6). This is CAT logic repurposed for continuous measurement. [DESIGN CHOICE on PROVEN base.]
- **Reassessment** (PRD `/readiness/reassess`) runs a fuller adaptive battery to re-baseline honestly, countering staleness/decay.

## 5.4 Continuous assessment
The engine treats *every* real-work interaction (challenges, projects) as assessment evidence — the Bible's "assessment is woven into doing" (Bible §3.2). The assessment engine and artifact assessor (Part 6) are complementary Tier-1/Tier-2 sources feeding the same core.

## 5.5 Behavioural assessment (within items)
[PROVEN] Response-process signals (timing, revision, item-response patterns) are captured for integrity and confidence (e.g., DET's signed-residual-time). Used per Part 7 as Tier-3 corroboration and anti-gaming, never as primary ability signal.

## 5.6 Fairness in assessment
[PROVEN, required] Items undergo **sensitivity review** and, as data accrues, **Differential Item Functioning (DIF)** analysis to detect items that behave unfairly across groups; flagged items are revised/retired (Part 13). Item exposure is controlled (Part 9).

---
---

# PART 6 — ARTIFACT ASSESSMENT

## 6.1 The hardest problem, handled honestly
Scoring real artifacts (PRDs, diffs, campaigns) is the authenticity core (Bible P2) and the least-reliable measurement (Research §Q3, §2.7, §2.13). The design principle: **decompose, calibrate, weight by measured reliability, keep humans in the loop.** [DESIGN CHOICE grounded in PROVEN/EMERGING evidence.]

## 6.2 Decomposition (objective vs holistic)
- **Objective facets** [Tier 1]: programmatically or tightly-LLM-checkable properties — does the code pass tests? does the PRD contain required, coherent sections? is the analysis internally consistent? Reliable, high weight.
- **Holistic quality** [Tier 2]: open-ended excellence (insight, strategic quality). Scored against **human-refined "golden" rubrics** by a **calibrated multi-judge LLM panel with uncertainty estimates**, with **low launch weight that rises only as measured κ vs human panels rises.**

## 6.3 Rubrics
[PROVEN] Rubric quality dominates reliability. [DESIGN CHOICE] Each artifact type × dimension has a versioned rubric with explicit criteria and **anchor examples** (calibration exemplars). Rubrics are authored by curators/assessment designers (Zone F), refined against human panels, and versioned. Golden rubrics + anchors are what lift LLM-judge agreement to usable levels (Research §2.13).

## 6.4 Human + AI collaboration (human-in-the-loop)
[CONTESTED → mitigated] Because LLM judges carry biases (position, length, self-enhancement), are non-deterministic, and **agree with each other more than with humans** (shared-bias risk), the design mandates:
- **Multi-judge panels** with disagreement → **uncertainty**, not false confidence.
- **Bias controls**: order randomization, length normalization, rubric-anchoring.
- **Human-in-the-loop routing**: low-confidence, high-stakes, or high-disagreement cases route to human (mentor/curator) review; humans are the calibration anchor, never assumed infallible (Research: "human feedback is not gold standard").
- **Provenance-aware scoring**: the assessor evaluates the *human's contribution* (edits, direction, decisions) not just the final text (§1.2, Part 9).

## 6.5 Reliability weighting (the governing rule)
Artifact-holistic evidence enters the score **weighted by its measured reliability** (κ vs human panel, per artifact type × dimension). At launch this weight is deliberately **low**; artifacts serve primarily as **formative feedback** and secondary summative evidence, with the assessment backbone carrying more of the score — exactly the Research Report's recommendation (§Q3). Weight rises *only* when reliability is demonstrated. **[DESIGN CHOICE — the discipline that keeps the score honest.]**

---
---

# PART 7 — BEHAVIORAL INTELLIGENCE

## 7.1 Role (strictly bounded)
[PROVEN/CONTESTED] Behavioral signals are noisy proxies for capability (Research §2.8). Therefore they are **Tier-3**: corroboration, provenance, confidence, and integrity — **never a primary score input.** This boundary is a hard rule.

## 7.2 Signal classes
- **Activity signals:** frequency, consistency, streaks. → feed *engagement/habit* understanding and the Reflection-Habit dimension weakly; primarily product signals, not capability.
- **Learning signals:** improvement trajectories, error-correction, spacing (knowledge-tracing-informed). → inform *confidence* and roadmap pacing (Parts 11–12), and Reflection-Habit.
- **Workflow signals:** evidence that real workflows are being redesigned/adopted (e.g., a shared workflow adopted by peers). → corroborate Workflow Maturity/Collaboration, Tier-3 weight.
- **Provenance/process signals:** edit trajectories, human-vs-AI contribution traces, revision depth. → the attribution term a_e (§4.3) and anti-ghostwriting (Part 9). *This is the most important behavioral class for us*, because it operationalizes the Orchestration Construct.

## 7.3 Confidence calculation
[DESIGN CHOICE] The engine maintains, per dimension, a **confidence** = a function of (quantity of evidence, reliability of sources, recency, and cross-source agreement). Behavioral consistency raises confidence (narrows CI); contradiction lowers it (widens CI). Confidence — not the mean alone — determines whether a score is "provisional" vs "established," and gates level assignment and any external claim. [Built on PROVEN uncertainty quantification.]

---
---

# PART 8 — READINESS SCORE (mathematical framework)

> Notation is design math, not implementation. All quantities are versioned and reproducible (auditability).

## 8.1 Latent representation
[PROVEN, IRT-family] For person *p*, dimension *d*, capability is a latent parameter **θ_{p,d}**. The engine maintains a **posterior distribution** over θ_{p,d} (not a point), summarized by mean **μ_{p,d}** and variance **σ²_{p,d}**. [DESIGN CHOICE] Posterior form is Gaussian-approximate for tractability at scale; heavier models are a Part-15 evolution.

## 8.2 Reliability-weighted Bayesian update
[PROVEN principle; DESIGN CHOICE in binding weight to reliability] For each evidence event *e* mapped to dimension *d* with performance estimate **x_e**, source reliability **r_s**, event confidence **c_e**, attribution **a_e**, and integrity gate **g_e ∈ {0,1}** (Part 9):

- Effective precision of the event: **π_e = g_e · r_s · c_e · a_e · π₀** (π₀ a scale constant).
- Posterior update (precision-weighted): **μ ← (π_prior·μ_prior + π_e·x_e) / (π_prior + π_e)**, **π_posterior = π_prior + π_e** (σ² = 1/π).

Interpretation: **high-quality evidence sharpens and moves the estimate; low-quality evidence barely perturbs it; failed-integrity evidence (g_e=0) does not enter.** No single event dominates — the anti-fragility property (§2.5).

## 8.3 Temporal decay (forgetting/staleness)
[PROVEN, Half-Life Regression / knowledge-tracing insight] Capability and evidence stale, and fields drift. Each evidence event's precision decays with age: **π_e(t) = π_e · exp(−λ_d · Δt)**, with a per-dimension decay rate **λ_d** (fast-moving dimensions decay faster). This both models real forgetting and defends against stale scores / "detector rot" (Research §2.15). [DESIGN CHOICE on PROVEN base.]

## 8.4 Dimension score (reported)
Latent μ_{p,d} is mapped to the reported **0–100 dimension subscore** via a fixed, versioned monotone transform (scaling like DET's), with the **confidence interval** derived from σ²_{p,d}. Reported always *with* its CI (explainability + honesty).

## 8.5 Composite score
[DESIGN CHOICE] The composite is a **role-weighted aggregate** of dimension means with **propagated uncertainty**:
- **Composite_p = Σ_d w_{role,d} · Score_{p,d}** (weights sum to 1),
- Composite CI propagated from dimension variances (accounting for covariance).

**[Critical design stance, from SPACE/DORA]** The composite is a **communication layer, not the object of optimization.** Internally the engine is *multidimensional*; the single number exists for human legibility and must never be the sole basis of a high-stakes decision, precisely because single numbers invite gaming (Research §2.9–2.10). Levels (L1–L5) are assigned from the composite via versioned cut scores **and** gated by confidence (a wide-CI score is not promoted to a higher level until confidence suffices).

## 8.6 Confidence interval (first-class output)
Every score (dimension and composite) is emitted as **(point estimate, confidence interval, confidence tier)**. Downstream surfaces must render uncertainty (PRD/Bible D9/D10). A "provisional" score = wide CI / low confidence tier; an "established" score = narrow CI / high tier. This is how the engine tells the truth about what it does and doesn't yet know.

## 8.7 Missing-data handling
[PROVEN advantage of Bayesian latent models] Missing evidence is *not* imputed or penalized; it simply leaves the relevant posterior closer to its prior with wider CI. A person with little evidence on a dimension has a *low-confidence* (not low) score there, honestly flagged. No fabrication. [DESIGN CHOICE — principled uncertainty over guesswork.]

## 8.8 Cold start
[PROVEN pattern] At t=0: (a) an **informative role/profile-based prior** (from profession, stated experience, tools) seeds each dimension with wide CI; (b) the **ML-calibrated baseline adaptive assessment** provides the first real evidence; (c) the score is explicitly **provisional** (wide CI) and narrows as real-work evidence accrues. No criterion-validity claim is made (Research §Q1). Population priors/norms replace generic priors only once a valid norm sample exists (never fabricated early).

## 8.9 Score updates & snapshots
Every accepted evidence event triggers an update → a **new immutable ReadinessSnapshot** (PRD data law) capturing composite, dimensions, CIs, level, model version, and evidence lineage. **Δreadiness** (North Star) = change in composite mean over a 90-day window, **weighted by verified workflow transformations and their depth** (Bible §14), computed from the snapshot series. Because snapshots are append-only, the North Star, audit, appeals, and drift analysis are all reconstructable from ground truth.

---
---

# PART 9 — ANTI-GAMING SYSTEM (Integrity Layer)

## 9.1 Threat model
Three threats, in priority order: **(T1) faking assessment** (looking up answers, item leakage), **(T2) AI-ghostwriting** (using AI to fake AI-orchestration — the novel, hardest threat, [EMERGING/unsolved]), **(T3) inflation/collusion** (padding trivial transformations, review collusion in W2).

## 9.2 Defenses (layered, mostly invisible)
[PROVEN defenses]
- **Large, ML-generated, rotating item bank + item-exposure control + leak sweeps** (Duolingo/CodeSignal) → defeats most of T1.
- **Suspicion scoring** (CodeSignal-style: similarity, behavioral anomaly, paste/velocity signals) → routes to **human review, not automatic penalty** (fairness).
- **Multidimensional score + trust-tier caps** (§4.2) → no single gameable number/source dominates (DORA lesson).
[DESIGN CHOICE, for T2 — the AI-Foundry-specific defense]
- **Provenance/process capture & attribution scoring** (§1.2, §4.3, §7.2): the engine scores the *human's* contribution using edit trajectories and human-vs-AI traces; a fully AI-produced artifact with no human orchestration evidence scores low on attribution (a_e→0) and thus barely moves the score. This turns ghostwriting into *low-attribution*, not *high-score*.
- **Cross-source consistency checks**: large divergence between assessment (harder to ghostwrite in real time) and artifacts triggers reassessment/flag rather than acceptance.
[Honest limitation] T2 is **mitigated, not solved** (Research §Q5). The engine treats it as a *monitored* risk with a measured false-negative estimate reported to SCORE-OPS, and reserves **light liveness/oral defense for high-stakes moments only** (certification, W2), never the daily loop (protects Bible D5 friction).

## 9.3 Governance
Integrity flags never silently alter a score (auditability); they **quarantine evidence for review** (SCORE-OPS/curation), with the person's appeal path. Corrections are audited (PRD L-B). False-positive rate is itself a monitored fairness metric.

---
---

# PART 10 — SKILL GRAPH INTEGRATION

## 10.1 What the graph is to the engine
[from Bible P7, PRD] The Skill & Workflow Graph is both a **dependency** (it supplies structure and priors to the engine) and a **beneficiary** (the engine feeds it evidence). [PROVEN pattern — LinkedIn: curated + learned.]

## 10.2 Graph → Engine (reads)
- **Competency/skill taxonomy & prerequisite edges** (Part 3) → structures dimensions and roadmap sequencing.
- **Workflow → dimension mappings** → tells the engine which dimensions a given challenge/artifact evidences.
- **Item/rubric calibration priors** → cold-start difficulty and rubric anchors.
- **Population priors/norms** (once valid) → replace generic priors; enable (later, careful) benchmarking.

## 10.3 Engine → Graph (writes)
- **Derived, consented, de-identified evidence outcomes** (which workflows produced which capability gains), item/rubric performance statistics, transformation outcomes. **Never raw artifacts.**
- **[CONTESTED constraint — from Research §Q6–Q7]** Projection to the shared graph passes through the **privacy architecture**: NLP redaction + differential-privacy/aggregation over derived features, gated by consent-(b). Raw confidential artifacts stay in the personal scoring store (deletable); only non-personal derived signals reach the shared graph. **This projection must pass the privacy validation (Part 13) before it is enabled**; if anonymization proves insufficient, the fallback is per-tenant graphs / consent-only contribution (Research §Q6–Q7).

## 10.4 Cold-start seeding
[PROVEN, LinkedIn] Hybrid **expert + founding-power-user curation** seeds the initial per-role workflow library, taxonomy, and rubric anchors, expanded by ML as usage accrues. Seed quality is treated as a **hypothesis validated against outcomes** (Part 13), not ground truth (guards seed bias).

---
---

# PART 11 — RECOMMENDATION ENGINE

## 11.1 Principle
[DESIGN CHOICE mirroring PROVEN CAT] The recommender chooses the next action to **maximize expected value**, defined (per Bible §19 decision formula) as:

**priority(action) ≈ [expected readiness gain] × [moat/graph contribution] × [frequency fit] ÷ [effort]**,

with **expected readiness gain** boosted for dimensions that are (a) low-scoring, (b) **high-uncertainty** (information gain — measuring while teaching), and (c) high role-weight (leverage). This makes every recommendation simultaneously a *learning* action and a *measurement* action (the §2.6 loop).

## 11.2 Inputs & constraints
Inputs: dimension posteriors + CIs, role weights, goals, prerequisite edges (graph), streak/pacing (behavioral), prior attempts. Constraints: sub-15-min unit (Bible D5), prefer bring-your-own-work (Bible P2), avoid frustration/boredom (difficulty calibrated to current θ — flow).

## 11.3 Explainability
Every recommendation carries a **reason** ("targets your lowest, least-certain dimension — Automation — with a challenge on your real workflow"), satisfying the explainability mandate and Bible D8 (one clear next action with a why).

---
---

# PART 12 — ROADMAP GENERATION

## 12.1 From recommendations to a sequenced plan
[DESIGN CHOICE] The roadmap is an ordered, adaptive sequence of recommended actions honoring: **prerequisite edges** (don't teach Automation before Foundations), **goal alignment** (the user's stated goals from onboarding), **level progression** (a path toward the next level's can-do descriptors), and **knowledge-tracing-informed pacing** (spacing/forgetting; revisit decaying dimensions — Part 8.3).

## 12.2 Adaptivity
The roadmap regenerates as the score and its uncertainty change: closing a gap advances the plan; a stalled or decaying dimension resurfaces. The roadmap is a *view over the recommender's ranking*, not a static curriculum. [Consistent with PRD `/roadmap`.]

## 12.3 Transparency
The roadmap shows *why* each item is next (the recommendation reason), and its expected effect on readiness — reinforcing honesty and agency (Bible D10).

---
---

# PART 13 — VALIDATION FRAMEWORK (the standing program)

## 13.1 Philosophy
[PROVEN necessity] Validity is a **program, not a launch property** (Research §2.6, §2.16). The framework accumulates evidence for each **IUA link** (§1.6) over time and continuously reports which links are warranted — which sets the engine's claims and confidence.

## 13.2 The evidence the program gathers
- **Content validity** [launch]: expert review that items/rubrics/dimensions cover the construct. → warrants the *scoring* link.
- **Construct validity** [launch→ongoing]: internal-structure analysis (do the eight dimensions behave coherently and distinctly? factor structure, discriminant validity). → warrants *generalization*.
- **Reliability** [ongoing]: test-retest, internal consistency, **inter-rater κ** for artifacts (the gate on artifact weight, Part 6). → warrants *scoring/generalization*.
- **Attribution validity** [ongoing, AI-Foundry-specific]: does provenance evidence actually separate human from AI contribution? → warrants the *attribution* link (§1.2).
- **Criterion validity** [earned over time]: correlation of scores with **external outcomes** — manager ratings, promotions, independent work-sample performance, enterprise ROI. Requires accumulated outcome data; **not claimed at launch** (Research §Q1). → warrants *extrapolation*; this is the gate to certification (Part 15).
- **Consequential validity & fairness** [from first enterprise use, PROVEN required]: **DIF** on items, **adverse-impact / 4/5ths-rule** monitoring across demographic groups, sensitivity review, and monitoring of real-world consequences of score use (Messick). Unfair items/rubrics are revised/retired.

## 13.3 The Score-Validity Console (operational)
[from PRD DB6; Duolingo AQuAA analog] A standing SCORE-OPS surface monitors: score↔outcome correlations, reliability trends, score distributions and drift, DIF/adverse-impact flags, integrity false-positive rates, and per-source reliability estimates. **This console is the most important operational safeguard in the company** (Bible §3.4).

## 13.4 Local validation (enterprise)
[PROVEN gold standard] For enterprise deployments, support **local validation** — validating the score against that organization's own outcomes — the strongest validity evidence and a key enterprise-trust and fairness mechanism.

---
---

# PART 14 — CONTINUOUS LEARNING LOOP

## 14.1 What the engine learns over time
[DESIGN CHOICE on PROVEN methods] The offline learning pipeline (Part 2.3) continuously:
- **Recalibrates item parameters** as response data accrues (online IRT), replacing ML-predicted difficulty with empirical estimates.
- **Re-estimates each evidence source's reliability r_s** against accumulating criteria — the engine *learns how much to trust each kind of evidence*, and reweights accordingly (Part 4).
- **Retrains rubric/LLM-judge calibration** against refreshed human panels; updates golden rubrics/anchors; monitors judge bias and drift.
- **Detects drift ("detector rot," Research §2.15):** monitors for degradation in model fit across time/cohorts; triggers recalibration or construct review when the field shifts (new tools change what "AI-ready" means).
- **Updates priors/norms** as valid population data accrues.

## 14.2 Versioning & reproducibility (auditability)
Every model parameter set (item bank, rubrics, weights, cut scores, decay rates) is **versioned**. Every snapshot records the model version that produced it, so any historical score is reproducible and any change is attributable. [Mandated by auditability.]

## 14.3 Change governance
Changes to scoring logic, weights, or cut scores are **SCORE-OPS-governed, reviewed, and audited** (Bible P8 precedence; PRD permissions). Material changes that would move users' scores are communicated and, where appropriate, applied forward (snapshots preserve history). No silent score changes.

---
---

# PART 15 — FUTURE EVOLUTION

Sequenced to the Bible's Waves; each item reserved, not built now (Bible §16/C12).

- **W2 — Richer evidence:** tool/integration telemetry as a Tier-2 (potentially Tier-1) source — real AI use in real tools, strengthening authenticity (privacy-gated). Peer/mentor review as calibrated human evidence. Higher artifact weights as κ is proven. **Certification** — issued *only* once criterion validity is demonstrated per role (Part 13; Bible AG3/P8).
- **W3 — Enterprise measurement:** team-readiness rollups (aggregations of individual posteriors with propagated uncertainty), **benchmarking** (internal/external/temporal — absolute for individuals, relative for orgs), transformation/ROI analytics, governance, and **local validation** at scale. Fairness monitoring becomes contractual.
- **W3+ — Agentic & simulation assessment:** measuring orchestration of agents; scenario simulators for high-stakes roles.
- **W4 — Cross-role linking & the standard:** careful cross-role **equating via a common external criterion** (only if defensible, Research §Q4); public benchmarks; a score **API/standard** — the N2 network effect — gated by demonstrated validity and neutrality.
- **Construct evolution:** because "AI-readiness" itself will drift as AI advances, the competency model is designed to be **versioned and periodically re-examined** (Part 14 drift detection feeds Part 3 revision). The engine is built to evolve its own construct — carefully, with validity re-established at each major revision.

---
---

# CROSS-CUTTING GUARANTEES (how the five mandates are met)

- **Explainability.** Every score decomposes to its evidence (**Score DNA**, §4.4, §8), every recommendation and roadmap item carries a reason (Parts 11–12), and uncertainty is always shown (§8.6). No black-box numbers.
- **Auditability.** Immutable append-only snapshots with model versioning and evidence lineage (§8.9, §14.2); system-only score-writes with audited SCORE-OPS corrections (§2.1 L-B); replayable evidence pipeline (§2.3). Any historical score is reconstructable and attributable.
- **Fairness.** Sensitivity review + DIF + adverse-impact monitoring (Parts 5, 13); integrity false-positive rate monitored (Part 9); human-in-the-loop on hard cases (Part 6); local validation (Part 13). Fairness is measured and corrected, not assumed.
- **Enterprise adoption.** Governance and change-control (Part 14), privacy architecture and the two-store split (Part 10, §1.5), local validation (Part 13), and honest bounded claims (§1.3) — the properties enterprises and their auditors require.
- **Worldwide scale.** Stateless, deterministic measurement services; asynchronous, idempotent evidence pipelines; the graph as shared substrate; ML-calibrated item generation for large, rotating banks (Parts 2, 5). Scale is an architectural property, not an afterthought.

---

# SEPARATION OF SCIENCE FROM CHOICE (summary ledger)

| Element | Status |
|---|---|
| Latent-trait/IRT scoring; adaptive testing; EAP | **PROVEN** |
| ML-predicted item difficulty for cold start | **PROVEN** (Duolingo) |
| Reliability-weighted Bayesian evidence fusion | **PROVEN** principle · **DESIGN CHOICE** to bind weight=reliability |
| Rubric + human-anchored LLM-judge artifact scoring | **EMERGING** — usable only with calibration + HITL |
| Behavioral signals as corroboration only | **PROVEN** boundary |
| Multidimensional-internal, composite-as-communication | **PROVEN** lesson (SPACE/DORA) · **DESIGN CHOICE** in application |
| Temporal decay / forgetting | **PROVEN** (HLR/knowledge tracing) · **DESIGN CHOICE** in parameterization |
| The **Orchestration Construct** + attribution scoring | **DESIGN CHOICE** (our answer to the CONTESTED assemblage problem) |
| Provisional-at-launch; content+construct only; role-relative | **PROVEN** constraints (we comply) |
| Anti-ghostwriting via provenance | **DESIGN CHOICE** · underlying threat **EMERGING/unsolved** |
| Privacy two-store split; graph projection gate | **PROVEN** tools · **CONTESTED** sufficiency (must validate) |
| Validity as a standing program; DIF/adverse-impact | **PROVEN** necessity |
| Hybrid human+ML graph seeding | **PROVEN** (LinkedIn) |

---

### End of the Readiness Engine Design Document (v1.0)

**What this document fixes for everything downstream.** It sets the construct (Orchestration), the measurement model (reliability-weighted Bayesian fusion of triangulated, provenance-attributed evidence), the honesty regime (provisional, uncertainty-first, role-relative, no premature credential), the integrity model (multidimensional + attribution + monitored, unsolved ghostwriting risk), the privacy-gated graph coupling, and — above all — the **validity-as-a-standing-program** discipline that keeps the score worthy of being the company's spine. Every claim is tagged for what is known versus chosen, so no future engineer mistakes a design decision for settled science.

**Three preconditions this design still hard-depends on** (carried from the Research Report; must be satisfied by the pre-build studies before the implementation PRD): (1) a **rubric-reliability study** establishing artifact κ per role/type; (2) a **privacy de-identification feasibility** result enabling (or redirecting) graph projection; (3) an **attribution-validity** result showing provenance evidence actually separates human from AI. Until these read positive, the corresponding evidence sources launch at their conservative (low) weights, exactly as specified.

*This EDD is constitutional for the Readiness Engine. It does not modify the Product Bible, PRD Part 1, or the Research Validation Report. The implementation PRD (PRD Part 2) will specify schemas, services, APIs, model cards, and test plans strictly downstream of this design. Awaiting your approval to (a) proceed to PRD Part 2 on this foundation, (b) spec the three pre-build studies in detail, or (c) deepen any single Part into a standalone technical brief (the Measurement Core math and the Anti-Gaming/attribution design are the highest-leverage candidates).*

