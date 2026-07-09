'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  BookOpen, 
  Code, 
  Upload, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  RefreshCw, 
  FileText, 
  Lightbulb, 
  ExternalLink 
} from 'lucide-react'

interface RoadmapItem {
  id: string
  title: string
  description: string
  type: string
  status: string
  rationale: string
  dimension: string
  expected_delta: number
  sequence_order: number
}

interface WorkspaceClientProps {
  roadmapItem: RoadmapItem
  projectId?: string
}

export function WorkspaceClient({ roadmapItem, projectId }: WorkspaceClientProps) {
  const router = useRouter()
  const [solutionText, setSolutionText] = useState('')
  const [file, setFile] = useState<{ name: string; size: number } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStep, setSubmitStep] = useState(0) // 0: input, 1: AI running, 2: reviewed
  const [reviewData, setReviewData] = useState<any>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [confidential, setConfidential] = useState(false)
  const [generatedRoadmap, setGeneratedRoadmap] = useState<any | null>(null)

  // Map templates based on challenge title for high-fidelity interactive details
  const getChallengeContext = (title: string) => {
    const defaultContext = {
      instructions: "Implement a robust solution to address this challenge. Your submission will be audited by the AI Reviewer for reliability, security, and schema compliance.",
      promptTemplate: `# Task Specification\n\nWrite a prompt or code snippet that demonstrates your solution to this capability milestone.\n\n# Constraints\n1. Output must be structured.\n2. Handle invalid or malicious inputs safely.`,
      hints: ["Leverage standard validation systems.", "Ensure prompts use strong delimiter isolation."]
    }

    const lower = title.toLowerCase()

    if (lower.includes('schema') || lower.includes('extract')) {
      return {
        instructions: "You are tasked with instructing an LLM to extract structured event logs from unstructured text blobs. Your solution must prevent output leakage and ensure that invalid JSON inputs are gracefully handled.",
        promptTemplate: `[SYSTEM PROMPT]
You are a schema-compliant log extractor. Parse the input text and return a JSON object adhering to this schema:
{
  "event_type": "string (one of: auth, audit, transaction)",
  "severity": "string (info, warning, error)",
  "payload": "object"
}

Respond ONLY with valid JSON. Do not include markdown code block syntax.

[USER SUBMISSION]
[Paste input log stream here]

[VALIDATION LOGIC]
// Write downstream validation logic below:
`,
        hints: ["Define explicit JSON structure in system prompt.", "Use strict parser wrappers to catch JSON syntax errors."]
      }
    }

    if (lower.includes('multi-agent') || lower.includes('pipeline')) {
      return {
        instructions: "Design an automated multi-step prompt sequence to parse competitive market intelligence data. Chain the analysis across separate agent contexts to isolate prompt scopes.",
        promptTemplate: `# Agent 1: Log Parser
[Instructions for parsing raw log files into a structured timeline...]

# Agent 2: Safety Audit Guard
[Instructions for auditing competitor metrics and checking safety rules...]

# Execution Script (Python/JS mock)
# Write your chain orchestrator script here:
`,
        hints: ["Enforce isolation between untrusted logs and parser instructions.", "Store intermediate steps in local memory to prevent context pollution."]
      }
    }

    if (lower.includes('audit') || lower.includes('safety') || lower.includes('gate')) {
      return {
        instructions: "Audit a system prompt designed to generate code snippets. Identify potential prompt injection risks or insecure code extraction patterns, and design a defensive prompt wrapper.",
        promptTemplate: `## VULNERABILITY AUDIT
In the prompt design below, identify where user-input code escapes instructions:
------------------------------------------
Prompt: "Generate a SQL query based on: {user_input}"
Risk: [Explain SQL injection or instruction override risk here]
------------------------------------------

## DEFENSIVE PROMPT WRAPPER IMPLEMENTATION:
[Write your sanitized system prompt and delimiter isolation here]
`,
        hints: ["Use strict delimiters like XML tags (<user_code>...</user_code>).", "Never allow raw code strings to directly modify SQL queries."]
      }
    }

    if (lower.includes('spec') || lower.includes('prd')) {
      return {
        instructions: "Structure client system constraints and extract feature matrices from unstructured customer interviews. Create a system-prompt validation framework that vets output compliance.",
        promptTemplate: `# PM Prompt Template: PRD Generator
System Prompt: You are a PM Analyst. Convert this transcript into a structured PRD matrix.

Transcript Input:
"{customer_transcript}"

Output Format Matrix:
| Feature | Priority | Dependency | Security Scope |
`,
        hints: ["Explicitly direct the model to omit conversational filler.", "Enforce validation of non-functional security requirements (NFRs)."]
      }
    }

    return defaultContext
  }

  const context = getChallengeContext(roadmapItem.title)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0]
      setFile({
        name: selected.name,
        size: selected.size
      })
    }
  }

  const handleSubmit = async () => {
    if (!solutionText.trim() && !file) {
      setErrorMsg('Please write a solution draft or upload a file first.')
      return
    }

    setErrorMsg(null)
    setIsSubmitting(true)
    setSubmitStep(1) // Show AI analyzing animation

    // Fetch previous score
    let prevScore = 42
    try {
      const scoreRes = await fetch('/api/readiness/me')
      if (scoreRes.ok) {
        const scoreJson = await scoreRes.json()
        prevScore = Math.round((scoreJson.composite > 1 ? scoreJson.composite / 100 : scoreJson.composite) * 100)
      }
    } catch (e) {
      console.error('Failed to fetch previous score', e)
    }

    // Simulate multi-step AI Review process
    const steps = [
      'Orchestrating AI Reviewer node...',
      'Vetting submission integrity and credentials...',
      'Analyzing security vectors and sanitizing content...',
      'Generating capability report...'
    ]

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800))
    }

    try {
      const response = await fetch('/api/workspace/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          roadmapItemId: roadmapItem.id,
          title: roadmapItem.title,
          solutionText,
          artifactName: file?.name,
          confidential,
          projectId: projectId || null
        })
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          setReviewData(result.review)
          
          // Fetch new score to calculate delta and weakest dimension
          let newScore = prevScore
          let weakestDimension = 'Foundations'
          try {
            const scoreRes = await fetch('/api/readiness/me')
            if (scoreRes.ok) {
              const scoreJson = await scoreRes.json()
              newScore = Math.round((scoreJson.composite > 1 ? scoreJson.composite / 100 : scoreJson.composite) * 100)
              
              const subscores = scoreJson.subscores || scoreJson.dimensions || {}
              let minScore = 999
              for (const [dim, val] of Object.entries(subscores)) {
                const numericVal = typeof val === 'number' ? val : 0
                if (numericVal < minScore) {
                  minScore = numericVal
                  weakestDimension = dim
                }
              }
            }
          } catch (e) {
            console.error('Failed to fetch post-submit score data', e)
          }

          // Generate Agentic Roadmap
          try {
            const roadmapRes = await fetch('/api/ai/generate-roadmap', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                previousScore: prevScore,
                newScore: newScore,
                weakestDimension: weakestDimension,
                completedChallenge: roadmapItem.title
              })
            })
            if (roadmapRes.ok) {
              const roadmapJson = await roadmapRes.json()
              setGeneratedRoadmap(roadmapJson)
            }
          } catch (e) {
            console.error('Failed to generate agentic roadmap', e)
          }

          setSubmitStep(2) // Transition to review report
        } else {
          setErrorMsg(result.error || 'Failed to submit solution')
          setSubmitStep(0)
        }
      } else {
        const errorJson = await response.json().catch(() => ({}))
        setErrorMsg(errorJson.error || 'Failed to submit solution')
        setSubmitStep(0)
      }
    } catch (err) {
      console.error(err)
      setErrorMsg('Failed to connect to the server. Please try again.')
      setSubmitStep(0)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setSolutionText('')
    setFile(null)
    setSubmitStep(0)
    setReviewData(null)
    setGeneratedRoadmap(null)
  }

  if (submitStep === 1) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-6 md:p-12 text-center max-w-[600px] mx-auto min-h-[50vh]">
        <div className="w-16 h-16 rounded-full bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 flex items-center justify-center mb-6 animate-spin">
          <RefreshCw className="w-8 h-8 text-[#2B5FFF]" />
        </div>
        <h2 className="text-xl font-bold font-mono tracking-tight text-text-primary mb-2 animate-pulse">
          AUDITING_SUBMISSION
        </h2>
        <p className="text-sm text-text-secondary max-w-[360px] leading-relaxed">
          The async Reviewer is analyzing your implementation for prompt safety, structural integrity, and schema compliance.
        </p>
      </div>
    )
  }

  if (submitStep === 2 && reviewData) {
    return (
      <div className="flex-grow p-6 md:p-8 max-w-[800px] w-full mx-auto flex flex-col gap-6">
        {/* Back Link */}
        <div>
          <button 
            onClick={() => router.push('/roadmap')} 
            className="flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> BACK_TO_ROADMAP
          </button>
        </div>

        {/* Review Banner */}
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-6 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-8 h-8 shrink-0 text-emerald-400 mt-1" />
            <div>
              <h2 className="text-lg font-bold text-text-primary">Milestone Completed Successfully!</h2>
              <p className="text-xs text-text-secondary mt-1 font-mono">
                EVIDENCE_UUID: {roadmapItem.id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black font-mono">+{roadmapItem.expected_delta}</span>
            <span className="text-xs font-mono text-text-secondary leading-tight">
              READINESS<br />DELTA
            </span>
          </div>
        </div>

        {/* Audit Report */}
        <div className="bg-bg-surface border border-border-primary rounded-lg p-6 md:p-8 flex flex-col gap-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-border-secondary">
            <Sparkles className="w-5 h-5 text-[#2B5FFF]" />
            <h3 className="text-md font-bold font-mono tracking-wider text-text-primary">AI_AUDIT_REPORT</h3>
          </div>

          {/* Feedback details */}
          <div className="flex flex-col gap-4">
            <div>
              <h4 className="text-xs font-mono text-text-secondary uppercase tracking-wider font-bold mb-1">
                EVALUATION_DETAIL
              </h4>
              <p className="text-sm leading-relaxed text-text-primary">
                {reviewData.evaluationDetail}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <div className="bg-bg-panel border border-border-primary rounded-md p-4 flex flex-col gap-2">
                <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> KEY_STRENGTHS
                </span>
                <ul className="text-xs text-text-secondary flex flex-col gap-1.5 list-disc pl-4">
                  {reviewData.strengths.map((str: string, idx: number) => (
                    <li key={idx}>{str}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-bg-panel border border-border-primary rounded-md p-4 flex flex-col gap-2">
                <span className="text-xs font-mono text-[#E1562A] font-bold flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#E1562A]" /> ROADMAP_ADVICE
                </span>
                <ul className="text-xs text-text-secondary flex flex-col gap-1.5 list-disc pl-4">
                  {reviewData.recommendations.map((rec: string, idx: number) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Agentic Improvement Roadmap */}
          {generatedRoadmap && (
            <div className="mt-6 pt-6 border-t border-border-secondary flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2B5FFF]" />
                <h4 className="text-xs font-mono text-text-primary uppercase tracking-wider font-bold">
                  AGENTIC_IMPROVEMENT_ROADMAP
                </h4>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed bg-bg-panel border border-border-primary p-3.5 rounded-md italic">
                "{generatedRoadmap.rationale}"
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-1">
                {(generatedRoadmap.steps || []).map((step: any, idx: number) => (
                  <div key={idx} className="bg-bg-panel border border-border-primary rounded-md p-4 flex flex-col justify-between gap-3 hover:border-[#2B5FFF]/40 transition-colors">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-mono text-[#E1562A] font-bold">
                        STEP_0{step.step || idx + 1}
                      </span>
                      <h5 className="text-xs font-bold text-text-primary mt-0.5 leading-snug">
                        {step.action}
                      </h5>
                    </div>
                    <div className="flex flex-col gap-1.5 pt-2 border-t border-border-secondary/60">
                      <span className="text-[9px] font-mono font-bold bg-[#2B5FFF]/15 border border-[#2B5FFF]/20 text-[#2B5FFF] px-2 py-0.5 rounded self-start uppercase">
                        {step.dimension}
                      </span>
                      <p className="text-[10px] text-text-secondary leading-normal">
                        {step.why}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Artifact Details */}
          <div className="mt-4 pt-4 border-t border-border-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-text-secondary">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>{reviewData.artifactMetadata.name} ({Math.round(reviewData.artifactMetadata.sizeBytes)} bytes)</span>
            </div>
            <span>SUBMITTED_AT: {new Date(reviewData.artifactMetadata.submittedAt).toLocaleTimeString()}</span>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 mt-4 border-t border-border-secondary pt-4">
            <button
              onClick={handleReset}
              className="bg-bg-base/20 hover:bg-bg-base/40 text-text-secondary hover:text-text-primary font-mono text-[10px] font-bold py-2.5 px-4 rounded transition-all cursor-pointer"
            >
              SUBMIT_ANOTHER_ATTEMPT
            </button>
            <button
              onClick={() => router.push('/roadmap')}
              className="bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white font-mono text-[10px] font-bold py-2.5 px-4 rounded transition-all cursor-pointer"
            >
              RETURN_TO_ROADMAP
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-grow p-6 md:p-8 max-w-[1000px] w-full mx-auto flex flex-col gap-6">
      {/* Top Header & Navigation back */}
      <div className="flex items-center justify-between gap-4">
        <button 
          onClick={() => router.push('/roadmap')} 
          className="flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> ROADMAP
        </button>

        <span className="text-[10px] font-mono text-text-secondary uppercase">
          WORKSPACE // MILESTONE_{roadmapItem.sequence_order}
        </span>
      </div>

      {/* Main split-screen panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Specifications & Hints */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-bg-surface border border-border-primary rounded-lg p-5 md:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-border-secondary">
              <BookOpen className="w-4 h-4 text-[#2B5FFF]" />
              <h2 className="text-sm font-bold font-mono tracking-wider text-text-primary">INSTRUCTIONS</h2>
            </div>
            
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-bold text-text-primary leading-tight">
                {roadmapItem.title}
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                {context.instructions}
              </p>
            </div>

            <div className="bg-bg-panel border border-border-secondary p-3.5 rounded-md flex flex-col gap-2">
              <span className="text-[10px] font-mono text-[#2B5FFF] font-bold uppercase tracking-wider">
                Expected Delta:
              </span>
              <p className="text-xs text-text-secondary">
                Completing this challenge adds <strong className="text-text-primary font-bold">+{roadmapItem.expected_delta}</strong> to your <strong className="text-[#2B5FFF] font-mono font-bold uppercase">{roadmapItem.dimension}</strong> capability dimension.
              </p>
            </div>
          </div>

          <div className="bg-bg-surface border border-border-primary rounded-lg p-5 md:p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 pb-2 border-b border-border-secondary">
              <Lightbulb className="w-4 h-4 text-[#E1562A]" />
              <h3 className="text-xs font-bold font-mono tracking-wider text-text-primary">CAPABILITY_HINTS</h3>
            </div>
            <ul className="text-xs text-text-secondary flex flex-col gap-2 list-disc pl-4 leading-normal">
              {context.hints.map((hint, idx) => (
                <li key={idx}>{hint}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Side: Working Workspace Editor */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="bg-bg-surface border border-border-primary rounded-lg p-5 md:p-6 flex-grow flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-border-secondary">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-[#2B5FFF]" />
                <h2 className="text-sm font-bold font-mono tracking-wider text-text-primary">SOLUTION_WORKSPACE</h2>
              </div>
              <span className="text-[10px] font-mono text-text-secondary">
                STATUS: DRAFT
              </span>
            </div>

            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <p>{errorMsg}</p>
              </div>
            )}

            {/* Editor Area */}
            <div className="flex-grow flex flex-col gap-2">
              <label className="text-[10px] font-mono text-text-secondary font-bold uppercase">
                Implementation / Prompt Draft
              </label>
              <textarea
                value={solutionText}
                onChange={(e) => setSolutionText(e.target.value)}
                placeholder={context.promptTemplate}
                className="w-full flex-grow min-h-[250px] lg:min-h-[300px] bg-bg-panel border border-border-primary rounded-[6px] p-4 text-xs font-mono text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-[#2B5FFF] transition-all resize-none leading-relaxed"
              />
              <div className="flex items-center justify-between text-[10px] font-mono text-text-secondary mt-1">
                <span>WORDS: {solutionText ? solutionText.trim().split(/\s+/).length : 0}</span>
                <span>CHARACTERS: {solutionText.length}</span>
              </div>
            </div>

            {/* Custom Mock Upload Interface */}
            <div className="border border-dashed border-border-primary rounded-md p-4 flex flex-col items-center justify-center text-center gap-2 bg-bg-panel/40">
              <Upload className="w-6 h-6 text-text-secondary" />
              <div>
                <span className="text-xs font-bold text-text-primary">
                  {file ? file.name : 'Upload Supplementary Code/Artifact'}
                </span>
                <p className="text-[10px] text-text-secondary mt-0.5">
                  {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Optional. Supports PDF, TXT, or JSON files up to 5MB.'}
                </p>
              </div>
              <label className="bg-bg-surface hover:bg-bg-panel border border-border-primary px-3 py-1.5 rounded-[4px] text-[10px] font-mono text-text-primary cursor-pointer transition-colors mt-1 select-none">
                CHOOSE_FILE
                <input 
                  type="file" 
                  onChange={handleFileChange}
                  className="hidden" 
                  accept=".txt,.json,.pdf,.py,.ts,.tsx,.js"
                />
              </label>
            </div>

            {/* Confidentiality toggle */}
            <div className="flex items-center justify-between p-3.5 bg-bg-panel/45 border border-border-primary rounded-md">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-bold text-text-primary">Confidential Submission</span>
                <span className="text-[10px] text-text-secondary">NDA or proprietary work. Restricts public visibility unless re-consent is granted.</span>
              </div>
              <input 
                type="checkbox"
                checked={confidential}
                onChange={(e) => setConfidential(e.target.checked)}
                className="w-4 h-4 accent-[#2B5FFF] cursor-pointer"
              />
            </div>

            {/* Submitting Footer */}
            <div className="flex items-center justify-end gap-3 mt-2 border-t border-border-secondary pt-4">
              <button
                onClick={() => setSolutionText('')}
                className="bg-bg-base/20 hover:bg-bg-base/40 text-text-secondary hover:text-text-primary font-mono text-[10px] font-bold py-2.5 px-4 rounded transition-all cursor-pointer select-none"
              >
                CLEAR_DRAFT
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white font-mono text-[10px] font-bold py-2.5 px-4 rounded transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40 select-none"
              >
                <Send className="w-3.5 h-3.5" />
                {isSubmitting ? 'SUBMITTING...' : 'SUBMIT_FOR_AI_REVIEW'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
