'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, AlertCircle, RefreshCw, ChevronRight, X, Sparkles, HelpCircle } from 'lucide-react'

interface RoadmapItem {
  id: string
  title: string
  description: string
  type: string
  status: 'assigned' | 'completed' | 'skipped'
  rationale: string
  dimension: string
  sequence_order: number
  expected_delta: number
}

interface RoadmapClientProps {
  initialItems: RoadmapItem[]
  userProfession: string
}

export function RoadmapClient({ initialItems, userProfession }: RoadmapClientProps) {
  const router = useRouter()
  const [items, setItems] = useState<RoadmapItem[]>(initialItems)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [actioningId, setActioningId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [infoMsg, setInfoMsg] = useState<string | null>(null)

  const handleCompleteItem = async (id: string) => {
    if (actioningId) return
    setActioningId(id)
    setErrorMsg(null)
    setInfoMsg(null)

    try {
      const res = await fetch(`/api/roadmap/items/${id}/complete`, {
        method: 'POST',
      })

      if (res.ok) {
        const json = await res.json()
        if (json.data) {
          setItems(prev =>
            prev.map(item => (item.id === id ? { ...item, status: 'completed' } : item))
          )
          setInfoMsg(`Milestone "${json.data.title}" completed successfully!`)
        }
      } else {
        const json = await res.json().catch(() => ({}))
        setErrorMsg(json.error || 'Failed to complete milestone')
      }
    } catch (err) {
      console.error('Error completing item:', err)
      setErrorMsg('Failed to complete milestone due to a network error.')
    } finally {
      setActioningId(null)
    }
  }

  const handleSkipItem = async (id: string) => {
    if (actioningId) return
    setActioningId(id)
    setErrorMsg(null)
    setInfoMsg(null)

    try {
      const res = await fetch(`/api/roadmap/items/${id}/skip`, {
        method: 'POST',
      })

      if (res.ok) {
        const json = await res.json()
        if (json.data) {
          setItems(prev =>
            prev.map(item => (item.id === id ? { ...item, status: 'skipped' } : item))
          )
          setInfoMsg(`Milestone "${json.data.title}" skipped.`)
        }
      } else {
        const json = await res.json().catch(() => ({}))
        setErrorMsg(json.error || 'Failed to skip milestone')
      }
    } catch (err) {
      console.error('Error skipping item:', err)
      setErrorMsg('Failed to skip milestone due to a network error.')
    } finally {
      setActioningId(null)
    }
  }

  const handleRegenerate = async (bypass = false) => {
    if (isRegenerating) return
    setIsRegenerating(true)
    setErrorMsg(null)
    setInfoMsg(null)

    try {
      const res = await fetch('/api/roadmap/regenerate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(bypass ? { 'x-bypass-cadence': 'true' } : {}),
        },
        body: JSON.stringify({ profession: userProfession }),
      })

      const json = await res.json().catch(() => ({}))

      if (res.status === 429) {
        // Cadence lock error
        setErrorMsg(
          `REGEN_LOCKED: Roadmap regeneration is limited to once every 24 hours to prevent thrashing.`
        )
      } else if (res.ok && json.data) {
        setItems(json.data.items || [])
        setInfoMsg('Roadmap regenerated successfully based on your profession and current scores.')
      } else {
        setErrorMsg(json.error || 'Failed to regenerate roadmap')
      }
    } catch (err) {
      console.error('Error regenerating roadmap:', err)
      setErrorMsg('Failed to regenerate roadmap due to a network error.')
    } finally {
      setIsRegenerating(false)
    }
  }

  return (
    <div className="flex-grow p-6 md:p-8 max-w-[900px] w-full mx-auto flex flex-col gap-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
            Personalized Capability Plan
          </h1>
          <p className="text-sm text-text-secondary font-mono mt-1">
            An uncertainty-driven sequence of real-work milestones.
          </p>
        </div>

        {/* Regenerate Button using the SINGLE Ember accent color (#E1562A) */}
        <button
          onClick={() => handleRegenerate(false)}
          disabled={isRegenerating}
          className="bg-[#E1562A] hover:bg-[#c8461b] text-white font-mono text-xs font-bold py-2.5 px-4 rounded-[6px] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40 select-none self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
          {isRegenerating ? 'RECOMPUTING...' : 'REGENERATE_PLAN'}
        </button>
      </div>

      {/* Action Status Banners */}
      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-[6px] flex items-start gap-3 relative">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1 text-sm">
            <span className="font-bold font-mono">ACTION_ERROR</span>
            <p className="leading-relaxed">{errorMsg}</p>
            {errorMsg.includes('REGEN_LOCKED') && (
              <button
                onClick={() => handleRegenerate(true)}
                className="text-xs text-[#2B5FFF] hover:underline font-mono mt-1 text-left flex items-center gap-1"
              >
                Force bypass check (Developer override) <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="absolute top-4 right-4 text-text-secondary hover:text-text-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {infoMsg && (
        <div className="bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] p-4 rounded-[6px] flex items-start gap-3 relative">
          <Sparkles className="w-5 h-5 shrink-0 mt-0.5 text-[#2B5FFF]" />
          <div className="flex flex-col gap-1 text-sm">
            <span className="font-bold font-mono">SYSTEM_NOTIFICATION</span>
            <p className="leading-relaxed">{infoMsg}</p>
          </div>
          <button
            onClick={() => setInfoMsg(null)}
            className="absolute top-4 right-4 text-text-secondary hover:text-text-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Roadmap Timeline Container */}
      <div className="bg-bg-surface border border-border-primary rounded-lg p-6 md:p-8 flex flex-col gap-8">
        {items.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center gap-4">
            <CompassIcon className="w-12 h-12 text-text-secondary animate-pulse" />
            <div className="flex flex-col gap-1">
              <p className="text-sm text-text-primary font-bold">Plan is empty</p>
              <p className="text-xs text-text-secondary max-w-[320px] leading-relaxed mx-auto">
                No roadmap milestones are currently generated. Click regenerate above to build your custom milestones.
              </p>
            </div>
          </div>
        ) : (
          <div className="relative border-l border-border-primary ml-4 md:ml-6 pl-6 md:pl-8 flex flex-col gap-12">
            {items.map((item, idx) => {
              const numStr = String(idx + 1).padStart(2, '0')
              const isAssigned = item.status === 'assigned'
              const isCompleted = item.status === 'completed'
              const isSkipped = item.status === 'skipped'

              return (
                <div key={item.id} className="relative group">
                  {/* Timeline bullet */}
                  <div
                    className={`absolute -left-[39px] md:-left-[47px] top-1.5 w-6 h-6 rounded-full flex items-center justify-center font-mono text-[10px] font-bold border transition-all ${
                      isCompleted
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500'
                        : isSkipped
                        ? 'bg-bg-panel border-border-primary text-text-secondary'
                        : 'bg-bg-base border-[#2B5FFF] text-[#2B5FFF] shadow-[0_0_8px_rgba(43,95,255,0.2)]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : numStr}
                  </div>

                  {/* Milestone Card */}
                  <div
                    className={`flex flex-col gap-4 p-5 md:p-6 rounded-lg border transition-all ${
                      isCompleted
                        ? 'bg-emerald-500/[0.02] border-emerald-500/10 opacity-75 hover:opacity-90'
                        : isSkipped
                        ? 'bg-bg-panel/40 border-border-primary opacity-50'
                        : 'bg-bg-surface border-border-primary hover:border-border-primary/80'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-bg-panel text-text-secondary border border-border-primary">
                          {item.type.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-[#2B5FFF]">
                          {item.dimension}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-text-secondary">
                        EST_DELTA: +{item.expected_delta}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex flex-col gap-2">
                      <h3
                        className={`text-lg font-bold ${
                          isSkipped ? 'line-through text-text-secondary' : 'text-text-primary'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          isSkipped ? 'text-text-secondary/75' : 'text-text-secondary'
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>

                    {/* Rationale Section */}
                    {item.rationale && !isSkipped && (
                      <div className="bg-bg-base/20 border border-border-secondary rounded-md p-3.5 flex flex-col gap-1">
                        <span className="text-[10px] font-mono text-[#2B5FFF] uppercase tracking-wider font-bold">
                          Why this next:
                        </span>
                        <p className="text-xs text-text-secondary leading-normal italic">
                          "{item.rationale}"
                        </p>
                      </div>
                    )}

                    {/* Action buttons (only for assigned items) */}
                    {isAssigned && (
                      <div className="flex items-center justify-end gap-3 mt-2 border-t border-border-secondary pt-4">
                        <button
                          onClick={() => handleSkipItem(item.id)}
                          disabled={actioningId !== null}
                          className="bg-bg-base/20 hover:bg-bg-base/40 text-text-secondary hover:text-text-primary font-mono text-[10px] font-bold py-2 px-3 rounded transition-all cursor-pointer disabled:opacity-40"
                        >
                          SKIP_MILESTONE
                        </button>
                        <button
                          onClick={() => router.push(`/workspace/${item.id}`)}
                          className="bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white font-mono text-[10px] font-bold py-2 px-3 rounded transition-all flex items-center gap-1 cursor-pointer"
                        >
                          LAUNCH_WORKSPACE
                        </button>
                      </div>
                    )}

                    {/* Status Badge */}
                    {!isAssigned && (
                      <div className="flex items-center justify-end mt-2 font-mono text-[10px]">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            isCompleted
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                              : 'bg-bg-panel border-border-primary text-text-secondary'
                          }`}
                        >
                          {item.status.toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function CompassIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}
