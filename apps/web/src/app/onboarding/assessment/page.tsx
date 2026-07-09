'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

interface Option {
  value: string
  text: string
}

interface AssessmentItem {
  completed: boolean
  item_id?: string
  dimension?: string
  question_text?: string
  options?: Option[]
  current_item_index?: number
  total_items?: number
}

export default function AssessmentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)
  const [currentItem, setCurrentItem] = useState<AssessmentItem | null>(null)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Track time spent per question
  const questionStartTime = useRef<number>(Date.now())

  // 1. Calibrate current onboarding step on load
  useEffect(() => {
    async function checkStepAndStartSession() {
      try {
        setLoading(true)
        const meRes = await fetch('/api/me')
        if (!meRes.ok) throw new Error('Failed to fetch user profile')
        
        const meData = await meRes.json()
        if (meData.onboarding_step && meData.onboarding_step !== 'assessment') {
          if (meData.onboarding_step === 'completed') {
            router.replace('/today')
            return
          } else if (meData.onboarding_step !== 'profession' && meData.onboarding_step !== 'profile' && meData.onboarding_step !== 'consent') {
            router.replace(`/onboarding/${meData.onboarding_step}`)
            return
          }
        }

        // Start/resume assessment session
        const sessionRes = await fetch('/api/assessments/session', { method: 'POST' })
        if (!sessionRes.ok) {
          const errData = await sessionRes.json()
          throw new Error(errData.error || 'Failed to initialize assessment session')
        }

        const sessionData = await sessionRes.json()
        setSession(sessionData)

        // Fetch first/next question
        await fetchNextItem(sessionData.attempt_id)
      } catch (err: any) {
        console.error(err)
        setError(err.message || 'An error occurred while loading the assessment.')
        setLoading(false)
      }
    }

    checkStepAndStartSession()
  }, [router])

  // Fetch the next question
  const fetchNextItem = async (attemptId: string) => {
    try {
      setLoading(true)
      const res = await fetch(`/api/assessments/item?attempt_id=${attemptId}`)
      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to fetch assessment question')
      }

      const itemData: AssessmentItem = await res.json()
      if (itemData.completed) {
        // All items completed, trigger completion request
        await handleCompleteSession(attemptId)
      } else {
        setCurrentItem(itemData)
        setSelectedOption(null)
        questionStartTime.current = Date.now()
        setLoading(false)
      }
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to load the next question.')
      setLoading(false)
    }
  }

  // Submit current answer
  const handleSubmitAnswer = async () => {
    if (!session || !currentItem || !selectedOption || submitting) return

    const timeSpentMs = Date.now() - questionStartTime.current

    try {
      setSubmitting(true)
      const res = await fetch('/api/assessments/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attempt_id: session.attempt_id,
          item_id: currentItem.item_id,
          selected_option: selectedOption,
          time_spent_ms: timeSpentMs,
        }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to submit answer')
      }

      // Fetch the next item
      await fetchNextItem(session.attempt_id)
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Error submitting answer. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // Complete assessment session
  const handleCompleteSession = async (attemptId: string) => {
    try {
      setCompleting(true)
      const res = await fetch('/api/assessments/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attempt_id: attemptId }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to complete session')
      }

      // Transition smoothly to score reveal
      router.push('/onboarding/score-reveal')
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to finalize assessment session.')
      setCompleting(false)
    }
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-[#0B0C0E] text-white p-6">
        <div className="max-w-[400px] text-center flex flex-col gap-6">
          <span className="material-symbols-outlined text-[#E1562A] text-5xl font-light">warning</span>
          <h2 className="text-2xl font-bold">Assessment Error</h2>
          <p className="text-[#8A8F98] text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-[#2B5FFF] text-white rounded-lg py-3 px-6 font-bold hover:bg-[#1a4cd6] transition-colors focus:outline-none"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (loading || completing) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-[#0B0C0E] text-white p-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-10 h-10 border-4 border-[#2B5FFF] border-t-transparent rounded-full animate-spin mb-2"></div>
          <p className="text-base font-bold tracking-tight">
            {completing ? 'Analyzing readiness vectors...' : 'Calibrating assessment environment...'}
          </p>
          <p className="text-xs text-[#8A8F98]">Please wait, this will take just a moment.</p>
        </div>
      </div>
    )
  }

  const questionNum = (currentItem?.current_item_index ?? 0) + 1
  const totalQuestions = currentItem?.total_items ?? 8
  const progressPercent = (questionNum / totalQuestions) * 100

  return (
    <div className="flex-grow flex items-center justify-center p-6 md:p-12 bg-[#0B0C0E]">
      <main className="w-full max-w-[680px] flex flex-col gap-10">
        {/* Top Indicator */}
        <header className="flex flex-col gap-2 w-full">
          <div className="flex justify-between items-center text-xs tracking-wider font-semibold text-[#8A8F98] uppercase">
            <span>Adaptive Baseline Assessment</span>
            <span>
              Question {questionNum} of {totalQuestions}
            </span>
          </div>
          <div className="w-full h-1 bg-[#1F2226] rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </header>

        {/* Dimension Badge & Prompt */}
        <section className="flex flex-col gap-4">
          <div className="self-start px-2.5 py-1 rounded bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] text-[10px] uppercase font-bold tracking-wider font-mono">
            Dimension: {currentItem?.dimension}
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight leading-snug">
            {currentItem?.question_text}
          </h1>
        </section>

        {/* Options */}
        <div className="flex flex-col gap-4">
          {currentItem?.options?.map((opt) => {
            const isSelected = selectedOption === opt.value
            return (
              <button
                key={opt.value}
                onClick={() => setSelectedOption(opt.value)}
                disabled={submitting}
                className={`w-full text-left rounded-lg p-5 flex items-start gap-4 transition-all duration-200 border bg-[#14161A] hover:border-[#8A8F98] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'border-[#2B5FFF] border-2 shadow-[0_0_12px_rgba(43,95,255,0.2)] bg-[#10131A] -m-[1px]'
                    : 'border-[#1F2226]'
                }`}
              >
                {/* Checkbox indicator */}
                <div
                  className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                    isSelected ? 'border-[#2B5FFF] bg-[#2B5FFF] text-white' : 'border-[#1F2226] text-[#8A8F98]'
                  }`}
                >
                  {opt.value.toUpperCase()}
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-white font-medium leading-relaxed">{opt.text}</p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Submit Action */}
        <div className="pt-2">
          <button
            onClick={handleSubmitAnswer}
            disabled={!selectedOption || submitting}
            className="w-full bg-[#E1562A] text-white rounded-lg py-4 px-6 flex justify-center items-center gap-2 font-bold hover:bg-[#c8461b] transition-colors focus:outline-none focus:ring-2 focus:ring-[#E1562A] focus:ring-offset-2 focus:ring-offset-[#0B0C0E] disabled:opacity-40 disabled:cursor-not-allowed text-base"
          >
            {submitting ? 'Submitting...' : 'Next Question'}
            <span className="material-symbols-outlined font-light text-base select-none">arrow_forward</span>
          </button>
        </div>
      </main>
    </div>
  )
}
