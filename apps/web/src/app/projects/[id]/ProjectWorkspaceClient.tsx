'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Folder, 
  CheckCircle2, 
  FileText, 
  Award, 
  Sparkles, 
  ChevronRight, 
  Clock, 
  ShieldCheck, 
  AlertTriangle 
} from 'lucide-react'

interface Attempt {
  id: string
  challenge_id: string
  status: string
  created_at: string
  project_id: string | null
  // RPC returns a single artifact object (not array)
  artifact: {
    id: string
    solution_text: string
    review_result: any
    confidential: boolean
    created_at: string
  } | null
}

interface ProjectWorkspaceClientProps {
  projectId: string
  initialProject: {
    id: string
    title: string
    description: string
    status: string
    created_at: string
  }
  initialAttempts: Attempt[]
  roadmapItems: any[]
}

export function ProjectWorkspaceClient({
  projectId,
  initialProject,
  initialAttempts,
  roadmapItems
}: ProjectWorkspaceClientProps) {
  const router = useRouter()
  const [project, setProject] = useState(initialProject)
  const [attempts, setAttempts] = useState<Attempt[]>(initialAttempts)
  const [isCompleting, setIsCompleting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Define our 3 standard milestones
  const milestoneSpecs = [
    {
      title: 'Structured Schema Extraction',
      phase: 'SPECIFICATION_PHASE',
      description: 'Define validation schemas and format rules for unstructured AI processing.',
      dimension: 'Foundations & Prompting'
    },
    {
      title: 'Multi-Agent API Pipelines',
      phase: 'PIPELINE_ORCHESTRATION',
      description: 'Orchestrate multi-step LLM operations with isolated state structures.',
      dimension: 'Workflow & Automation'
    },
    {
      title: 'Critical Code Audit & Safety Gates',
      phase: 'DEFENSIVE_AUDITING',
      description: 'Implement safety delimiters and defensive guardrails against prompt injection.',
      dimension: 'Judgment & Governance'
    }
  ]

  // Map database roadmap items to milestones
  const milestones = milestoneSpecs.map(spec => {
    const item = roadmapItems.find((r: any) => r.title.toLowerCase() === spec.title.toLowerCase())
    // attempt.challenge_id holds the roadmap item id; artifact is nested directly
    const attempt = item ? attempts.find(a => a.challenge_id === item.id) : null
    const artifact = attempt?.artifact || null

    return {
      ...spec,
      roadmapItem: item || null,
      attempt,
      artifact
    }
  })

  const completedCount = milestones.filter(m => m.attempt?.status === 'completed').length
  const allCompleted = completedCount === milestones.length

  const handleCompleteProject = async () => {
    setErrorMsg(null)
    setIsCompleting(true)

    try {
      const res = await fetch(`/api/projects/${projectId}/complete`, {
        method: 'POST'
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to complete project.')
      }

      setProject({
        ...project,
        status: 'completed'
      })
      router.refresh()
    } catch (err: any) {
      setErrorMsg(err.message)
    } finally {
      setIsCompleting(false)
    }
  }

  // Calculate project summary stats
  const averageScore = milestones.reduce((acc, m) => {
    const score = m.artifact?.review_result?.score || 0
    return acc + score
  }, 0) / (completedCount || 1)

  return (
    <div className="flex-grow max-w-5xl w-full mx-auto py-10 px-4 md:px-8 flex flex-col justify-start">
      {/* Back button */}
      <Link href="/projects" className="inline-flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-text-primary mb-6 transition-all">
        <ArrowLeft className="w-3.5 h-3.5" />
        BACK_TO_PROJECTS
      </Link>

      {/* Project Header */}
      <div className="bg-bg-panel border border-border-primary rounded-[12px] p-6 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#2B5FFF] to-[#FF457E]" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 rounded-[8px] text-[#2B5FFF]">
              <Folder className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">{project.title}</h1>
              <p className="text-xs text-text-secondary">
                Started {new Date(project.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div>
            {project.status === 'completed' ? (
              <span className="bg-green-500/10 border border-green-500/20 text-green-500 rounded-full px-3 py-1 text-xs font-mono font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                COMPLETED
              </span>
            ) : (
              <span className="bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] rounded-full px-3 py-1 text-xs font-mono font-bold flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                ACTIVE_WORKSPACE
              </span>
            )}
          </div>
        </div>

        <p className="text-sm text-text-secondary max-w-3xl mb-6">
          {project.description || 'No project description provided.'}
        </p>

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-text-secondary font-mono">PROJECT_COMPLETION_PROGRESS</span>
            <span className="font-bold">{completedCount} of 3 Milestones</span>
          </div>
          <div className="w-full h-2 bg-bg-surface border border-border-primary rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${
                project.status === 'completed' ? 'bg-green-500' : 'bg-[#2B5FFF]'
              }`}
              style={{ width: `${(completedCount / 3) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Completion Banner */}
      {project.status === 'completed' && (
        <div className="bg-green-950/20 border border-green-500/30 rounded-[12px] p-6 mb-8 text-center flex flex-col items-center justify-center">
          <Award className="w-12 h-12 text-green-500 mb-3" />
          <h2 className="text-lg font-bold mb-1">Project Milestone Suite Certified</h2>
          <p className="text-xs text-text-secondary max-w-md mb-4">
            Congratulations! You have completed all milestones for {project.title}. Your custom capability snapshot has been permanently frozen.
          </p>
          <div className="bg-bg-panel border border-border-primary rounded-[8px] py-3 px-6 flex gap-8">
            <div className="text-center">
              <div className="text-[10px] font-mono text-text-secondary">AVERAGE_SCORE</div>
              <div className="text-lg font-bold text-green-500">{Math.round(averageScore)}%</div>
            </div>
            <div className="border-r border-border-primary" />
            <div className="text-center">
              <div className="text-[10px] font-mono text-text-secondary">MILESTONES</div>
              <div className="text-lg font-bold text-green-500">3 / 3</div>
            </div>
          </div>
        </div>
      )}

      {/* Milestones Checklist */}
      <h2 className="text-xs font-mono tracking-wider uppercase text-text-secondary mb-4">Project Milestones</h2>
      <div className="space-y-6 mb-8">
        {milestones.map((m, index) => {
          const isCompleted = m.attempt?.status === 'completed'
          return (
            <div 
              key={index}
              className={`bg-bg-panel border rounded-[12px] p-5 flex flex-col md:flex-row justify-between gap-6 transition-all ${
                isCompleted ? 'border-green-500/20' : 'border-border-primary'
              }`}
            >
              <div className="flex-grow">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-[10px] bg-bg-surface border border-border-primary rounded-[4px] px-2 py-0.5 text-text-secondary">
                    {m.phase}
                  </span>
                  <span className="text-[10px] text-text-secondary font-mono">
                    {m.dimension}
                  </span>
                </div>

                <h3 className="font-bold text-base mb-1">{m.title}</h3>
                <p className="text-xs text-text-secondary mb-4">{m.description}</p>

                {isCompleted && m.artifact && (
                  <div className="bg-bg-surface border border-border-primary rounded-[8px] p-4 text-xs">
                    <div className="flex items-center justify-between mb-2 pb-2 border-b border-border-primary">
                      <span className="font-mono text-[10px] text-text-secondary flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        SUBMITTED_ARTIFACT
                      </span>
                      <span className="font-mono font-bold text-green-500">
                        SCORE: {m.artifact.review_result?.score}%
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <div className="text-[10px] font-mono text-text-secondary mb-1">STRENGTHS</div>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {m.artifact.review_result?.strengths?.map((s: string) => (
                          <li key={s} className="text-text-primary text-[11px]">{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono text-text-secondary mb-1 font-bold">RECOMMENDATIONS</div>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {m.artifact.review_result?.recommendations?.map((r: string) => (
                          <li key={r} className="text-text-secondary text-[11px]">{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              <div className="shrink-0 flex items-center md:justify-end">
                {isCompleted ? (
                  <div className="flex items-center gap-1.5 text-green-500 text-xs font-mono font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    COMPLETED
                  </div>
                ) : project.status === 'completed' ? (
                  <div className="text-text-secondary text-xs font-mono">
                    LOCKED
                  </div>
                ) : m.roadmapItem ? (
                  <Link
                    href={`/workspace/${m.roadmapItem.id}?projectId=${projectId}`}
                    className="inline-flex items-center gap-1.5 bg-bg-surface border border-border-primary hover:border-[#2B5FFF] text-text-primary hover:text-[#2B5FFF] rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider font-bold transition-all"
                  >
                    LAUNCH_WORKSPACE
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <div className="text-red-500 text-xs font-mono flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 animate-bounce" />
                    CHALLENGE_UNAVAILABLE
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Complete Project CTA */}
      {allCompleted && project.status === 'active' && (
        <div className="bg-[#2B5FFF]/5 border border-[#2B5FFF]/20 rounded-[12px] p-6 text-center flex flex-col items-center">
          <Sparkles className="w-8 h-8 text-[#2B5FFF] mb-3 animate-pulse" />
          <h3 className="font-bold mb-1">All Milestones Complete!</h3>
          <p className="text-xs text-text-secondary max-w-sm mb-4">
            You have successfully finalized all three project components. Click below to freeze the code state and finalize this project.
          </p>
          
          {errorMsg && (
            <div className="mb-4 text-xs text-red-500 font-mono">
              Error: {errorMsg}
            </div>
          )}

          <button
            onClick={handleCompleteProject}
            disabled={isCompleting}
            className="bg-[#2B5FFF] hover:bg-[#2B5FFF]/90 text-white rounded-[6px] px-6 py-2.5 text-xs font-mono tracking-wider font-bold transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-[#2B5FFF]/15"
          >
            {isCompleting ? 'FINALIZING...' : 'COMPLETE_PROJECT'}
          </button>
        </div>
      )}
    </div>
  )
}
