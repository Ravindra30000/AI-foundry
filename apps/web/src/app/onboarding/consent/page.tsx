'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ConsentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [telemetryEnabled, setTelemetryEnabled] = useState(false) // fail-closed: default OFF
  const [error, setError] = useState('')

  useEffect(() => {
    async function checkStep() {
      try {
        const res = await fetch('/api/me')
        if (res.ok) {
          const data = await res.json()
          if (data.onboarding_step && data.onboarding_step !== 'consent') {
            if (data.onboarding_step === 'completed') {
              router.replace('/today')
            } else {
              router.replace(`/onboarding/${data.onboarding_step}`)
            }
            return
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
    try {
      setSubmitting(true)
      setError('')

      // Layer A: Required data processing consent (always granted)
      const requiredRes = await fetch('/api/me/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'required', version: 1, granted: true }),
      })

      if (!requiredRes.ok) {
        const data = await requiredRes.json()
        setError(data.error || 'Failed to record required consent.')
        return
      }

      // Layer B: Optional telemetry consent
      const telemetryRes = await fetch('/api/me/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'telemetry', version: 1, granted: telemetryEnabled }),
      })

      if (!telemetryRes.ok) {
        const data = await telemetryRes.json()
        setError(data.error || 'Failed to record telemetry consent.')
        return
      }

      // Transition to assessment step
      const completeRes = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ onboarding_step: 'assessment' }),
      })

      if (!completeRes.ok) {
        const data = await completeRes.json()
        setError(data.error || 'Failed to advance to assessment.')
        return
      }

      router.push('/onboarding/assessment')
    } catch (err) {
      console.error('Error during consent submission:', err)
      setError('An error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-grow flex flex-col justify-center items-center bg-[#0B0C0E]">
        <div className="w-8 h-8 border-4 border-[#2B5FFF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="flex-grow flex items-center justify-center p-6 md:p-12 bg-[#0B0C0E]">
      <main className="w-full max-w-[560px] bg-[#14161A] border border-[#1F2226] shadow-2xl flex flex-col p-8 gap-8 rounded-lg">

        {/* Header */}
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[#8A8F98] text-[11px] font-bold uppercase tracking-widest">
            <span className="material-symbols-outlined text-[16px] select-none font-light">rule</span>
            <span>Step 3 of 3</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Transparency &amp; Consent</h1>
          <p className="text-sm text-[#8A8F98]">We believe your data choices should be clear and yours to control.</p>
        </header>

        {/* Content */}
        <div className="flex flex-col gap-5">

          {/* Section 1: Required */}
          <section className="flex flex-col gap-3 p-4 bg-[#0B0C0E] border border-[#1F2226] rounded-lg">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <span className="material-symbols-outlined text-[16px] text-[#2B5FFF] select-none font-light">lock</span>
              Required for operation
              <span className="ml-auto text-[10px] font-bold uppercase tracking-widest text-white bg-[#1F2226] px-2 py-0.5 rounded">REQUIRED</span>
            </div>
            <p className="text-sm text-[#8A8F98] leading-relaxed">
              Minimal data processing is required to run the readiness engine and maintain core functionality.
              We do not store or transmit your raw work beyond your account unless explicitly configured in active Loops.
            </p>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#2B5FFF]">
              <span className="material-symbols-outlined text-[14px] select-none">check_circle</span>
              Auto-accepted when you continue
            </div>
          </section>

          {/* Section 2: Optional telemetry */}
          <section className="flex flex-col gap-4 p-4 border border-[#1F2226] rounded-lg">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <div className="text-sm font-semibold text-white">
                  Improve the engine
                  <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-[#8A8F98] bg-[#1F2226] px-2 py-0.5 rounded">OPTIONAL</span>
                </div>
                <p className="text-sm text-[#8A8F98] leading-relaxed">
                  Contribute anonymized telemetry and structural signals from your work to improve the scoring models.
                </p>
                <a className="text-sm text-[#2B5FFF] hover:underline w-fit mt-0.5" href="#">
                  Learn what's shared →
                </a>
              </div>

              {/* Toggle */}
              <label className="relative inline-flex items-center cursor-pointer mt-1 flex-shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={telemetryEnabled}
                  onChange={(e) => setTelemetryEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-[#1F2226] rounded-full peer transition-all duration-200
                  peer-checked:bg-[#2B5FFF]
                  after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                  after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all after:duration-200
                  peer-checked:after:translate-x-5">
                </div>
              </label>
            </div>

            <div className={`text-[11px] font-semibold uppercase tracking-wider transition-colors ${telemetryEnabled ? 'text-[#2B5FFF]' : 'text-[#4E5460]'}`}>
              {telemetryEnabled ? '✓ Telemetry sharing enabled' : '— Telemetry sharing disabled (default)'}
            </div>
          </section>

          {/* Reassurance */}
          <div className="flex gap-3 items-start text-[#8A8F98] text-sm mt-1">
            <span className="material-symbols-outlined text-[20px] text-[#2B5FFF] shrink-0 mt-0.5 select-none font-light">verified_user</span>
            <p className="leading-relaxed">
              Your actual work stays private. You can change these settings anytime in <strong className="text-white">Privacy Settings</strong>. You can export or delete everything.
            </p>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-400 text-center font-medium">{error}</p>
        )}

        {/* Footer */}
        <footer className="pt-4 border-t border-[#1F2226] flex justify-end">
          <button
            onClick={handleContinue}
            disabled={submitting}
            className="bg-[#E1562A] hover:bg-[#c8461b] text-white font-bold px-8 py-2.5 rounded transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#E1562A] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] disabled:opacity-40 disabled:cursor-not-allowed text-sm flex items-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Recording...
              </>
            ) : (
              <>
                I agree &amp; Continue
                <span className="material-symbols-outlined text-[16px] select-none font-light">arrow_forward</span>
              </>
            )}
          </button>
        </footer>

      </main>
    </div>
  )
}
