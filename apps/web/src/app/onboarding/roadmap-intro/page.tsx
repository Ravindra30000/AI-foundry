'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function RoadmapIntroPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [profession, setProfession] = useState<string>('dev')
  const [submitting, setSubmitting] = useState(false)

  // 1. Calibrate step on load
  useEffect(() => {
    async function checkStep() {
      try {
        const res = await fetch('/api/me')
        if (!res.ok) throw new Error('Failed to fetch user profile')
        
        const data = await res.json()
        if (data.onboarding_step && data.onboarding_step !== 'roadmap-intro') {
          if (data.onboarding_step === 'completed') {
            router.replace('/today')
            return
          } else if (data.onboarding_step !== 'profession' && data.onboarding_step !== 'profile' && data.onboarding_step !== 'consent' && data.onboarding_step !== 'assessment' && data.onboarding_step !== 'score-reveal') {
            router.replace(`/onboarding/${data.onboarding_step}`)
            return
          }
        }
        setProfession(data.profession || 'dev')
        setLoading(false)
      } catch (err) {
        console.error(err)
        setLoading(false)
      }
    }

    checkStep()
  }, [router])

  const handleContinue = async () => {
    try {
      setSubmitting(true)
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onboarding_step: 'first-challenge',
        }),
      })

      if (res.ok) {
        router.push('/onboarding/first-challenge')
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
        <div className="w-8 h-8 border-4 border-[#2B5FFF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  // Get custom description based on user's profession
  const getMilestones = () => {
    if (profession === 'pm') {
      return [
        {
          num: '01',
          title: 'Spec Framing & PRD Validation',
          desc: 'Structure system constraints and extract feature matrices from unstructured customer interviews.',
          badge: 'Foundations & Prompting',
        },
        {
          num: '02',
          title: 'Automated Competitive Audit',
          desc: 'Chain API calls to parse competitor logs and run structured alignment analysis.',
          badge: 'Workflow & Automation',
        },
        {
          num: '03',
          title: 'Agentic Product Prioritization',
          desc: 'Evaluate features using multi-criteria reasoning models under strict safety policies.',
          badge: 'Judgment & Governance',
        },
      ]
    } else if (profession === 'mkt') {
      return [
        {
          num: '01',
          title: 'Copy Variation & Audience Alignment',
          desc: 'Instruct models with exact customer personas and voice constraints to prevent generic output.',
          badge: 'Foundations & Prompting',
        },
        {
          num: '02',
          title: 'High-Volume Campaign Pipeline',
          desc: 'Run a batch API script to localize 50 ad copies and audit them automatically.',
          badge: 'Workflow & Automation',
        },
        {
          num: '03',
          title: 'Governance & Output Compliance',
          desc: 'Vet output copies against strict ethical and safety rules before public publishing.',
          badge: 'Judgment & Governance',
        },
      ]
    } else {
      // Default / Dev
      return [
        {
          num: '01',
          title: 'Structured Schema Extraction',
          desc: 'Instruct LLMs to extract schema-compliant logs and validate outputs programmatically.',
          badge: 'Foundations & Prompting',
        },
        {
          num: '02',
          title: 'Multi-Agent API Pipelines',
          desc: 'Run scripts chaining API requests with local memory, retries, and structured RAG constraints.',
          badge: 'Workflow & Automation',
        },
        {
          num: '03',
          title: 'Critical Code Audit & Safety Gates',
          desc: 'Enforce input verification and audit generated code for vulnerabilities before deployment.',
          badge: 'Judgment & Governance',
        },
      ]
    }
  }

  return (
    <div className="flex-grow flex items-center justify-center p-6 md:p-12 bg-[#0B0C0E] text-white">
      <main className="w-full max-w-[680px] flex flex-col gap-10">
        {/* Top Header */}
        <header className="flex flex-col gap-2 w-full">
          <div className="text-xs tracking-wider font-semibold text-[#8A8F98] uppercase">
            Personalization Engine Active
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Your Targeted Roadmap
          </h1>
          <p className="text-sm text-[#8A8F98] leading-relaxed">
            We have generated a 3-stage capability path based on your role (
            <span className="text-white font-semibold">
              {profession === 'pm' ? 'Product Manager' : profession === 'mkt' ? 'Marketer' : 'Developer'}
            </span>
            ) and baseline scores to maximize your AI readiness.
          </p>
        </header>

        {/* Milestone Steps */}
        <section className="flex flex-col gap-4">
          {getMilestones().map((milestone, idx) => (
            <div
              key={idx}
              className="bg-[#14161A] border border-[#1F2226] hover:border-[#2B5FFF]/40 rounded-xl p-6 flex gap-5 items-start transition-all duration-300 relative overflow-hidden"
            >
              {/* Number Badge */}
              <div className="text-3xl font-black font-mono text-[#1F2226] select-none">
                {milestone.num}
              </div>

              {/* Content */}
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-base font-bold text-white leading-snug">
                    {milestone.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] text-[9px] uppercase font-bold tracking-wider font-mono">
                    {milestone.badge}
                  </span>
                </div>
                <p className="text-sm text-[#8A8F98] leading-relaxed">
                  {milestone.desc}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Info Note */}
        <div className="p-4 rounded-lg bg-[#2B5FFF]/5 border border-[#2B5FFF]/10 flex items-start gap-3">
          <span className="material-symbols-outlined text-[#2B5FFF] text-xl font-light mt-0.5 select-none">explore</span>
          <p className="text-xs text-[#8A8F98] leading-relaxed">
            The Loop is non-exam-like. Each challenge gives you a realistic environment to upload real work evidence. You can skip, repeat, or pause challenges at any time.
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={handleContinue}
            disabled={submitting}
            className="w-full bg-[#E1562A] text-white rounded-lg py-4 px-6 flex justify-center items-center gap-2 font-bold hover:bg-[#c8461b] transition-colors focus:outline-none focus:ring-2 focus:ring-[#E1562A] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] disabled:opacity-40 text-base"
          >
            {submitting ? 'Preparing Workspace...' : 'Go to First Challenge'}
            <span className="material-symbols-outlined font-light text-base select-none">arrow_forward</span>
          </button>
        </div>
      </main>
    </div>
  )
}
