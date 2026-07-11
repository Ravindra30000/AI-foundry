# AI Foundry Landing Page Specification

This document provides a highly detailed, build-ready specification for the AI Foundry landing page. It defines the brand guidelines, responsive layouts, exact copywriting, CSS variable bindings, Tailwind class mappings, interactive states, visual mockups, and technical implementation requirements.

---

## 1. Design System & CSS Variable Mapping

The landing page must adhere to the **Brand / Marketing Context (Warm)** as defined in the Brand Design System (`docs/bibles/brand-system.md`). The visual system must feel like a premium, precise, and serious instrument with a human hand on it.

### 1.1 Variable Mapping table

Below is the mapping between the design tokens, CSS variables defined in `globals.css`, and the Tailwind utility classes to use for the landing page:

| Color Role | CSS Variable | Tailwind Utility (v4) | Hex (Light Mode) | Use Case on Landing Page |
|---|---|---|---|---|
| **Primary Background** | `var(--bg-base)` | `bg-bg-base` | `#F2EFE8` (Paper) | Master page background. |
| **Card Surface** | `var(--bg-card)` | `bg-bg-card` | `#FFFFFF` (White) | Content containers, bento cards, pricing blocks. |
| **Panel Surface** | `var(--bg-panel)` | `bg-bg-panel` | `#EAE5D9` | High-contrast sub-sections, dark header areas. |
| **Primary Text** | `var(--text-primary)` | `text-text-primary` | `#14161A` (Deep Ink) | Headings, main paragraph copy, active states. |
| **Secondary Text** | `var(--text-secondary)` | `text-text-secondary` | `#525262` (Ash) | Sub-headings, metadata labels, helper text. |
| **Muted Text** | `var(--text-muted)` | `text-text-muted` | `#8A8A98` | Footnotes, copyright, disabled state text. |
| **Accent Ember** | `var(--accent-ember)` | `bg-accent-ember` / `text-accent-ember` | `#E1562A` | CTA button fills, highlights (1% rule). |
| **Accent Blue** | `var(--accent-blue)` | `bg-accent-blue` / `text-accent-blue` | `#2B5FFF` (Signal) | Sub-navigation highlights, primary links. |
| **Primary Border** | `var(--border-primary)` | `border-border-primary` | `#DBD5C7` | Structural grid lines, card frames, form boundaries. |
| **Secondary Border** | `var(--border-secondary)` | `border-border-secondary` | `#EDE8DF` | Minor separators, inner layout structures. |

### 1.2 Layout Rules & Visual Signature
*   **The 1% Accent Rule:** Exactly **one** Ember accent (`#E1562A`) is permitted per viewport/section. It must represent a critical focus point (like the primary action or a high-importance rating).
*   **Flat Aesthetics:** No drop shadows (`shadow-none`) or complex radial gradients. Hairline borders (`border border-border-primary`) combined with contrast styling represent depth.
*   **Squircles & Corners:** Every button, card, and layout container uses a standard border-radius rule:
    *   Large containers & sections: `rounded-2xl` (16px)
    *   Bento blocks, card containers, & mockups: `rounded-xl` (12px)
    *   Buttons, chips, & badges: `rounded-lg` (8px)
*   **Spacing Rhythm:** Strict 8px spacing rhythm. Spacing values must map directly to increments of `2` or `4` in Tailwind: `gap-2`, `gap-4`, `gap-8`, `p-4`, `p-8`, `py-16`, `px-6`, `my-8`, etc.

---

## 2. Comprehensive Page Layout & Wireframe Scaffold

This section details the HTML structure, responsive classes, exact copy, and interactive behavior for each section of the landing page.

### 2.1 Section 0: Sticky Navigation Bar
*   **Visual Design:** A slim, responsive header fixed to the top of the viewport. It spans full width with a transparent paper background, a structural bottom border, and blurred backdrop filter.
*   **Accessibility:** Use semantic `<header>` and `<nav>` tags. Ensure all text links have high focus contrast.

#### 2.1.1 HTML/JSX Structural Wireframe
```tsx
<header className="sticky top-0 z-50 w-full border-b border-border-primary bg-bg-base/80 backdrop-blur-md transition-all duration-200">
  <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
    
    {/* Left: Brand Logo & Wordmark */}
    <a href="#" className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ember rounded-md" aria-label="AI Foundry Home">
      <div className="relative flex h-8 w-8 items-center justify-center rounded-md bg-text-primary">
        {/* Monogram F Graphic */}
        <span className="font-sans text-lg font-black text-bg-base">F</span>
        {/* Single Ember Accent Pixel (Bottom Left) */}
        <span className="absolute bottom-1 left-1 h-1.5 w-1.5 rounded-sm bg-accent-ember"></span>
      </div>
      <span className="font-sans text-md font-bold tracking-tight text-text-primary">AI FOUNDRY</span>
    </a>

    {/* Center: Desktop Navigation links (hidden on mobile) */}
    <nav className="hidden md:flex items-center gap-8">
      <a href="#how-it-works" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary">How it Works</a>
      <a href="#capabilities" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary">Capabilities</a>
      <a href="#proof" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary">Proof System</a>
      <a href="#pricing" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary">Pricing</a>
    </nav>

    {/* Right: Live Status Badge + CTA Button */}
    <div className="flex items-center gap-4">
      <div className="hidden sm:flex items-center gap-2 rounded-full border border-border-primary bg-bg-surface px-3 py-1 text-[10px] font-bold tracking-wider text-text-secondary font-mono" aria-label="System status">
        <span className="h-2 w-2 rounded-full bg-[#00C2A8] animate-pulse"></span>
        CALIBRATED · LIVE
      </div>
      <a 
        href="/auth/register" 
        className="rounded-lg border border-text-primary px-4 py-2 text-xs font-semibold text-text-primary hover:bg-text-primary/5 transition-all focus-visible:ring-2 focus-visible:ring-accent-ember"
      >
        Assess My Readiness
      </a>
    </div>

  </div>
</header>
```

---

### 2.2 Section 1: Hero (The Crucible)
*   **Visual Design:** Split-pane grid layout. The left column contains clinical, bold marketing copy stacked above a single high-priority conversion card. The right column displays a large browser-mockup of the active **Challenge Workspace** (`SCR-25`).
*   **The 1% Ember Focus:** The primary conversion button is filled with solid Ember orange (`bg-accent-ember`).

#### 2.2.1 Hero Copy Specifications
*   **Subhead Overhead (Mono):** `TRANSFORMATION PLANE v1.0`
*   **Main Headline:** "Prove your AI readiness with real work."
*   **Supporting Paragraph:** "Certificates are easily faked; capability is not. AI Foundry measures your actual performance across 8 core dimensions by placing you in a secure coding, analysis, and execution workspace. The Readiness Engine calibrates your capability curve as you work."
*   **Conversion Badge:** "First Loop is Free" — highlights that the adaptive baseline assessment and first core challenge do not require billing setup.

#### 2.2.2 HTML/JSX Structural Wireframe
```tsx
<section className="relative overflow-hidden bg-bg-base py-16 lg:py-24 border-b border-border-primary">
  <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
    
    {/* Left Column: Headline and CTAs */}
    <div className="lg:col-span-5 flex flex-col items-start text-left">
      <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase mb-4">
        TRANSFORMATION PLANE v1.0
      </span>
      <h1 className="font-sans text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-6xl mb-6">
        Prove your AI readiness with <span className="underline decoration-border-primary decoration-4">real work</span>.
      </h1>
      <p className="font-sans text-base text-text-secondary sm:text-lg mb-8 leading-relaxed">
        Stop collecting generic completion certificates. AI Foundry measures your capability through actual workspace performance, calibrating your score dynamically against professional role benchmarks. The first loop is free.
      </p>

      {/* Action Block */}
      <div className="w-full sm:flex sm:items-center sm:gap-4 mb-6">
        <a 
          href="/auth/register" 
          className="flex w-full items-center justify-center rounded-lg bg-accent-ember px-6 py-3.5 text-sm font-bold text-white hover:bg-accent-ember/90 transition-all text-center sm:w-auto shadow-sm active:scale-98"
        >
          Start First Loop Free
        </a>
        <a 
          href="#proof" 
          className="mt-3 flex w-full items-center justify-center rounded-lg border border-border-primary bg-bg-surface px-6 py-3.5 text-sm font-semibold text-text-primary hover:bg-bg-panel transition-all text-center sm:mt-0 sm:w-auto"
        >
          See Verification Engine
        </a>
      </div>

      {/* Trust Signatures */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border-primary pt-6 w-full">
        <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
          <svg className="h-4 w-4 text-[#00C2A8]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
          No credit card required
        </span>
        <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
          <svg className="h-4 w-4 text-[#00C2A8]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
          Anonymized & GDPR-compliant
        </span>
      </div>
    </div>

    {/* Right Column: High-Fidelity App Mockup Container */}
    <div className="lg:col-span-7 w-full">
      <div className="overflow-hidden rounded-xl border border-border-primary bg-bg-card shadow-sm">
        {/* Browser Top Window Bar */}
        <div className="flex items-center justify-between border-b border-border-primary bg-bg-panel px-4 py-3">
          <div className="flex gap-2">
            <span className="h-3 w-3 rounded-full bg-border-primary"></span>
            <span className="h-3 w-3 rounded-full bg-border-primary"></span>
            <span className="h-3 w-3 rounded-full bg-border-primary"></span>
          </div>
          <div className="rounded bg-bg-base px-12 py-0.5 text-[10px] text-text-secondary font-mono">
            sandbox.aifoundry.com/workspace/challenge-102
          </div>
          <div className="w-8"></div>
        </div>
        {/* Actual Image Slot (Hero Workspace) */}
        <div className="relative aspect-video w-full bg-bg-base p-2">
          <img 
            src="/public/assets/landing/hero-workspace.webp" 
            alt="AI Foundry workspace screenshot showing a text editor and the interactive AI mentor pane" 
            className="h-full w-full object-cover rounded-lg border border-border-primary"
            loading="eager"
          />
        </div>
      </div>
    </div>

  </div>
</section>
```

---

### 2.3 Section 2: The Loop (Process Flow)
*   **Visual Design:** An asymmetric timeline layout explaining the five core stages of the professional loop (Assess → Work → Measure → Improve → Prove).
*   **Key Concept:** Clear representation that the platform is not a linear curriculum but an active operating loop.
*   **Visual Accent:** Use structural lines connecting cards. A stylized inline SVG illustration details the telemetry collection.

#### 2.3.1 HTML/JSX Structural Wireframe
```tsx
<section id="how-it-works" className="bg-bg-panel py-16 lg:py-24 border-b border-border-primary">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    
    <div className="text-center max-w-3xl mx-auto mb-16">
      <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase">THE METHODOLOGY</span>
      <h2 className="font-sans text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl mt-3 mb-4">
        The Continuous Readiness Loop
      </h2>
      <p className="font-sans text-base text-text-secondary leading-relaxed">
        AI Foundry does not issue completion badges for reading slides. Instead, it guides you through an continuous, measurement-driven process.
      </p>
    </div>

    {/* 4-Column Loop Cards */}
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      
      {/* Step 1 */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative">
        <div>
          <span className="font-mono text-xs font-bold text-text-muted block mb-4">STEP 01</span>
          <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Locate the Gaps</h3>
          <p className="font-sans text-sm text-text-secondary leading-relaxed">
            Take a 15-minute adaptive baseline assessment. The testing engine targets your skills dynamically to map your weak dimensions across 8 capability axes.
          </p>
        </div>
        <div className="border-t border-border-secondary pt-4 mt-6">
          <span className="font-mono text-[10px] text-accent-blue font-semibold uppercase">Output: Capability DNA</span>
        </div>
      </div>

      {/* Step 2 */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative">
        <div>
          <span className="font-mono text-xs font-bold text-text-muted block mb-4">STEP 02</span>
          <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Do Real Work</h3>
          <p className="font-sans text-sm text-text-secondary leading-relaxed">
            Execute actual workflow tasks (authoring PRDs, debugging code, drafting campaigns) in our secure workspace sandbox. AI serves as a partner, not a copy-paste generator.
          </p>
        </div>
        <div className="border-t border-border-secondary pt-4 mt-6">
          <span className="font-mono text-[10px] text-accent-blue font-semibold uppercase">Output: Telemetry Event Stream</span>
        </div>
      </div>

      {/* Step 3 */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative">
        <div>
          <span className="font-mono text-xs font-bold text-text-muted block mb-4">STEP 03</span>
          <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Get Calibrated</h3>
          <p className="font-sans text-sm text-text-secondary leading-relaxed">
            The isolated Readiness Engine processes telemetry events (timing, revisions, model prompts) to calculate score mutations and adjust confidence bands.
          </p>
        </div>
        <div className="border-t border-border-secondary pt-4 mt-6">
          {/* 1% Accent Rule for Section 2: Glow Accent inside the Calibration step */}
          <span className="font-mono text-[10px] text-accent-ember font-bold uppercase flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-ember animate-pulse"></span>
            Output: Immutable Snapshot
          </span>
        </div>
      </div>

      {/* Step 4 */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative">
        <div>
          <span className="font-mono text-xs font-bold text-text-muted block mb-4">STEP 04</span>
          <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Build Proof Moats</h3>
          <p className="font-sans text-sm text-text-secondary leading-relaxed">
            Curate completed artifacts directly into a shareable public portfolio. Each submission contains verifiable logs that prove authorship and capability level.
          </p>
        </div>
        <div className="border-t border-border-secondary pt-4 mt-6">
          <span className="font-mono text-[10px] text-accent-blue font-semibold uppercase">Output: Recruiter Verification Token</span>
        </div>
      </div>

    </div>

  </div>
</section>
```

---

### 2.4 Section 3: Core Capability Grid (Bento Box)
*   **Visual Design:** An asymmetric grid (2 columns or 3 columns containing spanning cards). Flat white panels with thin borders.
*   **Grid Content:** Displays structural previews of UI widgets (Dial widget, daily habit list, secure sandbox metrics, public verification stamps).

#### 2.4.1 HTML/JSX Structural Wireframe
```tsx
<section id="capabilities" className="bg-bg-base py-16 lg:py-24 border-b border-border-primary">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    
    <div className="max-w-3xl mb-16">
      <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase">PLATFORM INSTRUMENTS</span>
      <h2 className="font-sans text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl mt-3">
        Built for accurate measurement.
      </h2>
    </div>

    {/* Bento Grid layout */}
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      
      {/* Box 1: Large Centerpiece Score Dial (Spans 2 columns) */}
      <div className="md:col-span-2 flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          <div>
            <h3 className="font-sans text-xl font-bold text-text-primary mb-3">Honest Score Dialing</h3>
            <p className="font-sans text-sm text-text-secondary leading-relaxed mb-4">
              Real capability cannot be reduced to a single score. AI Foundry calculates a confidence interval. The more challenges you complete, the more the uncertainty window shrinks.
            </p>
            <ul className="font-sans text-xs text-text-secondary space-y-2 mt-4">
              <li className="flex items-center gap-2">✓ Confidence interval width maps to score reliability</li>
              <li className="flex items-center gap-2">✓ Outbox logging prevents unauthorized data manipulation</li>
              <li className="flex items-center gap-2">✓ Recalculated purely on telemetry events</li>
            </ul>
          </div>
          {/* Mock Score Dial representation */}
          <div className="flex flex-col items-center justify-center border border-border-secondary bg-bg-panel rounded-lg p-6">
            <span className="font-mono text-xs text-text-muted mb-2 uppercase">CURRENT READINESS CAP</span>
            <div className="relative flex items-center justify-center h-28 w-28 rounded-full border-4 border-border-primary border-t-accent-ember">
              <span className="font-mono text-2xl font-black text-text-primary">67.7%</span>
            </div>
            <span className="font-mono text-xs text-text-secondary mt-3 font-semibold">[CI: 64.2% - 71.2%]</span>
            <span className="font-sans text-[10px] text-text-muted mt-1 uppercase font-bold tracking-wider">Level 4: Leader</span>
          </div>
        </div>
      </div>

      {/* Box 2: Habit Engine */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6">
        <div>
          <h3 className="font-sans text-lg font-bold text-text-primary mb-2">15-Min Habit Missions</h3>
          <p className="font-sans text-sm text-text-secondary leading-relaxed mb-4">
            Daily missions push minor, targeted tasks to keep your workflow execution sharp without cognitive burnout.
          </p>
        </div>
        <div className="rounded-lg border border-border-secondary bg-bg-panel p-4 font-mono text-xs text-text-primary">
          <div className="flex items-center justify-between border-b border-border-secondary pb-2 mb-2">
            <span>Streak: <strong className="text-accent-ember">8 Days</strong></span>
            <span>Level 3</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-text-secondary">
              <input type="checkbox" checked disabled className="accent-accent-blue" />
              <span className="line-through">Evaluate PM prompt vector</span>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" readOnly checked={false} className="accent-accent-blue" />
              <span>Refactor API schema constraints</span>
            </div>
          </div>
        </div>
      </div>

      {/* Box 3: Secure Upload Sandbox */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6">
        <div>
          <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Secure Sandboxing</h3>
          <p className="font-sans text-sm text-text-secondary leading-relaxed mb-4">
            Your telemetry is safe. Uploaded work artifacts are scanned, metadata is scrubbed (EXIF removed), and code is isolated. Private work is never used to train third-party models.
          </p>
        </div>
        <div className="flex items-center justify-between border border-border-secondary bg-bg-panel rounded-lg px-4 py-3 font-mono text-xs">
          <span>Shield Sandbox:</span>
          <span className="text-[#00C2A8] font-bold">SECURE & CALIBRATED</span>
        </div>
      </div>

      {/* Box 4: Public Portfolio Stamp (Spans 2 columns) */}
      <div className="md:col-span-2 flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          <div className="flex flex-col justify-center">
            <h3 className="font-sans text-xl font-bold text-text-primary mb-3">Crypto-Proof Portfolios</h3>
            <p className="font-sans text-sm text-text-secondary leading-relaxed">
              Every score, challenge submission, and review event has a cryptographic signature. Recruiters clicking your shared portfolio links are presented with audit evidence proving that you wrote the code and executed the decisions yourself.
            </p>
          </div>
          {/* Graphic mockup */}
          <div className="border border-border-secondary bg-bg-panel rounded-lg p-5 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-border-secondary pb-2 mb-2">
              <span className="font-bold text-text-primary">FNDRY-8201-VERIFIED</span>
              <span className="h-2 w-2 rounded-full bg-[#00C2A8]"></span>
            </div>
            <div className="space-y-1 text-text-secondary text-[11px]">
              <div>• Origin signature checked</div>
              <div>• Telemetry verification: 99.8% match</div>
              <div>• Plagiarism verification: OK</div>
              <div className="text-accent-blue font-semibold mt-2">• Capability: +4.2 PM Core</div>
            </div>
          </div>
        </div>
      </div>

    </div>

  </div>
</section>
```

---

### 2.5 Section 4: Recruiter Proof Showcase
*   **Visual Design:** Darker panel styling (`bg-bg-panel` or secondary paper tone) with a centered layout focusing on the exact "hiring signal" verified stamps.

#### 2.5.1 Section 4 Copy Specifications
*   **Headline:** "Provide hiring managers with absolute certainty."
*   **Paragraph:** "Resumes are full of claims. AI Foundry provides proof. When you share a verified artifact, recruiters can inspect the actual workflow execution, the prompt sequence you used, and the structured evaluation score."

#### 2.5.2 HTML/JSX Structural Wireframe
```tsx
<section id="proof" className="bg-bg-panel py-16 lg:py-24 border-b border-border-primary">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
      
      {/* Left Pane: Recruiter copy */}
      <div className="lg:col-span-5">
        <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase">THE HIRING SIGNAL</span>
        <h2 className="font-sans text-3xl font-extrabold tracking-tight text-text-primary mt-3 mb-6">
          Provide hiring managers with absolute certainty.
        </h2>
        <p className="font-sans text-base text-text-secondary leading-relaxed mb-6">
          Employers are tired of sorting through padded resumes and certificates of attendance. AI Foundry lets you share a link that displays the actual work you completed inside the sandbox, validated by our scoring engine.
        </p>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-text-primary text-bg-base font-bold text-xs">1</span>
            <p className="font-sans text-sm text-text-secondary"><strong className="text-text-primary">Source Code Origin:</strong> Key stroke and interaction timing telemetry confirm human origin, preventing copy-paste script injections.</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-text-primary text-bg-base font-bold text-xs">2</span>
            <p className="font-sans text-sm text-text-secondary"><strong className="text-text-primary">Action Logs:</strong> Managers inspect the prompt paths and workflow patterns that led to the final output, evaluating your strategic approach.</p>
          </div>
        </div>
      </div>

      {/* Right Pane: Large interactive verification stamp card */}
      <div className="lg:col-span-7">
        <div className="rounded-xl border border-border-primary bg-bg-card p-6 sm:p-8 font-mono text-xs text-text-primary">
          <div className="flex items-center justify-between border-b border-border-primary pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 rounded-full bg-[#00C2A8]"></div>
              <span className="font-bold tracking-wide">VERIFIED ARTIFACT CERTIFICATION</span>
            </div>
            <span className="text-text-muted">ID: 88A-92F</span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
            <div className="space-y-2 border-r border-border-secondary pr-4">
              <span className="text-text-secondary block">CANDIDATE</span>
              <span className="text-sm font-bold text-text-primary">ravindra30000</span>
              <span className="text-[10px] text-text-muted block mt-1">CALIBRATED ON 2026-07-10</span>
            </div>
            <div className="space-y-2 pl-0 sm:pl-4">
              <span className="text-text-secondary block">CHALLENGE CAPABILITY</span>
              <span className="text-sm font-bold text-text-primary">AI PM: PRD Refactoring</span>
              <span className="text-accent-blue font-bold block mt-1">Score Delta: +5.4 PM Core</span>
            </div>
          </div>

          {/* Verification checks list */}
          <div className="rounded-lg border border-border-primary bg-bg-panel p-4 space-y-2 mb-6">
            <div className="flex items-center justify-between">
              <span>✓ Telemetry Plagiarism check:</span>
              <span className="text-[#00C2A8] font-bold">PASSED</span>
            </div>
            <div className="flex items-center justify-between">
              <span>✓ LLM Generation Isolation check:</span>
              <span className="text-[#00C2A8] font-bold">PASSED</span>
            </div>
            <div className="flex items-center justify-between">
              <span>✓ Key interaction telemetry validation:</span>
              <span className="text-[#00C2A8] font-bold">VALID</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <a 
              href="/p/ravindra30000/verify/88a" 
              className="w-full sm:w-auto text-center rounded-lg bg-text-primary px-5 py-3 text-xs font-bold text-bg-base hover:bg-text-primary/95 transition-all"
            >
              Verify Cryptographic Signature
            </a>
            <a 
              href="/p/ravindra30000" 
              className="w-full sm:w-auto text-center rounded-lg border border-border-primary bg-bg-surface px-5 py-3 text-xs font-semibold text-text-primary hover:bg-bg-panel transition-all"
            >
              View Full Portfolio
            </a>
          </div>
        </div>
      </div>

    </div>
  </div>
</section>
```

---

### 2.6 Section 5: The Pricing & Privacy Consent Gate
*   **Visual Design:** Side-by-side card grid structure comparing the transparent free activation and premium hosting, integrated with copy showing user data sovereignty.
*   **Pricing Copy:**
    *   **The First Loop is Free:** `$0` (Forever). Includes: 1 Adaptive Baseline Assessment, 1 Core Challenge Workspace Session, Calibrated Score Reveal, and 8D Roadmap Initialization.
    *   **Pro Member Plan:** `$29 / month`. Includes: Unlimited workspace sessions, custom workflow creation (BYOW), live score updates, advanced AI coaching reviews, and cryptographic public portfolio verification.
*   **Privacy Copy:** "You own the Graph. Fail-closed privacy."
    *   Explain that telemetry is default-OFF for external skill graph propagation. Highlighting that users have full self-serve data portability (DSAR data exports and immediate deletion options).

#### 2.6.1 HTML/JSX Structural Wireframe
```tsx
<section id="pricing" className="bg-bg-base py-16 lg:py-24 border-b border-border-primary">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    
    <div className="text-center max-w-3xl mx-auto mb-16">
      <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase">PRICING & PRIVACY</span>
      <h2 className="font-sans text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl mt-3 mb-4">
        Transparent Pricing. Total Consent.
      </h2>
      <p className="font-sans text-base text-text-secondary leading-relaxed">
        We do not paywall your first loop, and we never sell your capability data. You gate your own telemetry.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-stretch">
      
      {/* Free Plan Card */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-8">
        <div>
          <span className="font-mono text-xs font-bold text-text-secondary uppercase">FREE LAUNCH</span>
          <h3 className="font-sans text-2xl font-bold text-text-primary mt-2">First Loop Free</h3>
          <div className="my-6">
            <span className="font-mono text-4xl font-black text-text-primary">$0</span>
            <span className="text-text-secondary text-sm"> / forever</span>
          </div>
          <p className="font-sans text-sm text-text-secondary mb-6 leading-relaxed">
            Test the engine without any commitment. Map your baseline skill curve.
          </p>
          <ul className="font-sans text-xs text-text-secondary space-y-3 border-t border-border-secondary pt-6">
            <li className="flex items-center gap-2">✓ 1 Adaptive Baseline Assessment</li>
            <li className="flex items-center gap-2">✓ 1 Challenge Workspace Session</li>
            <li className="flex items-center gap-2">✓ Dynamic 8D Roadmap Generation</li>
            <li className="flex items-center gap-2">✓ Initial calibrated score level</li>
          </ul>
        </div>
        <a 
          href="/auth/register" 
          className="mt-8 block w-full text-center rounded-lg border border-text-primary py-3 text-xs font-bold text-text-primary hover:bg-text-primary/5 transition-all"
        >
          Activate Baseline
        </a>
      </div>

      {/* Pro Plan Card (With 1% Section Accent) */}
      <div className="flex flex-col justify-between rounded-xl border-2 border-accent-ember bg-bg-card p-8 relative">
        <div className="absolute -top-3 right-6 rounded-full bg-accent-ember px-3 py-0.5 text-[9px] font-bold text-white uppercase font-mono tracking-wider">
          Recommended
        </div>
        <div>
          <span className="font-mono text-xs font-bold text-accent-ember uppercase">PROFESSIONAL</span>
          <h3 className="font-sans text-2xl font-bold text-text-primary mt-2">Pro Member</h3>
          <div className="my-6">
            <span className="font-mono text-4xl font-black text-text-primary">$29</span>
            <span className="text-text-secondary text-sm"> / month</span>
          </div>
          <p className="font-sans text-sm text-text-secondary mb-6 leading-relaxed">
            For builders mapping capability metrics to professional career growth.
          </p>
          <ul className="font-sans text-xs text-text-secondary space-y-3 border-t border-border-secondary pt-6">
            <li className="flex items-center gap-2">✓ Unlimited challenge workspace access</li>
            <li className="flex items-center gap-2">✓ Custom workflows builder (BYOW)</li>
            <li className="flex items-center gap-2">✓ Cryptographic portfolio verification</li>
            <li className="flex items-center gap-2">✓ Interactive mentor coaching sessions</li>
            <li className="flex items-center gap-2">✓ Daily missions & streak tracking</li>
          </ul>
        </div>
        <a 
          href="/auth/register?plan=pro" 
          className="mt-8 block w-full text-center rounded-lg bg-accent-ember py-3 text-xs font-bold text-white hover:bg-accent-ember/90 transition-all shadow-sm"
        >
          Subscribe to Pro
        </a>
      </div>

      {/* Consent & Privacy Card */}
      <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-panel p-8">
        <div>
          <span className="font-mono text-xs font-bold text-text-secondary uppercase">PRIVACY SYSTEM</span>
          <h3 className="font-sans text-xl font-bold text-text-primary mt-2">Fail-Closed Consent</h3>
          <p className="font-sans text-sm text-text-secondary leading-relaxed mt-4 mb-6">
            We operate under strict privacy constraints. Your scores and submissions are private by default. Sharing to recruiters or projecting capability signals to the skill graph requires active optional consent.
          </p>
          <div className="rounded-lg border border-border-primary bg-bg-card p-4 font-mono text-[11px] text-text-secondary space-y-2">
            <div className="flex items-center justify-between">
              <span>Required Platform data:</span>
              <span className="text-text-primary font-bold">ENABLED</span>
            </div>
            <div className="flex items-center justify-between">
              <span>External Skill Graph projection:</span>
              <span className="text-accent-ember font-bold">DISABLED (OFF)</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Recruiter visibility:</span>
              <span className="text-text-muted">MUTED</span>
            </div>
          </div>
        </div>
        <div className="mt-8 space-y-2">
          <p className="font-sans text-[11px] text-text-muted leading-tight">
            Users have self-serve options to trigger DSAR data exports or delete their records within the privacy settings.
          </p>
        </div>
      </div>

    </div>

  </div>
</section>
```

---

### 2.7 Section 6: Bottom Call to Action
*   **Visual Design:** A deep graphite card (`#131519` background) spanning full width with a single Ember orange glowing CTA button to drive users directly to onboarding.

#### 2.7.1 HTML/JSX Structural Wireframe
```tsx
<section className="bg-bg-base py-16 px-4 sm:px-6 lg:px-8 border-b border-border-primary">
  <div className="mx-auto max-w-5xl rounded-2xl border border-border-primary bg-text-primary p-8 sm:p-12 text-center relative overflow-hidden">
    
    {/* Minimal decorative element: Glowing Amber spark pixel */}
    <div className="absolute top-4 left-4 h-2 w-2 rounded-sm bg-accent-ember"></div>
    
    <span className="font-mono text-xs font-bold tracking-wider text-bg-base/70 uppercase">IGNITE CAPABILITY</span>
    <h2 className="font-sans text-3xl font-extrabold tracking-tight text-bg-base sm:text-4xl mt-3 mb-4">
      Ready to forge your AI readiness?
    </h2>
    <p className="font-sans text-base text-bg-base/80 max-w-xl mx-auto mb-8 leading-relaxed">
      Ditch certificates of completion. Take the adaptive baseline, do real sandbox work, and get measured honestly by the Bayesian scoring engine.
    </p>
    <a 
      href="/auth/register" 
      className="inline-block rounded-lg bg-accent-ember px-8 py-4 text-sm font-bold text-white hover:bg-accent-ember/90 transition-all shadow-sm active:scale-98"
    >
      Start Your First Loop
    </a>
  </div>
</section>
```

---

### 2.8 Section 7: Footer
*   **Visual Design:** Clear, modular link columns with high-contrast text and a small system status indicator at the bottom.

#### 2.8.1 HTML/JSX Structural Wireframe
```tsx
<footer className="bg-bg-panel py-12 px-4 sm:px-6 lg:px-8 border-t border-border-primary">
  <div className="mx-auto max-w-7xl grid grid-cols-2 gap-8 md:grid-cols-4 lg:px-8">
    
    {/* Column 1: Product */}
    <div className="space-y-4">
      <h4 className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">Product</h4>
      <ul className="space-y-2 text-xs font-medium text-text-secondary">
        <li><a href="#how-it-works" className="hover:text-text-primary">How it Works</a></li>
        <li><a href="#capabilities" className="hover:text-text-primary">Capabilities</a></li>
        <li><a href="#pricing" className="hover:text-text-primary">Pricing Model</a></li>
        <li><a href="/catalog" className="hover:text-text-primary">Challenge Catalog</a></li>
      </ul>
    </div>

    {/* Column 2: System Architecture */}
    <div className="space-y-4">
      <h4 className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">Methodology</h4>
      <ul className="space-y-2 text-xs font-medium text-text-secondary">
        <li><a href="/docs/readiness-engine" className="hover:text-text-primary">Readiness Engine</a></li>
        <li><a href="/docs/sandbox" className="hover:text-text-primary">Sandbox Isolation</a></li>
        <li><a href="/docs/verify" className="hover:text-text-primary">Cryptographic Proof</a></li>
        <li><a href="/docs/gdpr" className="hover:text-text-primary">DSAR & Data sovereignty</a></li>
      </ul>
    </div>

    {/* Column 3: Legal & Security */}
    <div className="space-y-4">
      <h4 className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">Compliance</h4>
      <ul className="space-y-2 text-xs font-medium text-text-secondary">
        <li><a href="/privacy" className="hover:text-text-primary">Privacy Policy</a></li>
        <li><a href="/terms" className="hover:text-text-primary">Terms of Service</a></li>
        <li><a href="/audit" className="hover:text-text-primary">System Audit Log</a></li>
        <li><a href="/consent-ledger" className="hover:text-text-primary">Consent Ledger</a></li>
      </ul>
    </div>

    {/* Column 4: System Calibration State */}
    <div className="space-y-4 flex flex-col justify-between">
      <div>
        <h4 className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">System State</h4>
        <div className="mt-3 flex items-center gap-2 rounded border border-border-primary bg-bg-base px-3 py-1.5 text-[10px] font-mono font-bold tracking-wider text-text-secondary max-w-fit">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00C2A8]"></span>
          ENGINE STATUS: OK
        </div>
      </div>
      <span className="font-mono text-[10px] text-text-muted block">
        v1.0.42-Production
      </span>
    </div>

  </div>

  <div className="mx-auto max-w-7xl mt-12 border-t border-border-secondary pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-text-muted">
    <span>© 2026 AI Foundry. All rights reserved.</span>
    <span className="mt-2 sm:mt-0">Designed for raw professional work, calibrated in the forge.</span>
  </div>
</footer>
```

---

## 3. SEO & Conversion Optimizations

### 3.1 Metadata Configuration
To maximize discoverability and load performance, the landing page is designed to support Next.js App Router metadata structure. Provide these keys directly in `apps/web/src/app/page.tsx`:

```typescript
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Foundry — Prove Your AI Readiness With Real Work',
  description: 'Ditch multiple-choice certifications. AI Foundry is an operating system for learning and applying AI. Complete real-world work challenges and get measured by the Bayesian Readiness Engine.',
  openGraph: {
    title: 'AI Foundry — Prove Your AI Readiness With Real Work',
    description: 'Dynamic sandbox challenges and Bayesian skill calibration for modern professionals.',
    url: 'https://aifoundry.com',
    siteName: 'AI Foundry',
    images: [
      {
        url: '/assets/landing/og-card.png',
        width: 1200,
        height: 630,
        alt: 'AI Foundry wordmark on a warm Paper background with a single Ember orange spark pixel',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
};
```

### 3.2 Key Conversion Invariants
When implementing form hooks, analytics triggers, or navigation redirects:
1.  **Invariant #9 (First Loop is Free):** Ensure the primary signup flows route directly to `/auth/register` and default to the free baseline assessment. Under no circumstances should credit card modals block onboarding.
2.  **Invariant #10 (Privacy First):** No PII (such as email addresses, user names, or phone numbers) may be included in the client-side event logging tools.
3.  **Strict Performance Bounds:**
    *   No external custom web-fonts other than localized `Geist` and `JetBrains Mono` imports.
    *   Use CSS transitions (`transition-all duration-200`) instead of complex script libraries.

---

## 4. Visual Asset & Image Shopping List

### 4.1 Mockup Screenshot Shot-List
The marketing page displays high-fidelity mockups of real app views. Capture these screens inside the sandbox workspace environment.

| Screenshot ID | Source Screen / App View | Required Details | Target Location in Project |
|---|---|---|---|
| `hero_workspace_mockup` | Workspace Screen (`SCR-25`) | A clean layout with a markdown file editor showing structured PM metrics, a side-panel containing the AI Review Audit with strengths/weaknesses, and the composite Score readout (`67.7 [L4 Leader]`) visible in the header. | `/public/assets/landing/hero-workspace.webp` |
| `score_dial_widget` | Readiness Dashboard (`SCR-19`) | The composite Readiness score speedometer dial showing the confidence interval band (`64.2 - 71.2`) and Sparkline trajectory line. | `/public/assets/landing/score-dial.webp` |
| `public_portfolio_card` | Public Portfolio (`SCR-09`) | Verification stamp container with the green 'VERIFIED' badge, cryptographic hash token, and verification detail bullets. | `/public/assets/landing/portfolio-verify.webp` |

### 4.2 Concept Vectors & Icons
Load these inline inside the code to ensure sharp render scales.

| Asset ID | Design Visual | Visual Specs | Target Location in Project |
|---|---|---|---|
| `engine_loop_diagram` | The Loop: Circular lifecycle layout representing the assess → work → measure → prove stages. | Slate backgrounds (`#1C2333`), Signal Blue connections, exactly one glowing Ember node representing 'Calibrate'. | `/public/assets/landing/loop-diagram.svg` |
| `consent_toggle_graphic` | A mockup of the Privacy Dashboard consent toggle. | Off-state grey background, sliding handle, and a warning note: "Graph Projection Disabled (Fail-Closed)". | `/public/assets/landing/consent-toggle.svg` |

### 4.3 Ambient / Context Imagery
For supporting visual depth. Do not use generic office photography or cartoon graphics.

| Image Description | Visual Tone | Unsplash Query | Target Location in Project |
|---|---|---|---|
| Abstract geometric concrete architectural structures | Transformation, precision structure, materials being forged. | "brutalist architecture minimal shadows" | `/public/assets/landing/hero-bg.jpg` |
| Close-up details of glowing industrial forge | Raw energy, calibration under stress. | "molten metal glow contrast" | `/public/assets/landing/forge-detail.jpg` |
