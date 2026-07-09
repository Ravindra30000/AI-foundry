'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Form fields
  const [fullName, setFullName] = useState('')
  const [handle, setHandle] = useState('')
  const [role, setRole] = useState('')

  // Handle availability checking state
  const [handleAvailable, setHandleAvailable] = useState<boolean | null>(null)
  const [checkingHandle, setCheckingHandle] = useState(false)
  const [handleError, setHandleError] = useState('')
  const [generalError, setGeneralError] = useState('')

  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const originalHandleRef = useRef<string>('')

  // Load profile state
  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true)
        const res = await fetch('/api/me')
        if (res.ok) {
          const data = await res.json()
          
          // Enforce current onboarding step redirection
          if (data.onboarding_step && data.onboarding_step !== 'profile') {
            if (data.onboarding_step === 'completed') {
              router.replace('/today')
              return
            } else {
              router.replace(`/onboarding/${data.onboarding_step}`)
              return
            }
          }

          setFullName(data.display_name || '')
          const initialHandle = data.handle || ''
          setHandle(initialHandle)
          originalHandleRef.current = initialHandle
          if (initialHandle) {
            setHandleAvailable(true)
          }
          setRole(data.role_seniority || '')
        }
      } catch (err) {
        console.error('Failed to load profile:', err)
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [router])

  // Debounced handle validation
  useEffect(() => {
    if (loading) return
    if (!handle) {
      setHandleAvailable(null)
      setCheckingHandle(false)
      setHandleError('Handle cannot be empty.')
      return
    }

    const cleanedHandle = handle.trim().toLowerCase()
    
    if (cleanedHandle.length < 3) {
      setHandleAvailable(null)
      setCheckingHandle(false)
      setHandleError('Handle must be at least 3 characters.')
      return
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(cleanedHandle)) {
      setHandleAvailable(null)
      setCheckingHandle(false)
      setHandleError('Only alphanumeric characters, underscores, and hyphens.')
      return
    }

    setHandleError('')

    // If handle matches the original loaded handle, it is automatically available
    if (cleanedHandle === originalHandleRef.current.toLowerCase()) {
      setHandleAvailable(true)
      setCheckingHandle(false)
      return
    }

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }

    setCheckingHandle(true)
    debounceTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/me/check-handle?handle=${encodeURIComponent(cleanedHandle)}`)
        if (res.ok) {
          const data = await res.json()
          setHandleAvailable(data.available)
          if (!data.available) {
            setHandleError('This handle is already taken.')
          }
        } else {
          setHandleAvailable(false)
        }
      } catch (err) {
        console.error('Error checking handle:', err)
      } finally {
        setCheckingHandle(false)
      }
    }, 400)

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current)
      }
    }
  }, [handle, loading])

  const handleContinue = async () => {
    if (!fullName.trim()) {
      setGeneralError('Full Name is required.')
      return
    }
    if (!handle.trim()) {
      setHandleError('Handle is required.')
      return
    }
    if (handleAvailable === false || handleError) {
      return
    }

    try {
      setSubmitting(true)
      setGeneralError('')
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: fullName,
          handle: handle.trim().toLowerCase(),
          role_seniority: role,
          onboarding_step: 'consent',
        }),
      })

      if (res.ok) {
        router.push('/onboarding/consent')
      } else {
        const data = await res.json()
        setGeneralError(data.error || 'Failed to save profile. Please try again.')
      }
    } catch (err) {
      console.error('Error saving profile:', err)
      setGeneralError('An error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSkip = async () => {
    try {
      setSubmitting(true)
      setGeneralError('')
      // Set onboarding step to consent without validating inputs
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onboarding_step: 'consent',
        }),
      })

      if (res.ok) {
        router.push('/onboarding/consent')
      } else {
        const data = await res.json()
        setGeneralError(data.error || 'Failed to skip onboarding step.')
      }
    } catch (err) {
      console.error('Error skipping step:', err)
      setGeneralError('An error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-grow flex flex-col justify-center items-center bg-[#0B0C0E] text-white">
        <div className="w-8 h-8 border-4 border-[#2B5FFF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="flex-grow flex items-center justify-center p-6 md:p-12 bg-[#0B0C0E]">
      <main className="w-full max-w-[480px]">
        {/* Progress Indicator */}
        <div className="mb-8 w-full">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-[#8A8F98] uppercase tracking-wider">Step 2 of 3</span>
          </div>
          <div className="w-full h-1 bg-[#1F2226] rounded-full overflow-hidden">
            <div className="h-full bg-white w-2/3 transition-all duration-500 ease-in-out"></div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-[#14161A] border border-[#1F2226] rounded-lg p-8 shadow-xl">
          <header className="mb-8">
            <h1 className="text-2xl font-extrabold text-white mb-2">Set up your public profile</h1>
            <p className="text-sm text-[#8A8F98]">This is how you'll appear on the AI Foundry network.</p>
          </header>

          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-[#8A8F98] uppercase tracking-wider mb-2" htmlFor="fullName">
                Full Name
              </label>
              <input
                className="w-full bg-[#0B0C0E] border border-[#1F2226] rounded focus:border-[#2B5FFF] focus:ring-1 focus:ring-[#2B5FFF] px-3 py-2 text-sm text-white transition-colors outline-none placeholder-[#4E5460]"
                id="fullName"
                name="fullName"
                placeholder="Jane Doe"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            {/* Profile Handle */}
            <div>
              <label className="block text-xs font-semibold text-[#8A8F98] uppercase tracking-wider mb-2" htmlFor="handle">
                Profile Handle
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-sm text-[#4E5460] select-none">@</span>
                <input
                  className={`w-full bg-[#0B0C0E] border rounded pl-8 pr-10 py-2 text-sm text-white transition-colors outline-none placeholder-[#4E5460] ${
                    handleError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : handleAvailable
                      ? 'border-green-500 focus:border-green-500 focus:ring-green-500'
                      : 'border-[#1F2226] focus:border-[#2B5FFF] focus:ring-[#2B5FFF]'
                  }`}
                  id="handle"
                  name="handle"
                  placeholder="janedoe"
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                />
                
                {checkingHandle && (
                  <div className="absolute right-3 w-4 h-4 border-2 border-[#8A8F98] border-t-transparent rounded-full animate-spin"></div>
                )}
                {!checkingHandle && handleAvailable && (
                  <span className="material-symbols-outlined absolute right-3 text-green-500 text-[20px] select-none font-bold">
                    check_circle
                  </span>
                )}
                {!checkingHandle && handleAvailable === false && (
                  <span className="material-symbols-outlined absolute right-3 text-red-500 text-[20px] select-none font-bold">
                    cancel
                  </span>
                )}
              </div>

              {handleError && (
                <p className="mt-1 text-xs text-red-400 font-medium">{handleError}</p>
              )}

              <div className="mt-2 flex items-center gap-2">
                <span className="text-[11px] text-[#4E5460]">Preview:</span>
                <span className="text-[11px] text-[#8A8F98] bg-[#0B0C0E] px-2 py-0.5 rounded border border-[#1F2226]">
                  aifoundry.io/p/<span className="text-white font-medium">{handle.trim().toLowerCase() || 'handle'}</span>
                </span>
              </div>
            </div>

            {/* Role/Seniority (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-[#8A8F98] uppercase tracking-wider mb-2" htmlFor="role">
                Role / Seniority <span className="text-[#4E5460] font-normal lowercase">(optional)</span>
              </label>
              <input
                className="w-full bg-[#0B0C0E] border border-[#1F2226] rounded focus:border-[#2B5FFF] focus:ring-1 focus:ring-[#2B5FFF] px-3 py-2 text-sm text-white transition-colors outline-none placeholder-[#4E5460]"
                id="role"
                name="role"
                placeholder="e.g. Lead AI Engineer"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            {generalError && (
              <p className="text-sm text-red-400 text-center font-medium">{generalError}</p>
            )}

            {/* Actions */}
            <div className="pt-6 mt-8 border-t border-[#1F2226] flex flex-col items-center gap-4">
              <button
                onClick={handleContinue}
                disabled={submitting || checkingHandle || handleAvailable === false || !!handleError || !fullName.trim()}
                className="w-full bg-[#E1562A] hover:bg-[#c8461b] text-white font-bold py-3 px-4 rounded transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed text-sm flex justify-center items-center"
                type="button"
              >
                {submitting ? 'Saving...' : 'Continue'}
              </button>
              <button
                onClick={handleSkip}
                disabled={submitting}
                className="text-[#8A8F98] hover:text-white text-xs font-semibold transition-colors duration-200"
                type="button"
              >
                Skip for now
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
