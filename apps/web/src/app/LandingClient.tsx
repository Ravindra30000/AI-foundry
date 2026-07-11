"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { 
  ShieldCheck, 
  Check, 
  Activity, 
  Sparkles, 
  ArrowRight, 
  Lock, 
  Code, 
  FileText, 
  History, 
  Users, 
  ChevronRight,
  Database,
  FileCheck2,
  FileBadge
} from "lucide-react"
import { Logo } from "@foundry/ui"

export default function LandingClient() {
  const [activeTab, setActiveTab] = useState<"prd" | "logs">("prd")
  const [copiedHash, setCopiedHash] = useState(false)

  // Force Light mode (warm Paper background theme) on mount, restore on unmount
  useEffect(() => {
    const html = document.documentElement
    const hadLight = html.classList.contains("light")
    if (!hadLight) {
      html.classList.add("light")
    }
    return () => {
      const originalTheme = localStorage.getItem("theme")
      if (originalTheme !== "light") {
        html.classList.remove("light")
      }
    }
  }, [])

  const handleCopyHash = () => {
    navigator.clipboard.writeText("0x82f9d...a1b4c")
    setCopiedHash(true)
    setTimeout(() => setCopiedHash(false), 2000)
  }

  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex flex-col font-sans transition-colors duration-200">
      
      {/* SECTION 0: STICKY NAVIGATION BAR */}
      <header className="sticky top-0 z-50 w-full border-b border-border-primary bg-bg-base/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Logo & Brand Identity */}
          <Link href="/" className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ember rounded-md">
            <Logo size="sm" variant="default" />
            <span className="font-sans text-md font-bold tracking-tight text-text-primary uppercase">AI Foundry</span>
          </Link>

          {/* Center Links (Desktop only) */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">How it Works</a>
            <a href="#capabilities" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Capabilities</a>
            <a href="#proof" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Proof System</a>
            <a href="#pricing" className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Pricing</a>
          </nav>

          {/* Right Status Dot & CTA */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-border-primary bg-bg-surface px-3 py-1 text-[10px] font-bold tracking-wider text-text-secondary font-mono">
              <span className="h-2 w-2 rounded-full bg-[#00C2A8] animate-pulse"></span>
              CALIBRATED · LIVE
            </div>
            <Link 
              href="/signup" 
              className="rounded-lg border border-text-primary px-4 py-2 text-xs font-semibold text-text-primary hover:bg-text-primary/5 transition-all focus-visible:ring-2 focus-visible:ring-accent-ember active:scale-98"
            >
              Assess My Readiness
            </Link>
          </div>

        </div>
      </header>

      {/* SECTION 1: HERO (THE CRUCIBLE) */}
      <section className="relative overflow-hidden bg-bg-base py-16 lg:py-24 border-b border-border-primary">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          
          {/* Left Column: Headlines and Main CTAs */}
          <div className="lg:col-span-5 flex flex-col items-start text-left">
            <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase mb-4">
              TRANSFORMATION PLANE v1.0
            </span>
            <h1 className="font-sans text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-6xl mb-6">
              Prove your AI readiness with <span className="underline decoration-border-primary decoration-4">real work</span>.
            </h1>
            <p className="font-sans text-base text-text-secondary sm:text-lg mb-8 leading-relaxed">
              Stop collecting generic completion certificates. AI Foundry measures your actual capability across core dimensions by placing you in a secure coding, analysis, and execution workspace. The first loop is free.
            </p>

            <div className="w-full sm:flex sm:items-center sm:gap-4 mb-6">
              <Link 
                href="/signup" 
                className="flex w-full items-center justify-center rounded-lg bg-accent-ember px-6 py-3.5 text-sm font-bold text-white hover:bg-accent-ember/90 transition-all text-center sm:w-auto shadow-sm active:scale-98"
              >
                Start First Loop Free
              </Link>
              <a 
                href="#proof" 
                className="mt-3 flex w-full items-center justify-center rounded-lg border border-border-primary bg-bg-surface px-6 py-3.5 text-sm font-semibold text-text-primary hover:bg-bg-panel transition-all text-center sm:mt-0 sm:w-auto active:scale-98"
              >
                See Verification Engine
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border-primary pt-6 w-full">
              <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#00C2A8]" strokeWidth={3} />
                No credit card required
              </span>
              <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#00C2A8]" strokeWidth={3} />
                Anonymized & GDPR-compliant
              </span>
            </div>
          </div>

          {/* Right Column: High-Fidelity Interactive CSS Mockup of Challenge Workspace */}
          <div className="lg:col-span-7 w-full">
            <div className="overflow-hidden rounded-xl border border-border-primary bg-bg-card shadow-sm">
              
              {/* Browser Header */}
              <div className="flex items-center justify-between border-b border-border-primary bg-bg-panel px-4 py-3">
                <div className="flex gap-2">
                  <span className="h-3 w-3 rounded-full bg-border-primary"></span>
                  <span className="h-3 w-3 rounded-full bg-border-primary"></span>
                  <span className="h-3 w-3 rounded-full bg-border-primary"></span>
                </div>
                <div className="rounded bg-bg-base px-6 sm:px-12 py-0.5 text-[10px] text-text-secondary font-mono">
                  sandbox.aifoundry.com/workspace/challenge-102
                </div>
                <div className="w-8"></div>
              </div>

              {/* Mockup Workspace Body */}
              <div className="grid grid-cols-1 md:grid-cols-12 bg-bg-base min-h-[380px] font-mono text-[11px]">
                
                {/* Left Panel: Sandbox Workspace / Code Editor (md:col-span-8) */}
                <div className="md:col-span-7 border-b md:border-b-0 md:border-r border-border-primary flex flex-col bg-bg-surface">
                  {/* Workspace Tabs */}
                  <div className="flex border-b border-border-primary bg-bg-panel text-text-secondary">
                    <button 
                      onClick={() => setActiveTab("prd")} 
                      className={`px-4 py-2 border-r border-border-primary flex items-center gap-1.5 transition-colors cursor-pointer ${activeTab === "prd" ? "bg-bg-surface text-text-primary font-bold" : "hover:text-text-primary"}`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PRD_Refactor.md
                    </button>
                    <button 
                      onClick={() => setActiveTab("logs")} 
                      className={`px-4 py-2 border-r border-border-primary flex items-center gap-1.5 transition-colors cursor-pointer ${activeTab === "logs" ? "bg-bg-surface text-text-primary font-bold" : "hover:text-text-primary"}`}
                    >
                      <Code className="w-3.5 h-3.5" />
                      sandbox_logs.log
                    </button>
                  </div>

                  {/* File Content Area */}
                  <div className="p-4 flex-grow overflow-auto max-h-[300px] leading-relaxed text-text-primary">
                    {activeTab === "prd" ? (
                      <div className="space-y-4">
                        <div>
                          <span className="text-text-muted"># 1. Product Requirements Document</span>
                        </div>
                        <div>
                          <span className="text-text-secondary">## 1.1 Goal & Capability Focus</span><br />
                          <span>We are refactoring the subscription webhook queue logic to guarantee at-least-once deliveries. The API handles high concurrency states.</span>
                        </div>
                        <div className="p-3 bg-bg-panel rounded border border-border-secondary">
                          <span className="text-accent-blue font-semibold">TODO:</span> Adjust the exponential backoff parameters to prevent database lockups under 5,000 concurrent updates. Ensure score telemetry captures retry decay.
                        </div>
                        <div className="animate-pulse flex space-x-1">
                          <span className="bg-text-secondary h-4 w-1.5"></span>
                          <span className="text-text-muted">type your response here...</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-text-secondary">
                        <div>[2026-07-10 14:38:00] <span className="text-[#00C2A8]">INFO</span> Sandbox container spawned successfully.</div>
                        <div>[2026-07-10 14:38:02] <span className="text-accent-blue">DEBUG</span> Ingesting baseline telemetry configurations.</div>
                        <div>[2026-07-10 14:38:05] <span className="text-text-primary">EVENT</span> telemetry_listener hook registered.</div>
                        <div>[2026-07-10 14:38:06] <span className="text-[#00C2A8]">INFO</span> Active user input tracked. Scrubbing EXIF.</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel: AI Review Audit & Scores (md:col-span-5) */}
                <div className="md:col-span-5 flex flex-col bg-bg-panel">
                  {/* Panel Title */}
                  <div className="px-4 py-2 border-b border-border-primary bg-bg-panel flex items-center justify-between text-text-secondary">
                    <span className="font-bold uppercase tracking-wider text-[10px]">AI Audit Report</span>
                    <span className="flex items-center gap-1.5 text-[#00C2A8] text-[9px] font-bold">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#00C2A8]"></span>
                      GROUNDED
                    </span>
                  </div>

                  {/* Audit Card Details */}
                  <div className="p-4 flex-grow space-y-4 max-h-[300px] overflow-auto">
                    
                    {/* Score Indicator */}
                    <div className="rounded border border-border-primary bg-bg-surface p-3 space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-text-secondary">
                        <span>ESTIMATED CAPABILITY</span>
                        <span className="font-bold text-accent-blue">L4 LEADER</span>
                      </div>
                      <div className="text-lg font-black text-text-primary flex items-baseline gap-1.5">
                        67.7%
                        <span className="text-[10px] font-medium text-text-muted">[CI: 64.2 - 71.2]</span>
                      </div>
                    </div>

                    {/* AI Feedback Strengths */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wide">Observed Strengths</span>
                      <div className="p-2 bg-[#E4F7F3] text-[#0B7A68] rounded border border-[#00C2A8]/20 text-[10px]">
                        Strong concurrency boundary mapping. Telemetry capture hooks are isolated.
                      </div>
                    </div>

                    {/* AI Mentor Recommendation */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wide">Mentorship Recommendation</span>
                      <p className="text-[10px] leading-relaxed text-text-secondary">
                        Review step 03 parameter calibrations. The database lockup risk handles concurrency gracefully, but retry decay requires exponential validation.
                      </p>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* SECTION 2: THE LOOP (PROCESS FLOW) */}
      <section id="how-it-works" className="bg-bg-panel py-16 lg:py-24 border-b border-border-primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase">THE METHODOLOGY</span>
            <h2 className="font-sans text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl mt-3 mb-4">
              The Continuous Readiness Loop
            </h2>
            <p className="font-sans text-base text-text-secondary leading-relaxed">
              AI Foundry does not issue certificates for finishing standard video courses. Instead, it measures, improves, and verifies your capability dynamically.
            </p>
          </div>

          {/* Cards Track */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            
            {/* Step 1 */}
            <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative hover:border-text-primary transition-colors">
              <div>
                <span className="font-mono text-xs font-bold text-text-muted block mb-4">STEP 01</span>
                <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Locate the Gaps</h3>
                <p className="font-sans text-sm text-text-secondary leading-relaxed">
                  Start with a 15-minute adaptive baseline assessment. The engine targets your skills dynamically to map your weak dimensions across 8 capability axes.
                </p>
              </div>
              <div className="border-t border-border-secondary pt-4 mt-6">
                <span className="font-mono text-[10px] text-accent-blue font-semibold uppercase">Output: Capability DNA</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative hover:border-text-primary transition-colors">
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
            <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative hover:border-text-primary transition-colors">
              <div>
                <span className="font-mono text-xs font-bold text-text-muted block mb-4">STEP 03</span>
                <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Get Calibrated</h3>
                <p className="font-sans text-sm text-text-secondary leading-relaxed">
                  The isolated Readiness Engine processes telemetry events (timing, revisions, model prompts) to calculate score mutations and adjust confidence bands.
                </p>
              </div>
              <div className="border-t border-border-secondary pt-4 mt-6">
                {/* 1% Accent Rule for Section 2: Glowing Ember dot in Step 3 Output */}
                <span className="font-mono text-[10px] text-accent-ember font-bold uppercase flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-ember animate-pulse"></span>
                  Output: Immutable Snapshot
                </span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6 relative hover:border-text-primary transition-colors">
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

      {/* SECTION 3: CORE CAPABILITY GRID (BENTO BOX) */}
      <section id="capabilities" className="bg-bg-base py-16 lg:py-24 border-b border-border-primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mb-16">
            <span className="font-mono text-xs font-bold tracking-wider text-accent-blue uppercase">PLATFORM INSTRUMENTS</span>
            <h2 className="font-sans text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl mt-3">
              Built for accurate measurement.
            </h2>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            
            {/* Box 1: Large Centerpiece Score Dial (Spans 2 columns) */}
            <div className="md:col-span-2 flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-8">
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <span className="font-mono text-xs text-text-secondary uppercase block mb-2">01 · READINESS ENGINE</span>
                    <h3 className="font-sans text-xl font-bold text-text-primary mb-3">Honest Score Dialing</h3>
                    <p className="font-sans text-sm text-text-secondary leading-relaxed mb-4">
                      Real capability cannot be reduced to a single score. AI Foundry calculates a confidence interval. The more challenges you complete, the more the uncertainty window shrinks.
                    </p>
                  </div>
                  <ul className="font-sans text-xs text-text-secondary space-y-2 mt-4">
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent-blue"></span>
                      Confidence interval width maps to score reliability
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent-blue"></span>
                      Outbox logging prevents unauthorized data manipulation
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent-blue"></span>
                      Recalculated purely on telemetry events
                    </li>
                  </ul>
                </div>
                
                {/* 1% Accent Rule for Section 3: Amber progress indicator inside the Gauge representation */}
                <div className="flex flex-col items-center justify-center border border-border-secondary bg-bg-panel rounded-lg p-6 min-h-[200px]">
                  <span className="font-mono text-xs text-text-muted mb-4 uppercase">CURRENT READINESS CAP</span>
                  
                  {/* Gauge Arc Graphic */}
                  <div className="relative flex items-center justify-center h-32 w-32">
                    <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="var(--border-primary)" strokeWidth="8" fill="transparent" />
                      <circle cx="50" cy="50" r="40" stroke="var(--accent-ember)" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset="80" />
                    </svg>
                    <div className="flex flex-col items-center z-10">
                      <span className="font-mono text-3xl font-black text-text-primary">67.7%</span>
                      <span className="font-sans text-[9px] text-text-muted mt-0.5 uppercase font-bold tracking-wider">Level 4: Leader</span>
                    </div>
                  </div>

                  <span className="font-mono text-xs text-text-secondary mt-4 font-semibold">[CI: 64.2% - 71.2%]</span>
                </div>
              </div>
            </div>

            {/* Box 2: Habit Engine */}
            <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6">
              <div>
                <span className="font-mono text-xs text-text-secondary uppercase block mb-2">02 · DAILY MISSIONS</span>
                <h3 className="font-sans text-lg font-bold text-text-primary mb-2">15-Min Habit Loops</h3>
                <p className="font-sans text-sm text-text-secondary leading-relaxed mb-4">
                  Daily missions push minor, targeted tasks to keep your workflow execution sharp without cognitive burnout.
                </p>
              </div>
              <div className="rounded-lg border border-border-secondary bg-bg-panel p-4 font-mono text-xs text-text-primary">
                <div className="flex items-center justify-between border-b border-border-secondary pb-2 mb-3">
                  <span className="font-bold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-accent-blue" />
                    Streak: <strong className="text-text-primary">8 Days</strong>
                  </span>
                  <span className="text-[10px] text-text-muted uppercase">Today</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 text-text-secondary">
                    <span className="flex items-center justify-center w-4 h-4 rounded-sm border border-accent-blue bg-accent-blue text-white text-[9px] font-bold">✓</span>
                    <span className="line-through text-text-muted">Evaluate PM prompt vector</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 h-4 rounded-sm border border-border-primary bg-bg-surface block"></span>
                    <span>Refactor API schema constraints</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Box 3: Secure Upload Sandbox */}
            <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-6">
              <div>
                <span className="font-mono text-xs text-text-secondary uppercase block mb-2">03 · SECURITY SHIELD</span>
                <h3 className="font-sans text-lg font-bold text-text-primary mb-2">Secure Sandboxing</h3>
                <p className="font-sans text-sm text-text-secondary leading-relaxed mb-4">
                  Your telemetry is safe. Uploaded work artifacts are scanned, metadata is scrubbed (EXIF removed), and code is isolated. Private work is never used to train third-party models.
                </p>
              </div>
              <div className="flex items-center justify-between border border-border-secondary bg-bg-panel rounded-lg px-4 py-3 font-mono text-xs">
                <span className="flex items-center gap-1.5 text-text-secondary">
                  <Lock className="w-3.5 h-3.5" />
                  Shield Sandbox:
                </span>
                <span className="text-[#00C2A8] font-bold">ACTIVE</span>
              </div>
            </div>

            {/* Box 4: Public Portfolio Stamp (Spans 2 columns) */}
            <div className="md:col-span-2 flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-8">
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                <div className="flex flex-col justify-center">
                  <span className="font-mono text-xs text-text-secondary uppercase block mb-2">04 · VERIFIED PORTFOLIOS</span>
                  <h3 className="font-sans text-xl font-bold text-text-primary mb-3">Crypto-Proof Portfolios</h3>
                  <p className="font-sans text-sm text-text-secondary leading-relaxed">
                    Every score, challenge submission, and review event has a cryptographic signature. Recruiters clicking your shared portfolio links are presented with audit evidence proving that you wrote the code and executed the decisions yourself.
                  </p>
                </div>
                
                {/* Proof Widget representation */}
                <div className="border border-border-secondary bg-bg-panel rounded-lg p-5 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-border-primary pb-2.5 mb-3">
                    <span className="font-bold text-text-primary tracking-wide">FNDRY-8201-VERIFIED</span>
                    <span className="h-2 w-2 rounded-full bg-[#00C2A8]"></span>
                  </div>
                  <div className="space-y-2 text-text-secondary text-[11px]">
                    <div className="flex justify-between">
                      <span>• Origin signature:</span>
                      <span className="text-text-primary font-bold">MATCHED</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• Telemetry verification:</span>
                      <span className="text-text-primary font-bold">99.8%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• Plagiarism shield:</span>
                      <span className="text-[#00C2A8] font-bold">PASSED</span>
                    </div>
                    <div className="text-accent-blue font-semibold border-t border-border-secondary pt-2 mt-2 flex justify-between">
                      <span>• Capability delta:</span>
                      <span>+4.2 PM Core</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* SECTION 4: RECRUITER PROOF SHOWCASE */}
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
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-text-primary text-bg-base font-mono font-bold text-xs">
                    01
                  </div>
                  <p className="font-sans text-sm text-text-secondary">
                    <strong className="text-text-primary">Source Code Origin:</strong> Key stroke and interaction timing telemetry confirm human origin, preventing copy-paste script injections.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-text-primary text-bg-base font-mono font-bold text-xs">
                    02
                  </div>
                  <p className="font-sans text-sm text-text-secondary">
                    <strong className="text-text-primary">Action Logs:</strong> Managers inspect the prompt paths and workflow patterns that led to the final output, evaluating your strategic approach.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Pane: Verification Certificate widget representation */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-border-primary bg-bg-card p-6 sm:p-8 font-mono text-xs text-text-primary shadow-sm">
                <div className="flex items-center justify-between border-b border-border-primary pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <FileBadge className="w-5 h-5 text-[#00C2A8]" />
                    <span className="font-bold tracking-wide">VERIFIED ARTIFACT CERTIFICATION</span>
                  </div>
                  <span className="text-text-muted">ID: 88A-92F</span>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6 border-b border-border-secondary pb-6">
                  <div className="space-y-2 border-r border-border-secondary pr-4">
                    <span className="text-text-secondary block">CANDIDATE SIGNATURE</span>
                    <span className="text-sm font-bold text-text-primary flex items-center gap-1.5">
                      ravindra30000
                      <span className="text-[10px] font-normal text-text-muted">(Verified Owner)</span>
                    </span>
                    <span className="text-[10px] text-text-muted block mt-1">CALIBRATED ON 2026-07-10</span>
                  </div>
                  <div className="space-y-2 pl-0 sm:pl-4">
                    <span className="text-text-secondary block">CHALLENGE CAPABILITY</span>
                    <span className="text-sm font-bold text-text-primary">AI PM: PRD Refactoring</span>
                    <span className="text-accent-blue font-bold block mt-1">Score Contribution: +5.4 PM Core</span>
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
                  <div className="flex items-center justify-between border-t border-border-secondary pt-2 mt-2">
                    <span>• Evidence Hash Link:</span>
                    <button 
                      onClick={handleCopyHash}
                      className="text-accent-blue font-bold hover:underline cursor-pointer focus:outline-none"
                    >
                      {copiedHash ? "COPIED" : "0x82f9d...a1b4c"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <button 
                    onClick={() => alert("Verification checked against ledger. Status: 100% Authentic.")}
                    className="w-full sm:w-auto text-center rounded-lg bg-text-primary px-5 py-3.5 text-xs font-bold text-bg-base hover:bg-text-primary/95 transition-all cursor-pointer"
                  >
                    Verify Cryptographic Signature
                  </button>
                  <Link 
                    href="/signup" 
                    className="w-full sm:w-auto text-center rounded-lg border border-border-primary bg-bg-surface px-5 py-3.5 text-xs font-semibold text-text-primary hover:bg-bg-panel transition-all"
                  >
                    Build Your Portfolio
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 5: THE PRICING & PRIVACY CONSENT GATE */}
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
            <div className="flex flex-col justify-between rounded-xl border border-border-primary bg-bg-card p-8 hover:border-text-primary transition-all duration-200">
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
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#00C2A8]" />
                    1 Adaptive Baseline Assessment
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#00C2A8]" />
                    1 Challenge Workspace Session
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#00C2A8]" />
                    Dynamic 8D Roadmap Generation
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#00C2A8]" />
                    Initial calibrated score level
                  </li>
                </ul>
              </div>
              <Link 
                href="/signup" 
                className="mt-8 block w-full text-center rounded-lg border border-text-primary py-3 text-xs font-bold text-text-primary hover:bg-text-primary/5 transition-all"
              >
                Activate Baseline
              </Link>
            </div>

            {/* Pro Plan Card: The 1% Section Accent is the border-2 border-accent-ember and the solid Ember fill button */}
            <div className="flex flex-col justify-between rounded-xl border-2 border-accent-ember bg-bg-card p-8 relative shadow-sm hover:-translate-y-0.5 transition-all duration-200">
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
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-accent-ember" />
                    Unlimited challenge workspace access
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-accent-ember" />
                    Custom workflows builder (BYOW)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-accent-ember" />
                    Cryptographic portfolio verification
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-accent-ember" />
                    Interactive mentor coaching sessions
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-accent-ember" />
                    Daily missions & streak tracking
                  </li>
                </ul>
              </div>
              <Link 
                href="/signup?plan=pro" 
                className="mt-8 block w-full text-center rounded-lg bg-accent-ember py-3 text-xs font-bold text-white hover:bg-accent-ember/90 transition-all shadow-sm"
              >
                Subscribe to Pro
              </Link>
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
                    <span className="text-[#00C2A8] font-bold">ENABLED</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>External Skill Graph projection:</span>
                    <span className="text-text-muted font-bold">DISABLED (OFF)</span>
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

      {/* SECTION 6: BOTTOM CALL TO ACTION */}
      <section className="bg-bg-base py-16 px-4 sm:px-6 lg:px-8 border-b border-border-primary">
        <div className="mx-auto max-w-5xl rounded-2xl border border-border-primary bg-text-primary p-8 sm:p-12 text-center relative overflow-hidden">
          
          {/* Subtle logo dot */}
          <div className="absolute top-4 left-4 h-2 w-2 rounded-sm bg-accent-ember"></div>
          
          <span className="font-mono text-xs font-bold tracking-wider text-bg-base/70 uppercase">IGNITE CAPABILITY</span>
          <h2 className="font-sans text-3xl font-extrabold tracking-tight text-bg-base sm:text-4xl mt-3 mb-4">
            Ready to forge your AI readiness?
          </h2>
          <p className="font-sans text-base text-bg-base/80 max-w-xl mx-auto mb-8 leading-relaxed">
            Ditch certificates of completion. Take the adaptive baseline, do real sandbox work, and get measured honestly by the Bayesian scoring engine.
          </p>
          <Link 
            href="/signup" 
            className="inline-block rounded-lg bg-accent-ember px-8 py-4 text-sm font-bold text-white hover:bg-accent-ember/90 transition-all shadow-sm active:scale-98"
          >
            Start Your First Loop
          </Link>
        </div>
      </section>

      {/* SECTION 7: FOOTER */}
      <footer className="bg-bg-panel py-12 px-4 sm:px-6 lg:px-8 border-t border-border-primary">
        <div className="mx-auto max-w-7xl grid grid-cols-2 gap-8 md:grid-cols-4 lg:px-8">
          
          {/* Column 1: Product */}
          <div className="space-y-4">
            <h4 className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">Product</h4>
            <ul className="space-y-2 text-xs font-medium text-text-secondary">
              <li><Link href="/docs/how-it-works" className="hover:text-text-primary transition-colors">How it Works</Link></li>
              <li><Link href="/docs/capabilities" className="hover:text-text-primary transition-colors">Capabilities</Link></li>
              <li><Link href="/docs/pricing" className="hover:text-text-primary transition-colors">Pricing Model</Link></li>
              <li><Link href="/docs/catalog" className="hover:text-text-primary transition-colors">Challenge Catalog</Link></li>
            </ul>
          </div>

          {/* Column 2: System Architecture */}
          <div className="space-y-4">
            <h4 className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">Methodology</h4>
            <ul className="space-y-2 text-xs font-medium text-text-secondary">
              <li><Link href="/docs/readiness-engine" className="hover:text-text-primary transition-colors">Readiness Engine</Link></li>
              <li><Link href="/docs/sandbox" className="hover:text-text-primary transition-colors">Sandbox Isolation</Link></li>
              <li><Link href="/docs/verify" className="hover:text-text-primary transition-colors">Cryptographic Proof</Link></li>
              <li><Link href="/docs/gdpr" className="hover:text-text-primary transition-colors">DSAR & Sovereignty</Link></li>
            </ul>
          </div>

          {/* Column 3: Legal & Security */}
          <div className="space-y-4">
            <h4 className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">Compliance</h4>
            <ul className="space-y-2 text-xs font-medium text-text-secondary">
              <li><Link href="/docs/privacy" className="hover:text-text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/docs/terms" className="hover:text-text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/docs/audit-log" className="hover:text-text-primary transition-colors">System Audit Log</Link></li>
              <li><Link href="/docs/consent-ledger" className="hover:text-text-primary transition-colors">Consent Ledger</Link></li>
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

    </div>
  )
}
