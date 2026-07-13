# AI Foundry — Technical Specification & Handover Document

This document serves as the comprehensive handoff and context specification for **AI Foundry**, an AI-Readiness Operating System. It details the system architecture, database schemas, core algorithmic models (Readiness Engine, Skill Graph), BFF API contracts, and implementation states as of the end of Phase 8.1.

---

## 1. System Vision & Architecture

AI Foundry is a professional development platform built to assess, track, and verify a user's competency in collaborating with AI models. The platform enforces the **Assess → Do Real Work → Get Measured → Improve → Prove → Repeat** loop.

### Monorepo Architecture
```mermaid
graph TD
    UserClient([Next.js React Client]) -->|BFF API Routes| NextJS[Next.js Web Server / BFF]
    NextJS -->|Client SDK & RLS RPCs| Supabase[Supabase Database + Auth + Storage]
    NextJS -->|Orchestrated Prompts| Gateway[FastAPI AI Gateway]
    Gateway -->|Contextual Prompts| Gemini[Google Gemini API]
    Supabase -->|outbox_worker.py polls| Engine[FastAPI Readiness Engine]
    Engine -->|Calculates & writes scores| Supabase
```

*   **Next.js Frontend & BFF (`apps/web`)**: Implements user dashboards, assessments, settings, portfolios, and internal ops consoles. Communicates with Supabase for data and FastAPI backends for scoring and AI.
*   **Supabase Backend**: Handles authentication, user files, RLS policies, transactional outbox logging, and trigger-based graph projection.
*   **FastAPI AI Gateway (`apps/ai-gateway`)**: Single access point for LLMs. Orchestrates chat threads, streams responses, applies prompt injection filters, and executes async evaluation jobs.
*   **FastAPI Readiness Engine (`apps/readiness-engine`)**: Python microservice running scoring algorithms. Consumes evidence events and writes immutable readiness snapshots.

---

## 2. Database Schema (PostgreSQL)

The system is organized into decoupled schemas to enforce context isolation.

```
                    ┌─────────────────────────┐
                    │      auth.users         │
                    └───────────┬─────────────┘
                                │
         ┌──────────────────────┼──────────────────────┐
         ▼                      ▼                      ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│ identity.profiles│   │readiness.scores  │   │ learning.roadmaps│
└──────────────────┘   └──────────────────┘   └──────────────────┘
```

### 2.1 Schema: `identity`
*   **`profiles`**: Stores user identity and track options.
    ```sql
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name text,
    handle text UNIQUE,
    profession text CHECK (profession IN ('pm', 'dev', 'mkt')),
    experience_level text,
    created_at timestamptz DEFAULT now()
    ```
*   **`consent_records`**: Append-only user consent records.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    scope text CHECK (scope IN ('telemetry', 'feedback', 'graph')),
    version integer NOT NULL,
    granted boolean NOT NULL,
    created_at timestamptz DEFAULT now()
    ```
    *Trigger Enforced*: `enforce_append_only` trigger blocks any `UPDATE` or `DELETE` operations on this table.

### 2.2 Schema: `learning`
*   **`roadmaps`**: Master roadmaps per user.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now()
    ```
*   **`roadmap_items`**: Unfolding milestones paths.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    roadmap_id uuid REFERENCES learning.roadmaps(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    type text CHECK (type IN ('challenge', 'project')),
    target_id uuid,
    status text CHECK (status IN ('assigned', 'completed', 'skipped')),
    rationale text,
    expected_delta numeric(4,2),
    dimension text,
    sequence_order integer,
    completed_at timestamptz
    ```
*   **`graph_edges`**: The Peer Skill/Workflow Graph transitions.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    from_challenge_id text NOT NULL,
    to_challenge_id text NOT NULL,
    profession text CHECK (profession IN ('pm', 'dev', 'mkt')),
    count integer DEFAULT 1,
    average_delta numeric(4,2) DEFAULT 0.00,
    created_at timestamptz DEFAULT now()
    ```

### 2.3 Schema: `readiness`
*   **`scores`**: Stores current score values. Excludes direct write endpoints.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    composite_score numeric(4,2) NOT NULL,
    confidence_interval_min numeric(4,2) NOT NULL,
    confidence_interval_max numeric(4,2) NOT NULL,
    confidence_tier text CHECK (confidence_tier IN ('provisional', 'established')),
    current_level text CHECK (current_level IN ('L1', 'L2', 'L3', 'L4', 'L5')),
    updated_at timestamptz DEFAULT now()
    ```
*   **`sub_scores`**: Dimension breakdown of readiness scores.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    score_id uuid REFERENCES readiness.scores(id) ON DELETE CASCADE,
    dimension text NOT NULL,
    value numeric(4,2) NOT NULL,
    confidence_interval_min numeric(4,2) NOT NULL,
    confidence_interval_max numeric(4,2) NOT NULL
    ```
*   **`evidence_events`**: Append-only evidence history feeding the engine.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    type text NOT NULL,
    payload jsonb NOT NULL,
    created_at timestamptz DEFAULT now()
    ```
*   **`snapshots`**: Historical snapshots of readiness scores.
    ```sql
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    composite_score numeric(4,2) NOT NULL,
    level text NOT NULL,
    dimension_scores jsonb NOT NULL,
    model_version text NOT NULL,
    lineage jsonb NOT NULL,
    created_at timestamptz DEFAULT now()
    ```
*   **`outbox`**: Transactional outbox log for service integrations.
    ```sql
    id bigserial PRIMARY KEY,
    event_type text NOT NULL,
    payload jsonb NOT NULL,
    processed boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
    ```

---

## 3. Core Algorithms & Mathematical Models

### 3.1 Bayesian Score Update Algorithm (Readiness Engine)
Scores are maintained as Gaussian distributions for each of the 8 capability dimensions (e.g., Coding, Prompting, Optimization). A subscore represents:
$$S_d \sim \mathcal{N}(\mu_d, \sigma^2_d)$$

Upon ingestion of a new `evidence_event` with observed value $x_e$, the engine updates the dimension score using Bayesian inference:
1.  **Attribution Weight ($a_e$)**: Captures the degree of human contribution (as opposed to AI ghostwriting). Calculated using edit distances and time telemetry (details in 3.3). $a_e \in [0, 1]$.
2.  **Evidence Reliability ($r_e$)**: Determined by source type (IRT assessment = 1.0, peer feedback = 0.5, challenge submission = 0.8).
3.  **Observation Variance ($\sigma^2_e$)**:
    $$\sigma^2_e = \frac{1}{r_e \cdot a_e}$$
4.  **Prior Update**:
    $$\sigma^2_{\text{new}} = \left( \frac{1}{\sigma^2_{\text{prior}}} + \frac{1}{\sigma^2_e} \right)^{-1}$$
    $$\mu_{\text{new}} = \sigma^2_{\text{new}} \left( \frac{\mu_{\text{prior}}}{\sigma^2_{\text{prior}}} + \frac{x_e}{\sigma^2_e} \right)$$
5.  **Composite Calibration**:
    $$\text{Composite} = \sum_{d=1}^{8} w_d \cdot \mu_d$$
    where $w_d$ represent track-specific weights (e.g., higher coding weight for Developers).

### 3.2 Temporal Decay
To represent skill degradation and prevent scores from freezing, the engine decays variance exponentially relative to elapsed time $\Delta t$ since the last update:
$$\sigma^2_{\text{decayed}} = \sigma^2 + (1 - e^{-\lambda_d \cdot \Delta t}) \cdot \sigma^2_{\text{max}}$$
where $\lambda_d$ is the decay rate and $\sigma^2_{\text{max}}$ represents the maximum uncertainty threshold (causing the confidence interval to widen when the user is inactive).

### 3.3 Human Attribution Telemetry
During challenge completion in the Workspace, telemetry tracks keystroke intervals, paste actions, and total active time.
*   Let $E_{\text{char}}$ be the total characters modified.
*   Let $C_{\text{paste}}$ be the characters pasted from external sources.
*   Let $T_{\text{task}}$ be the total active time.
*   Attribution coefficient ($a_e$) is calculated as:
    $$a_e = \max\left(0.1, \min\left(1.0, \frac{E_{\text{char}} - C_{\text{paste}}}{E_{\text{char}}} \cdot \log_{10}(T_{\text{task}} + 1)\right)\right)$$
    *If $a_e \approx 0.1$ (suspected total AI ghostwriting), the score update variance $\sigma^2_e$ widens, rendering the evidence ineffective for driving score uplifts.*

### 3.4 Skill Graph Projection Trigger
In PostgreSQL, completing two consecutive roadmap items triggers a graph projection checking consent:

```sql
CREATE OR REPLACE FUNCTION learning.project_graph_edge_trigger()
RETURNS TRIGGER AS $$
DECLARE
  v_consent_granted boolean;
  v_prev_item record;
  v_profession text;
  v_score_delta numeric(4,2);
BEGIN
  -- 1. Verify user's latest 'graph' consent record
  SELECT granted INTO v_consent_granted
  FROM identity.consent_records
  WHERE user_id = NEW.user_id AND scope = 'graph'
  ORDER BY created_at DESC LIMIT 1;

  IF v_consent_granted = true AND NEW.status = 'completed' THEN
    -- Fetch the user's track profession
    SELECT profession INTO v_profession FROM identity.profiles WHERE id = NEW.user_id;
    
    -- Find the immediately preceding completed milestone item
    SELECT * INTO v_prev_item
    FROM learning.roadmap_items
    WHERE user_id = NEW.user_id AND status = 'completed' AND sequence_order < NEW.sequence_order
    ORDER BY sequence_order DESC LIMIT 1;

    IF FOUND THEN
      -- Calculate performance uplift delta
      v_score_delta := COALESCE(NEW.expected_delta, 0.1);

      -- Upsert edge count and average delta in peer transition map
      INSERT INTO learning.graph_edges (from_challenge_id, to_challenge_id, profession, count, average_delta)
      VALUES (v_prev_item.title, NEW.title, v_profession, 1, v_score_delta)
      ON CONFLICT (from_challenge_id, to_challenge_id, profession) 
      DO UPDATE SET 
        count = learning.graph_edges.count + 1,
        average_delta = (learning.graph_edges.average_delta * learning.graph_edges.count + EXCLUDED.average_delta) / (learning.graph_edges.count + 1);
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 4. API Endpoints Reference (BFF)

### 4.1 Search (`GET /api/search?q={query}`)
Queries the challenge database.
*   **Response Format**:
    ```json
    {
      "results": [
        {
          "id": "uuid",
          "title": "Structured Schema Extraction",
          "description": "Extract raw system inputs into validated interfaces...",
          "dimension": "prompting",
          "level": "L3"
        }
      ]
    }
    ```

### 4.2 Recommendations (`GET /api/recommendations`)
*   **Behavior**: Checks graph consent.
    *   If **unconsented**: Exposes standard next-assigned items in `learning.roadmap_items`.
    *   If **consented**: Queries `learning.graph_edges` matching peers in the same profession who transitioned from the user's last completed challenge.
*   **Response Format**:
    ```json
    {
      "consented": true,
      "source": "workflow_graph",
      "recommendations": [
        {
          "title": "System Instruction Delimiter & Jailbreak Guardrail",
          "dimension": "Safety & Guardrails",
          "expected_delta": 0.25,
          "peer_completed_count": 42,
          "rationale": "Completed by 42 peers in your track with an average score increase of +0.25."
        }
      ]
    }
    ```

### 4.3 Psychometric Console (`GET /api/console/validity`)
For `SCORE-OPS` admins.
*   **Response Format**:
    ```json
    {
      "cronbachAlpha": 0.88,
      "pearsonCorrelation": 0.74,
      "adverseImpactRatios": {
        "pm_vs_dev": 0.98,
        "mkt_vs_dev": 1.02
      },
      "outboxStats": {
        "pendingCount": 0,
        "processedCount": 1240,
        "errorRate": 0.00
      },
      "logs": [
        { "id": 1, "event_type": "identity:ConsentGranted", "processed": true, "created_at": "2026-07-11T12:00:00Z" }
      ]
    }
    ```

### 4.4 GDPR Consent Check (`GET /api/me/consent`)
Exposes active scopes to settings views.
*   **Response Format**:
    ```json
    {
      "telemetry": true,
      "feedback": true,
      "graph": false
    }
    ```

---

## 5. Summary of Built Frontend Pages

1.  **`/search`**: A full-text challenge workspace search page displaying track recommendations.
2.  **`/settings`**: A GDPR configuration page with toggles that dynamically load and write versioned `ConsentRecord`s on tab initialization.
3.  **`/internal/score-ops`**: A psychometric operations page plotting construct validity parameters, adverse impact ratios (DEV/PM/MKT), and the real-time event outbox stream.

---

## 6. Verification and Local Tests

### Database Trigger Validation Script
Located at `scratch/test_graph_projection.sql`, this PL/pgSQL block creates isolated test records to check:
1. **CASE A**: Two sequential roadmap items are marked as completed for an unconsented user $\rightarrow$ verification that zero transition edges are generated in `learning.graph_edges`.
2. **CASE B**: Consent is recorded for the user, and subsequent milestone items are completed $\rightarrow$ verification that a transition edge is projected and weighted in the graph.

Run by pasting into the Supabase SQL Editor:
```sql
-- Paste contents of scratch/test_graph_projection.sql and execute.
-- Returns SUCCESS if all checks pass.
```

---

## 7. The Outbox Event Worker (`apps/readiness-engine/outbox_worker.py`)

The Readiness Engine features an event consumer that executes background processing asynchronously:
*   **Polling Loop**: Uses a transactional database polling query with a lock:
    ```sql
    SELECT id, user_id, aggregate, type, payload
    FROM readiness.outbox
    WHERE published = false
    ORDER BY created_at ASC
    LIMIT 5
    FOR UPDATE SKIP LOCKED
    ```
    `FOR UPDATE SKIP LOCKED` prevents multiple running worker instances from processing the same events, achieving safe parallel scaling.
*   **Screening**: Each event runs through the `screen_evidence_event` function inside `integrity.py` to identify anomalous behaviors or telemetry patterns (e.g., extremely rapid keystrokes indicating script-based submission).
*   **Scoring Flow**: The worker inserts the screened event into `readiness.evidence_events`, fetches all historical events for the user in chronological order, retrieves the user's current track profession, and recalculates the scores via `compute_readiness`.
*   **Snapshots**: An upsert updates the user's record in `readiness.scores` (for current state retrieval), while an insert creates a new row in `readiness.snapshots` to maintain an immutable audit timeline of score drift.

---

## 8. The AI Gateway & Coach Orchestration (`apps/ai-gateway/main.py`)

The AI Gateway coordinates interactions with LLMs and provides the following services:
*   **Security Pre-Screening**: All user messages submitted to `/mentor/threads/{thread_id}/messages` are pre-screened using regular expressions for prompt-injection attacks (e.g., `ignore previous instructions`, `bypass`, `system override`). Unsafe prompts trigger a defensive message and skip API processing.
*   **SSE streaming (`text/event-stream`)**: The API uses a FastAPI `StreamingResponse` to push real-time responses to the frontend.
*   **Function Calling**: The gateway registers four specific tools using Gemini's tool definition schema:
    1.  `get_user_readiness_score`: Fetches the current point score, level, and CI.
    2.  `get_weakest_dimensions`: Identifies low-scoring capabilities.
    3.  `get_latest_artifact`: Contextualizes advice using the user's latest solution.
    4.  `suggest_next_challenge`: Suggests a targeted challenge based on score gaps.
*   **System Instructions (Boundaries)**: Configured with strict instruction constraints:
    *   *Coach, do not ghostwrite*: The model must not output complete drop-in code blocks. Instead, it must offer debugging pointers and partial examples to encourage learning.
    *   *No score fabrication*: The model must never invent readiness scores.
*   **Failures & Fallbacks**: If the Gemini API becomes unavailable or token limits are exceeded, a local static knowledge-base (KB) fallback message is served.

---

## 9. Web Application Modules & Alert Pipelines (`apps/web`)

*   **Real-time Alerts via SSE (`/api/notifications/stream`)**: Pushes SSE events (`event: message`) from the database outbox log to the Next.js navigation header. This updates notification badges instantly when backend workers complete challenge evaluations or issue score adjustments.
*   **Subscription Billing Simulator (`/api/billing/checkout` & `/billing/checkout-simulator`)**: Simulates checkout links and redirects. Webhooks located at `/api/webhooks/stripe` update subscription levels dynamically inside `identity.profiles`.
*   **Privacy settings**: Features toggles that write versioned consent entries to `identity.consent_records` on tab initialization.

---

## 10. Directives for Model 2 Iteration (Refining UI & Scoring)

When implementing the next iteration (Model 2), focus on:
1.  **UX Polish**: Enhance page UI styling using refined color palettes, outfit typography, custom-drawn charts for score validation dashboards, and smoother CSS transitions.
2.  **Psychometric Tuning**: If adjusting item response weights, calibrate prior variances ($\sigma^2_e$) inside the Readiness Engine to change how fast user scores adjust to new evidence.
3.  **Graph Expansion**: Connect visual elements in the Workspace directly to recommendation nodes retrieved from `GET /api/recommendations`, ensuring users see clear peer transition statistics.

