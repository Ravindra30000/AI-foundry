'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface DimensionData {
  score: number
  ci_low: number
  ci_high: number
}

interface ScoreDNA {
  composite?: number
  ci_low?: number
  ci_high?: number
  level?: string
  is_cold_start?: boolean
  dimensions?: Record<string, DimensionData>
}

export default function ScoreRevealPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [scoreData, setScoreData] = useState<ScoreDNA | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  // 1. Calibrate step and load score snapshot
  useEffect(() => {
    async function checkStepAndLoadScore() {
      try {
        const meRes = await fetch('/api/me')
        if (!meRes.ok) throw new Error('Failed to fetch user profile')
        
        const meData = await meRes.json()
        if (meData.onboarding_step && meData.onboarding_step !== 'score-reveal') {
          if (meData.onboarding_step === 'completed') {
            router.replace('/today')
            return
          } else if (meData.onboarding_step !== 'profession' && meData.onboarding_step !== 'profile' && meData.onboarding_step !== 'consent' && meData.onboarding_step !== 'assessment') {
            router.replace(`/onboarding/${meData.onboarding_step}`)
            return
          }
        }

        // Fetch score snapshot
        const scoreRes = await fetch('/api/readiness/me')
        if (!scoreRes.ok) throw new Error('Failed to fetch readiness score')

        const data: ScoreDNA = await scoreRes.json()

        // If the outbox worker hasn't processed the event yet, data.is_cold_start might be true.
        // We poll/retry up to 10 times to let the background worker compile the score.
        if (data.is_cold_start && retryCount < 10) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1)
          }, 1500)
        } else {
          setScoreData(data)
          setLoading(false)
        }
      } catch (err) {
        console.error(err)
        setLoading(false)
      }
    }

    checkStepAndLoadScore()
  }, [router, retryCount])

  const handleContinue = async () => {
    try {
      setSubmitting(true)
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onboarding_step: 'roadmap-intro',
        }),
      })

      if (res.ok) {
        router.push('/onboarding/roadmap-intro')
      } else {
        const errorData = await res.json()
        alert(errorData.error || 'Failed to update onboarding step. Please try again.')
      }
    } catch (err) {
      console.error('Failed to submit step:', err)
      alert('An error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-[#0B0C0E] text-white p-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-10 h-10 border-4 border-[#2B5FFF] border-t-transparent rounded-full animate-spin mb-2"></div>
          <p className="text-base font-bold tracking-tight">Generating Score DNA...</p>
          <p className="text-xs text-[#8A8F98]">Analyzing your responses against standard readiness benchmarks.</p>
        </div>
      </div>
    )
  }

  const compositeScore = Math.round(scoreData?.composite ?? 50)
  const tierName = scoreData?.level || 'AI Practitioner'
  
  // Format dimension name for UI
  const formatDimension = (dim: string) => {
    return dim.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  }

  // Get description for each dimension
  const getDimensionDesc = (dim: string) => {
    const descs: Record<string, string> = {
      'Foundations': 'Core understanding of LLM mechanics and limitations.',
      'Prompting & Direction': 'Ability to instruct models effectively using patterns.',
      'Workflow Maturity': 'Structuring complex sequences, reviews, and loops.',
      'Automation & Leverage': 'Scaling logic using APIs, batching, and scripts.',
      'Judgment & Decision-Making': 'Critically auditing, vetting, and refining AI output.',
      'Ethics, Safety & Governance': 'Safeguarding applications from abuse or leaks.',
      'Collaboration & Diffusion': 'Onboarding, sharing tools, and fostering AI habits.',
      'Reflection & Habit': 'Periodically auditing workflows and adopting new models.'
    }
    return descs[dim] || 'Capability level within this dimension.'
  }

  return (
    <div className="flex-grow flex items-center justify-center p-6 md:p-12 bg-[#0B0C0E] text-white">
      <main className="w-full max-w-[840px] flex flex-col gap-10">
        {/* Top Header */}
        <header className="flex flex-col gap-2 w-full text-center">
          <div className="text-xs tracking-wider font-semibold text-[#8A8F98] uppercase">
            Baseline Calibration Complete
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Your AI Readiness Profile
          </h1>
        </header>

        {/* Central Display: Big Score Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <div className="md:col-span-1 bg-[#14161A] border border-[#1F2226] rounded-xl p-8 flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-[#2B5FFF]/5 to-transparent pointer-events-none"></div>
            <span className="text-xs tracking-widest font-mono font-bold text-[#2B5FFF] uppercase">
              Composite Score
            </span>
            <div className="relative flex items-center justify-center">
              {/* Outer Glow Ring */}
              <div className="w-32 h-32 rounded-full border border-[#2B5FFF]/20 flex items-center justify-center shadow-[0_0_32px_rgba(43,95,255,0.15)] bg-[#0B0C0E]/50">
                <span className="text-5xl font-black font-mono tracking-tighter text-white">
                  {compositeScore}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-lg font-bold text-white leading-tight">{tierName}</span>
              <span className="text-xs text-[#8A8F98]">Confidence Interval: {Math.round(scoreData?.ci_low ?? 0)} - {Math.round(scoreData?.ci_high ?? 0)}</span>
            </div>
          </div>

          <div className="md:col-span-2 bg-[#14161A] border border-[#1F2226] rounded-xl p-8 flex flex-col justify-center gap-5">
            <h3 className="text-lg font-bold text-white">Calibration Rationale</h3>
            <p className="text-sm text-[#8A8F98] leading-relaxed">
              Your score represents your capability across 8 core dimensions evaluated against standard industry roles. As an AI Practitioner, you show strong initial mastery in foundational reasoning and scenario evaluation.
            </p>
            <div className="p-4 rounded-lg bg-[#2B5FFF]/5 border border-[#2B5FFF]/10 flex items-start gap-3">
              <span className="material-symbols-outlined text-[#2B5FFF] text-xl font-light mt-0.5 select-none">info</span>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-white">Precision Metrics</span>
                <span className="text-xs text-[#8A8F98] leading-normal">
                  The horizontal tracks below display the exact confidence range for each capability. Additional challenge submissions will narrow these ranges to increase precision.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown List */}
        <section className="flex flex-col gap-5">
          <h3 className="text-sm font-semibold tracking-wider text-[#8A8F98] uppercase">
            Dimension Breakdown & Uncertainty
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scoreData?.dimensions &&
              Object.entries(scoreData.dimensions).map(([dim, data]) => {
                const roundedScore = Math.round(data.score)
                const low = Math.round(data.ci_low)
                const high = Math.round(data.ci_high)
                
                // Track positions in percent
                const leftPos = Math.max(0, low)
                const widthPos = Math.max(2, Math.min(100 - leftPos, high - low))

                return (
                  <div
                    key={dim}
                    className="bg-[#14161A] border border-[#1F2226] rounded-lg p-5 flex flex-col gap-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-1 max-w-[80%]">
                        <span className="text-sm font-bold text-white">{formatDimension(dim)}</span>
                        <span className="text-[11px] text-[#8A8F98] leading-normal">
                          {getDimensionDesc(formatDimension(dim))}
                        </span>
                      </div>
                      <span className="text-sm font-bold font-mono text-[#2B5FFF]">{roundedScore}</span>
                    </div>

                    {/* Horizontal uncertainty tracker */}
                    <div className="flex flex-col gap-1 pt-1">
                      <div className="relative w-full h-1 bg-[#1F2226] rounded-full overflow-visible">
                        {/* Highlighting the confidence interval range */}
                        <div
                          className="absolute h-full bg-[#2B5FFF]/40 rounded-full"
                          style={{ left: `${leftPos}%`, width: `${widthPos}%` }}
                        ></div>
                        {/* Dot indicating the main score value */}
                        <div
                          className="absolute w-2 h-2 -top-0.5 bg-[#2B5FFF] rounded-full shadow-[0_0_8px_rgba(43,95,255,1)]"
                          style={{ left: `${roundedScore}%`, transform: 'translateX(-50%)' }}
                        ></div>
                      </div>
                      <div className="flex justify-between items-center text-[9px] font-mono text-[#5C6066]">
                        <span>0</span>
                        <span>{low} - {high}</span>
                        <span>100</span>
                      </div>
                    </div>
                  </div>
                )
              })}
          </div>
        </section>

        {/* CTA Button */}
        <div className="pt-2">
          <button
            onClick={handleContinue}
            disabled={submitting}
            className="w-full bg-[#E1562A] text-white rounded-lg py-4 px-6 flex justify-center items-center gap-2 font-bold hover:bg-[#c8461b] transition-colors focus:outline-none focus:ring-2 focus:ring-[#E1562A] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] disabled:opacity-40 text-base"
          >
            {submitting ? 'Unlocking...' : 'Unlock Your Personalized Roadmap'}
            <span className="material-symbols-outlined font-light text-base select-none">arrow_forward</span>
          </button>
        </div>
      </main>
    </div>
  )
}
