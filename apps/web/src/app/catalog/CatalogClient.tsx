'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, Code, Award, CheckCircle2, ChevronRight, Compass } from 'lucide-react'

interface RoadmapItem {
  id: string
  title: string
  description: string
  type: string
  status: string
  dimension: string
  expected_delta: number
}

interface CatalogClientProps {
  roadmapItems: RoadmapItem[]
  userProfession: string
}

export function CatalogClient({ roadmapItems, userProfession }: CatalogClientProps) {
  const router = useRouter()
  const [activeTrack, setActiveTrack] = useState<string>(
    userProfession === 'pm' ? 'pm' : userProfession === 'mkt' ? 'mkt' : 'dev'
  )

  // Hardcoded master challenge list to render the catalog
  const challenges = [
    {
      id: 'dev-1',
      track: 'dev',
      title: 'Structured Schema Extraction',
      description: 'Instruct LLMs to extract schema-compliant logs and validate outputs programmatically.',
      dimension: 'Foundations & Prompting',
      expected_delta: 0.15,
    },
    {
      id: 'dev-2',
      track: 'dev',
      title: 'Multi-Agent API Pipelines',
      description: 'Run scripts chaining API requests with local memory, retries, and structured RAG constraints.',
      dimension: 'Workflow & Automation',
      expected_delta: 0.20,
    },
    {
      id: 'dev-3',
      track: 'dev',
      title: 'Critical Code Audit & Safety Gates',
      description: 'Enforce input verification and audit generated code for vulnerabilities before deployment.',
      dimension: 'Judgment & Governance',
      expected_delta: 0.18,
    },
    {
      id: 'pm-1',
      track: 'pm',
      title: 'Spec Framing & PRD Validation',
      description: 'Structure system constraints and extract feature matrices from unstructured customer interviews.',
      dimension: 'Foundations & Prompting',
      expected_delta: 0.15,
    },
    {
      id: 'pm-2',
      track: 'pm',
      title: 'Automated Competitive Audit',
      description: 'Chain API calls to parse competitor logs and run structured alignment analysis.',
      dimension: 'Workflow & Automation',
      expected_delta: 0.20,
    },
    {
      id: 'pm-3',
      track: 'pm',
      title: 'Agentic Product Prioritization',
      description: 'Evaluate features using multi-criteria reasoning models under strict safety policies.',
      dimension: 'Judgment & Governance',
      expected_delta: 0.18,
    },
    {
      id: 'mkt-1',
      track: 'mkt',
      title: 'Copy Variation & Audience Alignment',
      description: 'Instruct models with exact customer personas and voice constraints to prevent generic output.',
      dimension: 'Foundations & Prompting',
      expected_delta: 0.15,
    },
    {
      id: 'mkt-2',
      track: 'mkt',
      title: 'High-Volume Campaign Pipeline',
      description: 'Run a batch API script to localize 50 ad copies and audit them automatically.',
      dimension: 'Workflow & Automation',
      expected_delta: 0.20,
    },
    {
      id: 'mkt-3',
      track: 'mkt',
      title: 'Governance & Output Compliance',
      description: 'Vet output copies against strict ethical and safety rules before public publishing.',
      dimension: 'Judgment & Governance',
      expected_delta: 0.18,
    },
  ]

  const filteredChallenges = challenges.filter(c => c.track === activeTrack)

  // Find matching roadmap item for a catalog challenge
  const getRoadmapMatch = (title: string) => {
    return roadmapItems.find(
      item => item.title.toLowerCase().trim() === title.toLowerCase().trim()
    )
  }

  return (
    <div className="flex-grow p-6 md:p-8 max-w-[1000px] w-full mx-auto flex flex-col gap-6">
      {/* Catalog Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
            Workflow Challenges Catalog
          </h1>
          <p className="text-sm text-text-secondary font-mono mt-1">
            Explore and launch capability challenges across professional paths.
          </p>
        </div>
        <div className="shrink-0">
          <button
            onClick={() => router.push('/workflows/byow')}
            className="inline-flex items-center gap-2 bg-[#FF457E] hover:bg-[#FF457E]/95 text-white rounded-[6px] px-4 py-2.5 text-xs font-mono font-bold tracking-wider transition-all cursor-pointer shadow-lg shadow-[#FF457E]/15"
          >
            BUILD_CUSTOM_WORKFLOW
          </button>
        </div>
      </div>

      {/* Track Tabs */}
      <div className="flex border-b border-border-primary gap-4 font-mono text-xs font-bold">
        <button
          onClick={() => setActiveTrack('dev')}
          className={`pb-3 px-1 transition-all border-b-2 cursor-pointer ${
            activeTrack === 'dev'
              ? 'border-[#2B5FFF] text-[#2B5FFF]'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          DEVELOPER_TRACK
        </button>
        <button
          onClick={() => setActiveTrack('pm')}
          className={`pb-3 px-1 transition-all border-b-2 cursor-pointer ${
            activeTrack === 'pm'
              ? 'border-[#2B5FFF] text-[#2B5FFF]'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          PRODUCT_MANAGER_TRACK
        </button>
        <button
          onClick={() => setActiveTrack('mkt')}
          className={`pb-3 px-1 transition-all border-b-2 cursor-pointer ${
            activeTrack === 'mkt'
              ? 'border-[#2B5FFF] text-[#2B5FFF]'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          MARKETER_TRACK
        </button>
      </div>

      {/* Challenge Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredChallenges.map(challenge => {
          const match = getRoadmapMatch(challenge.title)
          const isAssigned = match?.status === 'assigned'
          const isCompleted = match?.status === 'completed'
          const isSkipped = match?.status === 'skipped'

          return (
            <div
              key={challenge.id}
              className={`bg-bg-surface border border-border-primary rounded-lg p-5 flex flex-col gap-4 justify-between transition-all hover:border-border-primary/80 ${
                isCompleted ? 'opacity-85' : ''
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono font-bold text-[#2B5FFF]">
                    {challenge.dimension.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-mono text-text-secondary">
                    +{challenge.expected_delta} DELTA
                  </span>
                </div>

                <h3 className="text-md font-bold text-text-primary leading-tight">
                  {challenge.title}
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {challenge.description}
                </p>
              </div>

              <div className="pt-3 border-t border-border-secondary flex items-center justify-between">
                {isCompleted ? (
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> COMPLETED
                  </span>
                ) : isSkipped ? (
                  <span className="text-[10px] font-mono text-text-secondary">
                    SKIPPED
                  </span>
                ) : isAssigned ? (
                  <button
                    onClick={() => router.push(`/workspace/${match.id}`)}
                    className="w-full bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white font-mono text-[10px] font-bold py-2 px-3 rounded flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    LAUNCH_WORKSPACE <ChevronRight className="w-3 h-3" />
                  </button>
                ) : (
                  <span className="text-[10px] font-mono text-text-secondary italic flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-text-secondary" />
                    NOT IN ROADMAP
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
