import React from "react"
import { notFound } from "next/navigation"

interface DocContent {
  title: string
  subtitle: string
  intro: string
  sections: {
    title: string
    content: React.ReactNode
  }[]
}

const docRegistry: Record<string, DocContent> = {
  "how-it-works": {
    title: "The Performance Loop",
    subtitle: "How AI Foundry measures and improves capability through real-world work.",
    intro: "Instead of multiple-choice questions or certificates of attendance, AI Foundry uses an evidence-centered assessment loop to build a calibrated profile of your actual skills.",
    sections: [
      {
        title: "1. The Three-Phase Cycle",
        content: (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#333]">
              The core engine of AI Foundry operates on a simple, repeating cycle:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
              <div className="bg-[#EFECE6]/50 border border-[#E6E4DD] rounded-lg p-5">
                <span className="font-mono text-xs font-bold text-[#E1562A] block mb-2">01 / ASSESS</span>
                <h4 className="text-sm font-bold mb-2">Adaptive Baseline</h4>
                <p className="text-xs text-[#555] leading-relaxed">
                  Establish your initial profile across 8 dimensions. The engine adjusts question difficulty dynamically to locate your baseline skill level in under 15 minutes.
                </p>
              </div>
              <div className="bg-[#EFECE6]/50 border border-[#E6E4DD] rounded-lg p-5">
                <span className="font-mono text-xs font-bold text-[#E1562A] block mb-2">02 / PRACTICE</span>
                <h4 className="text-sm font-bold mb-2">Sandbox Work</h4>
                <p className="text-xs text-[#555] leading-relaxed">
                  Perform real tasks in an isolated web editor and terminal environment. Write actual code, compile strategies, edit PRDs, and test systems on real APIs.
                </p>
              </div>
              <div className="bg-[#EFECE6]/50 border border-[#E6E4DD] rounded-lg p-5">
                <span className="font-mono text-xs font-bold text-[#E1562A] block mb-2">03 / CALIBRATE</span>
                <h4 className="text-sm font-bold mb-2">Bayesian Score</h4>
                <p className="text-xs text-[#555] leading-relaxed">
                  The engine calibrates your performance telemetry against rater models, updates your skill score with a precision-weight, and recommends your next optimal workflow.
                </p>
              </div>
            </div>
          </div>
        ),
      },
      {
        title: "2. The 'First Loop is Free' Guarantee",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            We believe you should never pay to find out where you stand. Your first complete loop—including the baseline adaptive assessment, your initial readiness score card, and your first workspace project challenge—is 100% free, with no credit card required. Subscription gates only apply if you decide to unlock advanced professional track roadmaps.
          </p>
        ),
      },
    ],
  },
  "capabilities": {
    title: "Role-Specific Capabilities",
    subtitle: "The 8 competency dimensions calibrated across Engineering, Product, and Marketing.",
    intro: "AI readiness is not a single generic number. We measure 8 core dimensions, weighting their contribution dynamically based on your professional role track.",
    sections: [
      {
        title: "The 8-Dimension Framework",
        content: (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
            {[
              { name: "Foundations", desc: "Understanding AI limitations, choosing optimal models, and knowing basic failure patterns." },
              { name: "Prompting & Direction", desc: "Eliciting high-fidelity outcomes through context mapping, structured rules, and outputs critique." },
              { name: "Workflow Maturity", desc: "Redesigning real professional workflows around AI instead of just wrapping legacy tasks." },
              { name: "Automation & Leverage", desc: "Building compounding systems (chained prompts, custom scripts, APIs) to amplify scale." },
              { name: "Judgment & Decision", desc: "Knowing when to verify, when to trust, and when to completely bypass AI co-generation." },
              { name: "Ethics & Governance", desc: "Enforcing data privacy, avoiding IP leaks, and maintaining licensing compliance." },
              { name: "Collaboration & Diffusion", desc: "Sharing workflow telemetry, mentoring team members, and designing group prompts." },
              { name: "Reflection & Habit", desc: "Continuous model updating, keeping current with developer cycles, and logging metrics." }
            ].map((d, i) => (
              <div key={d.name} className="border border-[#E6E4DD] rounded-lg p-4 bg-white/50">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-[10px] bg-[#EFECE6] px-1.5 py-0.5 rounded text-[#8A8880]">D{i+1}</span>
                  <h4 className="text-xs font-bold text-[#14161A]">{d.name}</h4>
                </div>
                <p className="text-xs text-[#555] leading-relaxed">{d.desc}</p>
              </div>
            ))}
          </div>
        ),
      },
      {
        title: "Role Weight Profiles",
        content: (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#333]">
              Your score is calibrated based on your selected profession:
            </p>
            <ul className="list-disc pl-5 text-xs text-[#333] space-y-2 leading-relaxed">
              <li><strong>Software Engineer:</strong> Heavy weights on <em>Automation & Leverage</em>, <em>Foundations</em>, and <em>Judgment</em> (vulnerability scans, code correctness).</li>
              <li><strong>Product Manager:</strong> Heavy weights on <em>Workflow Maturity</em>, <em>Judgment & Decision-Making</em>, and <em>Prompting & Direction</em>.</li>
              <li><strong>Marketer:</strong> Heavy weights on <em>Prompting & Direction</em>, <em>Collaboration & Diffusion</em>, and <em>Workflow Maturity</em>.</li>
            </ul>
          </div>
        ),
      },
    ],
  },
  "pricing": {
    title: "Pricing Philosophy",
    subtitle: "Transparent tiers. No artificial restrictions on your own data.",
    intro: "We charge for tutoring depth and advanced roadmap analytics, not to lock your score or sell certificates. The first loop is always free.",
    sections: [
      {
        title: "Plan Tiers",
        content: (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
            <div className="border border-[#E6E4DD] rounded-lg p-5 bg-white/40 flex flex-col">
              <h4 className="font-mono text-xs font-bold text-[#8A8880]">FREE</h4>
              <span className="text-2xl font-bold mt-2">$0</span>
              <p className="text-xs text-[#555] mt-2 leading-relaxed flex-1">
                Baseline calibration, initial score card, first project challenge, and access to private portfolio publishing.
              </p>
            </div>
            <div className="border border-[#E1562A]/30 bg-[#E1562A]/5 rounded-lg p-5 flex flex-col relative overflow-hidden">
              <div className="absolute top-2 right-2 bg-[#E1562A] text-white font-mono text-[8px] font-bold px-1.5 py-0.5 rounded">POPULAR</div>
              <h4 className="font-mono text-xs font-bold text-[#E1562A]">PRO</h4>
              <span className="text-2xl font-bold mt-2">$29<span className="text-xs font-normal">/mo</span></span>
              <p className="text-xs text-[#333] mt-2 leading-relaxed flex-1">
                Personalized roadmap, AI mentor suggestions, all catalog challenges, unlimited portfolio artifact hosting, and verified credential tags.
              </p>
            </div>
            <div className="border border-[#E6E4DD] rounded-lg p-5 bg-white/40 flex flex-col">
              <h4 className="font-mono text-xs font-bold text-[#8A8880]">PRO PLUS</h4>
              <span className="text-2xl font-bold mt-2">$79<span className="text-xs font-normal">/mo</span></span>
              <p className="text-xs text-[#555] mt-2 leading-relaxed flex-1">
                All Pro benefits plus team sharing dashboards, custom organization challenge templates, and monthly calibration audits with human curators.
              </p>
            </div>
          </div>
        ),
      },
      {
        title: "Guarantees",
        content: (
          <ul className="list-disc pl-5 text-xs text-[#333] space-y-2 leading-relaxed">
            <li><strong>Cancel Anytime:</strong> No lock-in. Downgrading to the Free tier immediately turns off renewal but preserves your readiness score.</li>
            <li><strong>Score Portability:</strong> Your calibration scores and evidence logs are yours. We do not charge to export your verification codes.</li>
          </ul>
        ),
      },
    ],
  },
  "catalog": {
    title: "Challenge Catalog",
    subtitle: "Authentic workspace sandboxes for developers, PMs, and marketers.",
    intro: "Our catalog is built out of real-world scenarios. Each challenge spins up an isolated sandbox editor and logs telemetry to assess orchestration.",
    sections: [
      {
        title: "Standard Workspace Challenges",
        content: (
          <div className="space-y-4 my-6">
            {[
              { title: "API Hardening with LLMs", role: "Developer", desc: "Analyze a Node.js controller for security vulnerabilities. Correct prompt architectures to prevent raw query injections and build validator scripts." },
              { title: "Product Spec Refactor", role: "Product Manager", desc: "Refactor an ambiguous PRD. Create detailed system prompt directions to extract structured data schemas and identify logic gaps." },
              { title: "Ad-Copy Variant Synthesizer", role: "Marketer", desc: "Build a chain of prompts that extracts user intent from raw csv logs and generates multi-variant copy aligned to specific brand rules." }
            ].map((c) => (
              <div key={c.title} className="border border-[#E6E4DD] rounded-lg p-4 bg-white/50 flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-[#14161A] mb-1">{c.title}</h4>
                  <p className="text-xs text-[#555] leading-relaxed max-w-xl">{c.desc}</p>
                </div>
                <div className="flex-shrink-0">
                  <span className="font-mono text-[9px] font-bold bg-[#EFECE6] border border-[#E6E4DD] text-[#555] px-2 py-1 rounded uppercase tracking-wider">
                    {c.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
  "readiness-engine": {
    title: "Bayesian Readiness Engine",
    subtitle: "The psychometric algorithms calibrating the score.",
    intro: "We do not guess scores. The Readiness Engine uses Bayesian inference models to evaluate telemetry and update capability estimates.",
    sections: [
      {
        title: "The Orchestration Construct",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            Traditional tests evaluate final output correctness. AI Foundry evaluates the <strong>Orchestration layer</strong>: the commands, directives, modifications, and validation loops that the human applies. If you ask an LLM to generate everything and submit it, the engine checks telemetry, flags low human contribution, and assigns low weights.
          </p>
        ),
      },
      {
        title: "Bayesian Formula",
        content: (
          <div className="bg-[#14161A] text-[#F7F5F0] rounded-lg p-6 font-mono text-xs my-4 border border-[#222]">
            <div className="text-center text-sm font-bold text-[#E1562A] mb-4">BAYESIAN UPDATE CORE</div>
            <div className="flex justify-center items-center my-4 overflow-x-auto py-2">
              <span className="text-[#F7F5F0] text-sm md:text-base">
                {"\u03BC"}_{"\u007B"}posterior{"\u007D"} = ({"\u03C0"}_{"\u007B"}prior{"\u007D"} · {"\u03BC"}_{"\u007B"}prior{"\u007D"} + {"\u03C0"}_e · x_e) / ({"\u03C0"}_{"\u007B"}prior{"\u007D"} + {"\u03C0"}_e)
              </span>
            </div>
            <div className="border-t border-[#333] pt-4 mt-4 space-y-1.5 text-[10px] text-[#A0A0A0]">
              <p>• <strong className="text-white">{"\u03BC"}_{"\u007B"}prior{"\u007D"}</strong>: Stored competency parameter mean</p>
              <p>• <strong className="text-white">{"\u03C0"}_e</strong>: Effective precision of new event = reliability (r) × attribution (a) × confidence (c)</p>
              <p>• <strong className="text-white">x_e</strong>: Performance score from current challenge</p>
            </div>
          </div>
        ),
      },
      {
        title: "Temporal Decay & Staleness",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            Skills degrade without practice, and AI platforms evolve. The engine applies an exponential decay curve to historical evidence. To maintain a high score, users must show active calibration on updated challenges.
          </p>
        ),
      },
    ],
  },
  "sandbox": {
    title: "Sandbox Isolation & Telemetry",
    subtitle: "Secure container workspaces capturing process metrics.",
    intro: "To score how you work, we capture telemetry inside an isolated container environment. This allows us to calibrate judgment and prevent gaming.",
    sections: [
      {
        title: "Container Security Details",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            Every active challenge runs inside an ephemeral, network-isolated Docker container. Network traffic is restricted to validated endpoints. Outbound proxy rules block arbitrary scripts, protecting our infrastructure and ensuring fair sandbox tests.
          </p>
        ),
      },
      {
        title: "Process Telemetry vs Final Outputs",
        content: (
          <div className="space-y-4 my-6">
            <p className="text-sm leading-relaxed text-[#333]">
              The engine logs the following events to analyze your workflow:
            </p>
            <ul className="list-disc pl-5 text-xs text-[#333] space-y-2 leading-relaxed">
              <li><strong>Edit Paths:</strong> The chronological sequence of file edits (which lines changed after what prompt iterations).</li>
              <li><strong>Command Latencies:</strong> Execution logs of compiler runs, code formats, and linting.</li>
              <li><strong>Paste Velocities:</strong> Checks to confirm code or specs are typed/iterated natively inside the sandbox, rather than generated externally and pasted as a single block (anti-gaming proctoring).</li>
            </ul>
          </div>
        ),
      },
    ],
  },
  "verify": {
    title: "Cryptographic Verification",
    subtitle: "Public verification logs that prove capability.",
    intro: "Employers and hiring managers no longer trust standard certificates. AI Foundry generates cryptographic verification blocks for every published portfolio item.",
    sections: [
      {
        title: "Certificate Verification Stamp",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            When you complete a challenge and publish it, AI Foundry signs the result metadata with our private validation key. This signature is public, allowing recruiters to inspect your actual work and the engine's ratings.
          </p>
        ),
      },
      {
        title: "JSON Verification Block Schema",
        content: (
          <div className="bg-[#14161A] text-[#F7F5F0] rounded-lg p-6 font-mono text-xs my-4 border border-black overflow-x-auto">
            <pre className="text-emerald-400">{`{
  "authority": "https://aifoundry.com/verify",
  "artifact_sha256": "82f9d3a4c1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8",
  "candidate_handle": "ravindra_pm",
  "track": "ProductManager",
  "score_composite": 82,
  "confidence_rating": "established",
  "signature": "MEQCIFz...L3A=="
}`}</pre>
          </div>
        ),
      },
    ],
  },
  "gdpr": {
    title: "DSAR & Data Sovereignty",
    subtitle: "Dual-store data architecture. Complete user control.",
    intro: "AI Foundry enforces fail-closed data architecture to guarantee privacy. Your data stays yours, and deletes mean deletes.",
    sections: [
      {
        title: "The Dual-Store Isolation Layout",
        content: (
          <div className="space-y-4 my-6">
            <p className="text-sm leading-relaxed text-[#333]">
              We divide your data into two completely isolated systems:
            </p>
            <ul className="list-disc pl-5 text-xs text-[#333] space-y-2 leading-relaxed">
              <li><strong>The Personal Store:</strong> Contains your email, billing logs, raw challenge code, prompt logs, and telemetry history. This is completely private, encrypted, and is purged immediately upon account deletion.</li>
              <li><strong>The Skill Graph (Aggregate):</strong> Contains anonymized, derived statistics (e.g. *Prompt strategy X improves Automation score by 12%*). We apply differential privacy noise to ensure raw files can never be reconstructed.</li>
            </ul>
          </div>
        ),
      },
      {
        title: "Self-Serve Data Purging",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            We provide a single-button Data Subject Access Request (DSAR) export and a complete account purge route. When you trigger deletion, the personal store removes all traces of your account within 60 seconds.
          </p>
        ),
      },
    ],
  },
  "privacy": {
    title: "Privacy Policy",
    subtitle: "Strict boundaries on your intellectual property.",
    intro: "We believe privacy is a fundamental right. AI Foundry collects data solely to calibrate capability scores, and never sells or trains models on your raw work.",
    sections: [
      {
        title: "1. Data Minimisation and Storage Limits",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            Raw telemetry files (command outputs, sandbox logs) are held for 30 days to calibrate scores, and are then deleted automatically from our personal storage layers. We only persist your aggregate competency scores and active portfolio items.
          </p>
        ),
      },
      {
        title: "2. No Training on Raw Submissions",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            We do not share your files, prompt logs, or strategies with third-party LLM providers to train global base models. Every API call made inside the sandbox is protected under zero-data-retention APIs.
          </p>
        ),
      },
    ],
  },
  "terms": {
    title: "Terms of Service",
    subtitle: "Rules of engagement for the sandbox editor and certification.",
    intro: "By using AI Foundry, you agree to comply with our sandbox security rules and respect the integrity of the score standard.",
    sections: [
      {
        title: "1. Sandbox Usage Bounds",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            The isolated workspaces are provided for assessment purposes. You may not run web crawling spiders, crypto miners, DDoS scripts, or bypass outbound proxies inside sandbox terminals. Bypassing security layers will trigger immediate account suspension.
          </p>
        ),
      },
      {
        title: "2. Client Authority & revoke policies",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            Since AI Foundry certificates are cryptographically verified, we reserve the right to audit and revoke scores that are flagged for bypass, multi-account sharing, or programmatic copy-paste gaming.
          </p>
        ),
      },
    ],
  },
  "audit-log": {
    title: "System Audit Log",
    subtitle: "Immutable append-only records of critical mutations.",
    intro: "To guarantee reliability and prevent security leaks, all sensitive system actions are written to our append-only logging system.",
    sections: [
      {
        title: "Score-Write Isolation Rules",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            No client code or external endpoint can directly modify a capability score. Only the internal Readiness Engine writes snapshots. Any score adjustments made by administrators during calibration reviews are logged immutably with rater IDs.
          </p>
        ),
      },
      {
        title: "Consent Logs",
        content: (
          <p className="text-sm leading-relaxed text-[#333]">
            Every change to your consent parameters (allowing/revoking graph projections) writes a cryptographic hash record to the audit database to ensure compliance matches user preferences at all times.
          </p>
        ),
      },
    ],
  },
  "consent-ledger": {
    title: "Consent Ledger",
    subtitle: "Default-off, granular control over graph projections.",
    intro: "AI Foundry uses a two-grant consent system to ensure you maintain total sovereignty over your telemetry.",
    sections: [
      {
        title: "Scope A vs Scope B Consent",
        content: (
          <div className="space-y-4 my-6">
            <div className="border border-[#E6E4DD] rounded-lg p-4 bg-white/40">
              <h4 className="text-xs font-bold mb-1">Scope A: Telemetry Scoring (Required for loops)</h4>
              <p className="text-xs text-[#555] leading-relaxed">
                Consent to process sandbox command history and text changes to calibrate your readiness score and update your dashboard.
              </p>
            </div>
            <div className="border border-[#E6E4DD] rounded-lg p-4 bg-white/40">
              <h4 className="text-xs font-bold mb-1">Scope B: Graph Projection (Optional opt-in)</h4>
              <p className="text-xs text-[#555] leading-relaxed">
                Consent to de-identify and export derived telemetry parameters into the global Skill/Workflow Graph to improve community maps. Default is OFF.
              </p>
            </div>
          </div>
        ),
      },
    ],
  },
}

export async function generateStaticParams() {
  return [
    { slug: "how-it-works" },
    { slug: "capabilities" },
    { slug: "pricing" },
    { slug: "catalog" },
    { slug: "readiness-engine" },
    { slug: "sandbox" },
    { slug: "verify" },
    { slug: "gdpr" },
    { slug: "privacy" },
    { slug: "terms" },
    { slug: "audit-log" },
    { slug: "consent-ledger" },
  ]
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const resolvedParams = await params
  const { slug } = resolvedParams
  const doc = docRegistry[slug]

  if (!doc) {
    notFound()
  }

  return (
    <article className="space-y-8 font-sans">
      {/* Title block */}
      <div className="border-b border-[#E6E4DD] pb-6">
        <span className="font-mono text-[10px] font-bold text-[#E1562A] tracking-widest uppercase block mb-2">
          AI Foundry Document Center
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#14161A] sm:text-3xl">
          {doc.title}
        </h1>
        <p className="text-sm text-[#555] mt-2 font-mono leading-relaxed">
          {doc.subtitle}
        </p>
      </div>

      {/* Intro paragraph */}
      <p className="text-sm font-semibold text-[#14161A] leading-relaxed border-l-2 border-[#E1562A] pl-4 italic">
        {doc.intro}
      </p>

      {/* Dynamic sections */}
      <div className="space-y-8">
        {doc.sections.map((section, idx) => (
          <section key={idx} className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-[#14161A] uppercase tracking-wider">
              {section.title}
            </h3>
            <div className="text-xs leading-relaxed text-[#333]">
              {section.content}
            </div>
          </section>
        ))}
      </div>
    </article>
  )
}
