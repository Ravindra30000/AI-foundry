'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ProfessionPage() {
  const router = useRouter()
  const [selected, setSelected] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Calibrate current onboarding step on load
  useEffect(() => {
    async function checkStep() {
      try {
        setLoading(true)
        const res = await fetch('/api/me')
        if (res.ok) {
          const data = await res.json()
          if (data.onboarding_step && data.onboarding_step !== 'profession') {
            if (data.onboarding_step === 'completed') {
              router.replace('/today')
            } else {
              router.replace(`/onboarding/${data.onboarding_step}`)
            }
          }
        }
      } catch (err) {
        console.error('Failed to load profile:', err)
      } finally {
        setLoading(false)
      }
    }
    checkStep()
  }, [router])

  const handleContinue = async () => {
    if (!selected) return
    try {
      setSubmitting(true)
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profession: selected,
          onboarding_step: 'profile',
        }),
      })

      if (res.ok) {
        router.push('/onboarding/profile')
      } else {
        const errorData = await res.json()
        alert(errorData.error || 'Failed to update profession. Please try again.')
      }
    } catch (err) {
      console.error('Failed to submit profession:', err)
      alert('An error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-[#0B0C0E] text-white">
        <div className="w-8 h-8 border-4 border-[#2B5FFF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="flex-grow flex items-center justify-center p-6 md:p-12 bg-[#0B0C0E]">
      <main className="w-full max-w-[560px] flex flex-col gap-12">
        {/* Top: Technical Progress Indicator */}
        <header className="flex flex-col gap-2 w-full">
          <div className="flex justify-between items-center text-xs tracking-wider font-semibold text-[#8A8F98] uppercase">
            <span>Initialization Sequence</span>
            <span>1 of 3</span>
          </div>
          <div className="w-full h-1 bg-[#1F2226] rounded-full overflow-hidden">
            <div className="h-full w-1/3 bg-white transition-all duration-500 ease-out"></div>
          </div>
        </header>

        {/* Center: Question */}
        <section className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight mb-2">
            Which best describes your work?
          </h1>
          <p className="text-base text-[#8A8F98]">
            This calibrates your initial workspace configuration.
          </p>
        </section>

        {/* Options: Selectable Cards */}
        <div className="flex flex-col gap-4">
          {/* Card 1: Product Manager */}
          <button
            onClick={() => setSelected('pm')}
            className={`w-full text-left rounded-lg p-6 flex items-start gap-4 transition-all duration-200 border bg-[#14161A] hover:border-[#8A8F98] focus:outline-none ${
              selected === 'pm'
                ? 'border-[#2B5FFF] border-2 shadow-[0_0_12px_rgba(43,95,255,0.2)] bg-[#10131A] -m-[1px]'
                : 'border-[#1F2226]'
            }`}
          >
            <div className={`mt-1 flex-shrink-0 ${selected === 'pm' ? 'text-[#2B5FFF]' : 'text-white'}`}>
              <span className="material-symbols-outlined select-none font-light">architecture</span>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-bold text-white">Product Manager</h3>
              <p className="text-sm text-[#8A8F98]">PRDs, roadmap mapping, and strategic alignment.</p>
            </div>
          </button>

          {/* Card 2: Developer */}
          <button
            onClick={() => setSelected('dev')}
            className={`w-full text-left rounded-lg p-6 flex items-start gap-4 transition-all duration-200 border bg-[#14161A] hover:border-[#8A8F98] focus:outline-none ${
              selected === 'dev'
                ? 'border-[#2B5FFF] border-2 shadow-[0_0_12px_rgba(43,95,255,0.2)] bg-[#10131A] -m-[1px]'
                : 'border-[#1F2226]'
            }`}
          >
            <div className={`mt-1 flex-shrink-0 ${selected === 'dev' ? 'text-[#2B5FFF]' : 'text-white'}`}>
              <span className="material-symbols-outlined select-none font-light">code_blocks</span>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-bold text-white">Developer</h3>
              <p className="text-sm text-[#8A8F98]">API integration, architecture design, and code generation.</p>
            </div>
          </button>

          {/* Card 3: Marketer */}
          <button
            onClick={() => setSelected('mkt')}
            className={`w-full text-left rounded-lg p-6 flex items-start gap-4 transition-all duration-200 border bg-[#14161A] hover:border-[#8A8F98] focus:outline-none ${
              selected === 'mkt'
                ? 'border-[#2B5FFF] border-2 shadow-[0_0_12px_rgba(43,95,255,0.2)] bg-[#10131A] -m-[1px]'
                : 'border-[#1F2226]'
            }`}
          >
            <div className={`mt-1 flex-shrink-0 ${selected === 'mkt' ? 'text-[#2B5FFF]' : 'text-white'}`}>
              <span className="material-symbols-outlined select-none font-light">campaign</span>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-bold text-white">Marketer</h3>
              <p className="text-sm text-[#8A8F98]">Campaign copy, audience analysis, and content scaling.</p>
            </div>
          </button>
        </div>

        {/* Action: Continue Button */}
        <div className="pt-4">
          <button
            onClick={handleContinue}
            disabled={!selected || submitting}
            className="w-full bg-[#E1562A] text-white rounded-lg py-4 px-6 flex justify-center items-center gap-2 font-bold hover:bg-[#c8461b] transition-colors focus:outline-none focus:ring-2 focus:ring-[#E1562A] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] disabled:opacity-40 disabled:cursor-not-allowed text-base"
          >
            {submitting ? 'Updating...' : 'Continue'}
            <span className="material-symbols-outlined font-light text-base select-none">arrow_forward</span>
          </button>
        </div>
      </main>
    </div>
  )
}
