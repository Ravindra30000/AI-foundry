# AI Foundry — AI Readiness Operating System

AI Foundry is a professional **AI-Readiness Operating System** designed to assess, track, and prove professional competency in collaborating with AI. Rather than being a course platform or a standard chatbot, AI Foundry closes the loop of: **Assess → Do Real Work → Get Measured → Improve → Prove → Repeat**.

This repository contains the complete monorepo for the AI Foundry platform.

---

## 🌟 The Core Vision: The Loop

1. **Assess**: Users begin with an adaptive baseline assessment (psychometrically calibrated using Item Response Theory) to establish their initial AI Readiness score across 8 dimensions.
2. **Do Real Work**: Users complete context-rich workflow challenges (e.g., Prompt Engineering, Code Transformation, Data Pipelines) using their own real-world artifacts.
3. **Get Measured**: A rubric-grounded AI Reviewer analyzes submissions, capturing human-vs-AI process telemetry to calculate attribution and update the Readiness Score.
4. **Improve**: The AI Mentor acts as an interactive coach (not a ghostwriter) that guides users through step-by-step optimization roadmaps.
5. **Prove**: Users curate their completed workflow evidence into a shareable Portfolio with verification links for recruiters.

---

## 🏗️ Technical Stack & Architecture

AI Foundry is built using a modern, scalable, service-oriented architecture:

```mermaid
graph TD
    User([User Client]) -->|Next.js App / BFF| WebApp[Next.js Frontend]
    WebApp -->|Authentication & DB RPC| Supabase[Supabase DB / Auth / Storage]
    WebApp -->|AI Orchestration| Gateway[FastAPI AI Gateway]
    Gateway -->|LLM Prompts & RAG| Gemini[Google Gemini API]
    Supabase -->|Database Triggers / Outbox| Engine[FastAPI Readiness Engine]
    Engine -->|Bayesian Score Updates| Supabase
```

*   **Frontend & BFF**: Next.js (TypeScript) + Tailwind CSS (where applicable) / Vanilla CSS primitives.
*   **Database & Core Backend**: Supabase (PostgreSQL, Auth, RLS Policies, triggers, Storage, Realtime, and `pgvector`).
*   **AI Gateway**: Python / FastAPI orchestration service handling model routing, prompt grounding, context management, safety filters, and response streaming.
*   **Readiness Engine**: Isolated Python / FastAPI service running Bayesian scoring algorithms, confidence interval calculations, and psychometric validation.

---

## 🔑 Key Features Implemented

*   **GDPR Privacy & Consent Dashboard**: Versioned, append-only consent recording that gates telemetry projection.
*   **Adaptive Baseline Assessment**: Computer Adaptive Testing serving scenarios matching the user's profession (PM, Dev, Marketer).
*   **Personalized Roadmap**: Goal-driven unfolding milestones path recommending actions based on weak capability zones.
*   **Interactive Challenge Workspace**: Document-centric editor with an inline AI Mentor, Prompt Optimizer, and async Reviewer.
*   **Proof Portfolio**: Private showcase builder and public verification route (`/p/[handle]`) for credential verification.
*   **Community Pods**: Privacy-safe, artifact-anchored feed for sharing proof and peer reviews.
*   **Consented Skill/Workflow Graph**: Database triggers that project successful workflow paths into a global transition graph only when user consent is granted.
*   **Psychometric Validity Console**: Real-time admin dashboard (/internal/score-ops) monitoring Cronbach's Alpha, adverse impact ratios (DIF), and transactional outbox health logs.

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have the following installed:
*   Node.js (v18+)
*   Python (v3.10+)
*   Supabase CLI (optional, for local development)

### 2. Environment Setup

#### Next.js App (`apps/web/.env`)
Create a `.env` file inside `apps/web/` and populate:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

#### AI Gateway Service (`apps/ai-gateway/.env`)
Create a `.env` file inside `apps/ai-gateway/` and populate:
```env
DATABASE_URL=your-supabase-postgres-connection-string
GEMINI_API_KEY=your-gemini-api-key
SERVICE_SECRET=your-shared-secret-key
```

#### Readiness Engine Service (`apps/readiness-engine/.env`)
Create a `.env` file inside `apps/readiness-engine/` and populate:
```env
DATABASE_URL=your-supabase-postgres-connection-string
SERVICE_SECRET=your-shared-secret-key
```

---

## 🛠️ Running the Application

### 1. Install Workspace Dependencies
From the root of the monorepo, install Node.js dependencies:
```bash
npm install
```

### 2. Start the Development Server
Run the Next.js frontend local development server:
```bash
npm run dev
```
The application will be accessible at [http://localhost:3000](http://localhost:3000).

### 3. Start Python Backend Services
Start the AI Gateway and Readiness Engine servers locally:

```bash
# In apps/ai-gateway:
uvicorn main:app --port 8001 --reload

# In apps/readiness-engine:
uvicorn main:app --port 8000 --reload
```

---

## 🧪 Testing & Verification

### Running Frontend Validation
Validate Next.js compilation, type-checks, and builds:
```bash
npm run build
```

### Running Trigger Integration Tests
We have created an integration test script at `scratch/test_graph_projection.sql` to verify database trigger behaviors (verifying that workflow paths are only projected to the graph when active consent is granted).

You can run this query using the **Supabase Dashboard SQL Editor**:
1. Copy the contents of `scratch/test_graph_projection.sql`.
2. Paste it into your Supabase SQL Editor and click **Run**.
3. It will output `Success` if all consent-gated constraints pass.
