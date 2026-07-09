'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function FirstChallengePage() {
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
        if (data.onboarding_step && data.onboarding_step !== 'first-challenge') {
          if (data.onboarding_step === 'completed') {
            router.replace('/today')
            return
          } else if (data.onboarding_step !== 'profession' && data.onboarding_step !== 'profile' && data.onboarding_step !== 'consent' && data.onboarding_step !== 'assessment' && data.onboarding_step !== 'score-reveal' && data.onboarding_step !== 'roadmap-intro') {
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
          onboarding_step: 'completed',
        }),
      })

      if (res.ok) {
        router.push('/today')
      } else {
        const errorData = await res.json()
        alert(errorData.error || 'Failed to complete onboarding. Please try again.')
      }
    } catch (err) {
      console.error('Failed to complete onboarding:', err)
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

  // Get custom challenge info based on user's profession
  const getChallenge = () => {
    if (profession === 'pm') {
      return {
        title: 'Structured PRD Generation & Constraint Audit',
        desc: 'Take an unstructured customer feature request conversation, structure it into strict feature boundaries, and audit potential edge cases with a prompting pipeline.',
        dimensions: ['Foundations', 'Prompting & Direction'],
        time: '15 mins',
        skills: ['PRD Writing', 'Prompt Engineering', 'Edge Case Analysis'],
      }
    } else if (profession === 'mkt') {
      return {
        title: 'Targeted Copy Positioning & Variational Testing',
        desc: 'Design variations of copy aligned to two contrasting audience personas. Use structured prompting to test guidelines and output format compliance.',
        dimensions: ['Foundations', 'Prompting & Direction'],
        time: '12 mins',
        skills: ['Copywriting', 'Persona Calibration', 'Compliance Audits'],
      }
    } else {
      // Default / Dev
      return {
        title: 'JSON Log Parser & Schema Validator',
        desc: 'Construct a structured prompt to convert raw unstructured server logs into database-schema-compliant JSON objects, validating constraints programmatically.',
        dimensions: ['Foundations', 'Prompting & Direction'],
        time: '15 mins',
        skills: ['Schema Design', 'JSON Output Validation', 'API Integration'],
      }
    }
  }

  const challenge = getChallenge()

  return (
    <div className="flex-grow flex items-center justify-center p-6 md:p-12 bg-[#0B0C0E] text-white">
      <main className="w-full max-w-[640px] flex flex-col gap-10">
        {/* Top Header */}
        <header className="flex flex-col gap-2 w-full text-center">
          <div className="text-xs tracking-wider font-semibold text-[#8A8F98] uppercase">
            Your First Challenge
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Ready to Begin?
          </h1>
          <p className="text-sm text-[#8A8F98] leading-relaxed">
            Launch your workspace to start your first real-world challenge. The readiness engine will measure your actual work evidence to calibrate your score.
          </p>
        </header>

        {/* Challenge Card */}
        <div className="bg-[#14161A] border border-[#1F2226] hover:border-[#E1562A]/40 rounded-xl p-8 flex flex-col gap-6 transition-all duration-300 relative overflow-hidden">
          {/* Top Row: Time & Badge */}
          <div className="flex justify-between items-center">
            <span className="px-2.5 py-1 rounded bg-[#E1562A]/10 border border-[#E1562A]/20 text-[#E1562A] text-[10px] uppercase font-bold tracking-wider font-mono">
              Challenge 01
            </span>
            <div className="flex items-center gap-1.5 text-xs text-[#8A8F98]">
              <span className="material-symbols-outlined text-sm font-light select-none">schedule</span>
              <span>{challenge.time}</span>
            </div>
          </div>

          {/* Title & Description */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-bold text-white leading-snug">
              {challenge.title}
            </h3>
            <p className="text-sm text-[#8A8F98] leading-relaxed">
              {challenge.desc}
            </p>
          </div>

          <hr className="border-[#1F2226]" />

          {/* Dimensions & Skills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#8A8F98] uppercase">
                Dimensions Tested
              </span>
              <div className="flex flex-wrap gap-1.5">
                {challenge.dimensions.map((dim, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] text-[10px] font-medium"
                  >
                    {dim}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#8A8F98] uppercase">
                Practical Skills
              </span>
              <div className="flex flex-wrap gap-1.5">
                {challenge.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white text-[10px] font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={handleContinue}
            disabled={submitting}
            className="w-full bg-[#E1562A] text-white rounded-lg py-4 px-6 flex justify-center items-center gap-2 font-bold hover:bg-[#c8461b] transition-colors focus:outline-none focus:ring-2 focus:ring-[#E1562A] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] text-base"
          >
            {submitting ? 'Launching Workspace...' : 'Launch Workspace & Start Project'}
            <span className="material-symbols-outlined font-light text-base select-none">rocket_launch</span>
          </button>
        </div>
      </main>
    </div>
  )
}
