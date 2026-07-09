'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Sparkles, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react'
import { Navigation } from '@/components/Navigation'

const AVAILABLE_DIMENSIONS = [
  'Foundations',
  'Prompting & Direction',
  'Workflow Maturity',
  'Automation & Leverage',
  'Judgment & Decision-Making',
  'Ethics, Safety & Governance',
  'Collaboration & Diffusion',
  'Reflection & Habit'
]

export default function ByowPage() {
  const router = useRouter()
  const [handle, setHandle] = useState<string | null>(null)
  
  // Form State
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [expectedArtifact, setExpectedArtifact] = useState('')
  const [selectedDims, setSelectedDims] = useState<string[]>([])
  
  // UI State
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successWorkflow, setSuccessWorkflow] = useState<any | null>(null)

  // Fetch handle for navigation bar
  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch('/api/me')
        if (res.ok) {
          const data = await res.json()
          setHandle(data.handle)
        }
      } catch (e) {
        console.error('Error fetching profile:', e)
      }
    }
    fetchMe()
  }, [])

  const toggleDimension = (dim: string) => {
    if (selectedDims.includes(dim)) {
      setSelectedDims(selectedDims.filter(d => d !== dim))
    } else {
      setSelectedDims([...selectedDims, dim])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    // Quality gate pre-validation
    if (title.trim().length < 5) {
      setErrorMsg('Workflow title must be at least 5 characters long.')
      return
    }
    if (description.trim().length < 10) {
      setErrorMsg('Description must be at least 10 characters long.')
      return
    }
    if (expectedArtifact.trim().length < 3) {
      setErrorMsg('Expected artifact description must be at least 3 characters long.')
      return
    }
    if (selectedDims.length === 0) {
      setErrorMsg('Please select at least one capability dimension to measure.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/workflows/byow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          expected_artifact: expectedArtifact,
          dimensions: selectedDims
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit workflow.')
      }

      setSuccessWorkflow(data.workflow)
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={handle} />

      <main className="flex-grow flex flex-col items-center justify-start py-10 px-4 md:px-8">
        <div className="w-full max-w-3xl">
          {/* Back button */}
          <Link href="/catalog" className="inline-flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-text-primary mb-6 transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
            BACK_TO_CATALOG
          </Link>

          {!successWorkflow ? (
            <div className="bg-bg-panel border border-border-primary rounded-[12px] p-6 md:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#2B5FFF] to-[#FF457E]" />
              
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight mb-2">Build Custom BYOW Workflow</h1>
                  <p className="text-sm text-text-secondary">
                    Create a customized, professional AI execution process. Your workflow will go through an AI-ready quality gate and will be instantly usable in your private Workspace.
                  </p>
                </div>
                <div className="p-2.5 bg-bg-surface border border-border-primary rounded-[8px] flex items-center justify-center text-[#2B5FFF]">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
              </div>

              {errorMsg && (
                <div className="mb-6 p-4 bg-red-950/30 border border-red-500/30 rounded-[8px] flex items-start gap-3 text-sm text-red-200">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-red-500" />
                  <div>
                    <span className="font-bold">Quality Gate Denied:</span> {errorMsg}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-xs font-mono tracking-wider uppercase text-text-secondary mb-2">
                    Workflow Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="title"
                    required
                    placeholder="e.g. Multi-Agent Competitor PRD Analyzer"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary rounded-[8px] px-4 py-2.5 text-sm placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all"
                  />
                  <div className="mt-1 text-[11px] text-text-secondary flex justify-between font-mono">
                    <span>Quality requirement: &ge; 5 characters</span>
                    <span className={title.trim().length >= 5 ? 'text-green-500' : 'text-text-secondary'}>
                      {title.trim().length} chars
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="description" className="block text-xs font-mono tracking-wider uppercase text-text-secondary mb-2">
                    Workflow Description / System Instructions <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="description"
                    required
                    rows={4}
                    placeholder="Provide a step-by-step description of the AI pipeline logic, system prompts, safety gates, and delimiters to be used."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary rounded-[8px] px-4 py-2.5 text-sm placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all resize-none"
                  />
                  <div className="mt-1 text-[11px] text-text-secondary flex justify-between font-mono">
                    <span>Quality requirement: &ge; 10 characters</span>
                    <span className={description.trim().length >= 10 ? 'text-green-500' : 'text-text-secondary'}>
                      {description.trim().length} chars
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="expectedArtifact" className="block text-xs font-mono tracking-wider uppercase text-text-secondary mb-2">
                    Expected Artifact Type / Structure <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="expectedArtifact"
                    required
                    placeholder="e.g. JSON-formatted Competitor Audit Matrix or XML Delimited Specification"
                    value={expectedArtifact}
                    onChange={(e) => setExpectedArtifact(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary rounded-[8px] px-4 py-2.5 text-sm placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all"
                  />
                  <div className="mt-1 text-[11px] text-text-secondary flex justify-between font-mono">
                    <span>Quality requirement: &ge; 3 characters</span>
                    <span className={expectedArtifact.trim().length >= 3 ? 'text-green-500' : 'text-text-secondary'}>
                      {expectedArtifact.trim().length} chars
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono tracking-wider uppercase text-text-secondary mb-3">
                    Target Capability Dimensions <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {AVAILABLE_DIMENSIONS.map((dim) => {
                      const isSelected = selectedDims.includes(dim)
                      return (
                        <button
                          key={dim}
                          type="button"
                          onClick={() => toggleDimension(dim)}
                          className={`flex items-center gap-3 p-3 rounded-[8px] border text-left text-xs font-medium transition-all ${
                            isSelected
                              ? 'bg-[#2B5FFF]/10 border-[#2B5FFF] text-text-primary'
                              : 'bg-bg-surface border-border-primary hover:border-text-secondary text-text-secondary'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-[#2B5FFF] border-[#2B5FFF] text-white' : 'border-border-primary'
                          }`}>
                            {isSelected && <span className="text-[10px]">✓</span>}
                          </div>
                          {dim}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-border-primary flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-text-secondary">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span>Validated by local execution quality checker.</span>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#2B5FFF] hover:bg-[#2B5FFF]/90 text-white rounded-[6px] px-6 py-2.5 text-xs font-mono tracking-wider font-bold transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? 'VALIDATING...' : 'PUBLISH_WORKFLOW'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-bg-panel border border-green-500/30 rounded-[12px] p-8 shadow-2xl relative overflow-hidden text-center flex flex-col items-center">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-green-500" />
              
              <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <h2 className="text-xl font-bold mb-2">BYOW Custom Workflow Approved!</h2>
              <p className="text-sm text-text-secondary max-w-md mb-8">
                Your custom workflow <strong className="text-text-primary">"{successWorkflow.title}"</strong> successfully passed the quality gate and is ready for execution.
              </p>

              <div className="w-full bg-bg-surface border border-border-primary rounded-[8px] p-5 text-left mb-8 max-w-xl">
                <div className="text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1">Workflow Spec</div>
                <div className="font-bold text-sm mb-3">{successWorkflow.title}</div>
                
                <div className="text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1">Dimensions Measured</div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {successWorkflow.dimensions.map((d: string) => (
                    <span key={d} className="bg-bg-panel border border-border-primary rounded-[4px] px-2 py-0.5 text-[10px] font-mono text-text-secondary">
                      {d}
                    </span>
                  ))}
                </div>

                <div className="text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1">Expected Output</div>
                <div className="text-xs text-text-secondary font-mono bg-bg-panel p-2.5 rounded border border-border-primary">
                  {successWorkflow.expected_artifact}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setSuccessWorkflow(null)
                    setTitle('')
                    setDescription('')
                    setExpectedArtifact('')
                    setSelectedDims([])
                  }}
                  className="bg-bg-surface border border-border-primary text-text-primary rounded-[6px] px-5 py-2.5 text-xs font-mono tracking-wider hover:bg-bg-panel transition-all cursor-pointer"
                >
                  CREATE_ANOTHER
                </button>
                <Link
                  href="/catalog"
                  className="bg-[#2B5FFF] text-white rounded-[6px] px-5 py-2.5 text-xs font-mono tracking-wider hover:bg-[#2B5FFF]/90 transition-all font-bold"
                >
                  GO_TO_CATALOG
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
