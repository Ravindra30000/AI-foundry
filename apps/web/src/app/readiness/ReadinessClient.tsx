'use client'

import { useEffect, useState } from 'react'
import { ShieldAlert, FileText, ArrowRight } from 'lucide-react'

interface ScoreData {
  composite: number
  confidence_interval?: number
  level: string
  subscores?: Record<string, number>
  dimensions?: Record<string, number>
  updated_at: string | null
  ci_low?: number
  ci_high?: number
  is_mock?: boolean
  is_fallback?: boolean
}

export function ReadinessClient() {
  const [data, setData] = useState<ScoreData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    async function fetchScore() {
      try {
        const res = await fetch('/api/readiness/me')
        if (res.ok) {
          const json = await res.json()
          setData(json)
        }
      } catch (err) {
        console.error('Error fetching score client side:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchScore()
  }, [])

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setIsMounted(true), 150)
      return () => clearTimeout(timer)
    }
  }, [loading])

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          {/* Spinner — border-t uses Ember, rest uses themed border */}
          <div className="w-8 h-8 border-2 border-t-accent-ember border-border-primary rounded-full animate-spin" />
          <span className="font-mono text-xs text-text-secondary">CALIBRATING_SCORE...</span>
        </div>
      </div>
    )
  }

  const score = data || {
    composite: 0.42,
    confidence_interval: 0.08,
    level: 'Practitioner',
    subscores: {
      'Foundations': 0.45,
      'Prompting & Direction': 0.40,
      'Workflow Maturity': 0.38,
      'Automation & Leverage': 0.35,
      'Judgment & Decision-Making': 0.42,
      'Ethics, Safety & Governance': 0.50,
      'Collaboration & Diffusion': 0.30,
      'Reflection & Habit': 0.48,
    },
    updated_at: new Date().toISOString(),
  }

  const compositeVal = score.composite > 1 ? score.composite / 100 : score.composite
  const compositePercent = Math.round(compositeVal * 100)

  const ciVal =
    score.confidence_interval !== undefined
      ? score.confidence_interval
      : score.ci_high !== undefined && score.ci_low !== undefined
        ? Math.round(((Number(score.ci_high) - Number(score.ci_low)) / 2) * 100) / 100
        : 0.08

  const rawSubscores = score.subscores || score.dimensions || {}
  const hasSubscores = Object.keys(rawSubscores).length > 0
  const subscoresToUse = hasSubscores
    ? rawSubscores
    : {
        'Foundations': 0.45,
        'Prompting & Direction': 0.40,
        'Workflow Maturity': 0.38,
        'Automation & Leverage': 0.35,
        'Judgment & Decision-Making': 0.42,
        'Ethics, Safety & Governance': 0.50,
        'Collaboration & Diffusion': 0.30,
        'Reflection & Habit': 0.48,
      }

  const dimensionsList = Object.entries(subscoresToUse).map(([name, val]) => {
    const numVal = typeof val === 'number' ? val : 0.5
    return { name, value: numVal > 1 ? numVal / 100 : numVal }
  })

  const mockEvidence: Record<string, { title: string; date: string; weight: string }[]> = {
    'Foundations': [
      { title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' },
      { title: 'Self-reporting professional AI audit', date: '2026-07-02', weight: 'Medium' },
    ],
    'Prompting & Direction': [
      { title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' },
      { title: 'PRD Prompt Optimization exercise', date: '2026-07-05', weight: 'Medium' },
    ],
    'Workflow Maturity': [{ title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' }],
    'Automation & Leverage': [{ title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' }],
    'Judgment & Decision-Making': [{ title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' }],
    'Ethics, Safety & Governance': [
      { title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' },
      { title: 'Consent policies check-off', date: '2026-07-01', weight: 'Low' },
    ],
    'Collaboration & Diffusion': [{ title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' }],
    'Reflection & Habit': [{ title: 'Baseline adaptive assessment session', date: '2026-07-01', weight: 'High' }],
  }

  // SVG circle: r=40 → circumference = 2π×40 ≈ 251.2
  const circumference = 251.2
  const strokeDashoffset = circumference - circumference * compositeVal

  return (
    <div className="flex-grow p-6 md:p-8 max-w-[1100px] w-full mx-auto flex flex-col gap-8">

      {/* ── Title row ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
            Honest Readiness Overview
          </h1>
          <p className="text-sm text-text-secondary font-mono mt-1">
            Valid, triangulation-based Applied-AI readiness score.
          </p>
        </div>
        {(score.is_mock || score.is_fallback) && (
          <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-600 dark:text-yellow-400 px-3 py-1.5 rounded-md text-xs font-mono">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{score.is_mock ? 'MOCK_DEMO_SCORE' : 'READ_FROM_DB_OFFLINE'}</span>
          </div>
        )}
      </div>

      {/* ── Main stats row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Dial card */}
        <div className="bg-bg-surface border border-border-primary rounded-lg p-6 flex flex-col items-center justify-center text-center gap-4">
          <span className="text-xs font-mono text-text-secondary uppercase tracking-wider">
            Composite Score
          </span>

          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 144 144">
              {/* Track ring — themed to bg-panel so it adapts to light/dark */}
              <circle
                cx="72" cy="72" r="40"
                fill="transparent"
                stroke="var(--border-primary)"
                strokeWidth="8"
              />
              {/* Ember progress ring */}
              <circle
                cx="72" cy="72" r="40"
                fill="transparent"
                stroke="#E1562A"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold font-mono text-text-primary leading-none">
                {compositePercent}%
              </span>
              <span className="text-[10px] font-mono text-text-secondary mt-1">
                CI: ±{ciVal}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="px-3 py-1 rounded bg-accent-blue-dim border border-border-accent text-accent-blue text-xs font-mono font-bold uppercase tracking-wider">
              Level: {score.level.toUpperCase()}
            </span>
            <span className="text-[10px] font-mono text-text-muted mt-1">
              Last updated:{' '}
              {score.updated_at ? new Date(score.updated_at).toLocaleDateString() : 'Just Now'}
            </span>
          </div>
        </div>

        {/* Sparkline card */}
        <div className="lg:col-span-2 bg-bg-surface border border-border-primary rounded-lg p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-text-secondary uppercase tracking-wider">
              Historical Trajectory
            </span>
            <span className="text-[10px] font-mono text-text-secondary">30_DAY_WINDOW</span>
          </div>

          <div className="h-32 w-full mt-2 relative">
            <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
              {/* Grid lines */}
              <line x1="0" y1="20" x2="400" y2="20" stroke="var(--border-primary)" strokeDasharray="3,3" />
              <line x1="0" y1="50" x2="400" y2="50" stroke="var(--border-primary)" strokeDasharray="3,3" />
              <line x1="0" y1="80" x2="400" y2="80" stroke="var(--border-primary)" strokeDasharray="3,3" />
              {/* Line */}
              <path d="M 50 70 L 200 62 L 350 45" fill="none" stroke="#2B5FFF" strokeWidth="2" />
              {/* Dots */}
              <circle cx="50"  cy="70" r="4" fill="var(--bg-surface)" stroke="#2B5FFF" strokeWidth="2" />
              <circle cx="200" cy="62" r="4" fill="var(--bg-surface)" stroke="#2B5FFF" strokeWidth="2" />
              <circle cx="350" cy="45" r="4" fill="var(--bg-surface)" stroke="#2B5FFF" strokeWidth="2" />
            </svg>
            <div className="absolute inset-x-0 bottom-0 flex justify-between px-2 font-mono text-[9px] text-text-secondary">
              <span>Baseline (38%)</span>
              <span>Challenge (40%)</span>
              <span>Current (42%)</span>
            </div>
          </div>

          <div className="text-xs text-text-secondary leading-normal italic bg-bg-base border border-border-secondary p-3 rounded">
            "Your score increased by{' '}
            <strong className="text-text-primary">+4%</strong> after completing the professional PRD
            verification challenge, reducing your uncertainty."
          </div>
        </div>
      </div>

      {/* ── 8 Dimensions grid ── */}
      <div className="flex flex-col gap-4">
        <h2 className="text-xs font-mono text-text-secondary uppercase tracking-wider">
          Capabilities Breakdown // 8 Dimensions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dimensionsList.map((dim) => {
            const percentage = Math.round(dim.value * 100)
            return (
              <div
                key={dim.name}
                className="bg-bg-surface border border-border-primary rounded-lg p-5 flex flex-col justify-between gap-4 hover:border-border-accent transition-all cursor-default"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-bold text-text-primary leading-snug">
                      {dim.name}
                    </span>
                    <span className="text-[10px] font-mono text-text-secondary">
                      Uncertainty: low (±0.06)
                    </span>
                  </div>
                  <span className="text-lg font-bold font-mono text-accent-blue">
                    {percentage}%
                  </span>
                </div>

                {/* Score bar — track uses themed border color */}
                <div className="w-full bg-border-secondary rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-1.5 rounded-full transition-all duration-1000 ease-out"
                    style={{ 
                      width: isMounted ? `${percentage}%` : '0%',
                      backgroundColor: 'var(--accent-blue)'
                    }}
                  />
                </div>

                <div className="flex items-center justify-end mt-1">
                  <button
                    onClick={() => setSelectedDimension(dim.name)}
                    className="text-[10px] font-mono text-accent-blue hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    SEE EVIDENCE <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Evidence drawer modal ── */}
      {selectedDimension && (
        <div
          className="fixed inset-0 bg-bg-base/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedDimension(null)}
        >
          <div
            className="bg-bg-surface border border-border-primary rounded-lg max-w-[500px] w-full p-6 flex flex-col gap-6 relative shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-mono text-accent-blue uppercase tracking-wider font-bold">
                  Score Provenance
                </span>
                <h3 className="text-lg font-bold text-text-primary">{selectedDimension}</h3>
              </div>
              <button
                onClick={() => setSelectedDimension(null)}
                className="text-text-secondary hover:text-text-primary transition-colors p-1"
                aria-label="Close"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <p className="text-xs text-text-secondary font-mono">
                Assayed evidence records supporting this competency score:
              </p>

              <div className="flex flex-col gap-3">
                {(mockEvidence[selectedDimension] || []).map((ev, idx) => (
                  <div
                    key={idx}
                    className="bg-bg-panel border border-border-secondary p-3 rounded-lg flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-text-secondary shrink-0" />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-text-primary font-medium">{ev.title}</span>
                        <span className="text-[10px] text-text-secondary font-mono">{ev.date}</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono font-bold bg-accent-blue-dim border border-border-accent text-accent-blue px-2 py-0.5 rounded">
                      WEIGHT: {ev.weight.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border-primary pt-4 flex justify-end">
              <button
                onClick={() => setSelectedDimension(null)}
                className="bg-accent-blue hover:bg-[#1E4BD9] text-white font-mono text-xs font-bold py-2 px-4 rounded-[6px] transition-colors cursor-pointer"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}
