'use client'

import { useState, useEffect, use } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

interface Profile {
  id: string
  email: string
  handle: string | null
  display_name: string | null
  profession: string | null
  role_seniority: string | null
  experience: string | null
  tools: string[]
  goals: string[]
  deletion_scheduled_at: string | null
}

interface SettingsClientProps {
  initialProfile: Profile
}

export function SettingsClient({ initialProfile }: SettingsClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get('tab') || 'profile'

  const [activeTab, setActiveTab] = useState(defaultTab)
  const [profile, setProfile] = useState<Profile>(initialProfile)

  // Profile Form States
  const [displayName, setDisplayName] = useState(profile.display_name || '')
  const [profession, setProfession] = useState(profile.profession || '')
  const [seniority, setSeniority] = useState(profile.role_seniority || 'mid')
  const [experience, setExperience] = useState(profile.experience || '3-5')
  const [handleInput, setHandleInput] = useState(profile.handle || '')
  const [profileMessage, setProfileMessage] = useState<{ text: string; error: boolean } | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)

  // Notifications Preferences
  const [notifPrefs, setNotifPrefs] = useState({
    email_enabled: true,
    push_enabled: true,
    in_app_enabled: true,
    daily_cap: 5,
  })
  const [notifPrefsLoading, setNotifPrefsLoading] = useState(true)
  const [notifMessage, setNotifMessage] = useState<{ text: string; error: boolean } | null>(null)

  // Billing
  const [billingPlan, setBillingPlan] = useState({
    plan: 'free',
    status: 'active',
    current_period_start: null,
    current_period_end: null,
    entitlements: {
      byow_allowed: false,
      roadmap_regen_cooldown_hours: 168,
      unlimited_projects: false,
    },
    invoices: [] as any[],
  })
  const [billingLoading, setBillingLoading] = useState(true)
  const [checkoutStatus, setCheckoutStatus] = useState<string | null>(searchParams.get('checkout'))

  // Privacy (Consent states)
  const [consents, setConsents] = useState({
    telemetry: true,
    adaptation: true,
    graph: false,
  })
  const [exportMessage, setExportMessage] = useState<string | null>(null)
  const [exportDownloadUrl, setExportDownloadUrl] = useState<string | null>(null)

  // Account delete saga
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    // Load tabs data
    const loadNotifPrefs = async () => {
      try {
        const res = await fetch('/api/notifications/preferences')
        if (res.ok) {
          const json = await res.json()
          setNotifPrefs({
            email_enabled: json.email_enabled,
            push_enabled: json.push_enabled,
            in_app_enabled: json.in_app_enabled,
            daily_cap: json.daily_cap,
          })
        }
      } catch (e) {
        console.error(e)
      } finally {
        setNotifPrefsLoading(false)
      }
    }

    const loadBilling = async () => {
      try {
        const res = await fetch('/api/billing/plan')
        if (res.ok) {
          const json = await res.json()
          setBillingPlan(json)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setBillingLoading(false)
      }
    }

    const loadConsents = async () => {
      try {
        const res = await fetch('/api/me/consent')
        if (res.ok) {
          const json = await res.json()
          setConsents({
            telemetry: json.telemetry,
            adaptation: json.adaptation,
            graph: json.graph,
          })
        }
      } catch (e) {
        console.error('Error loading consents:', e)
      }
    }

    loadNotifPrefs()
    loadBilling()
    loadConsents()
  }, [])

  // 1. Save Profile Settings
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileLoading(true)
    setProfileMessage(null)
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: displayName,
          profession: profession,
          role_seniority: seniority,
          experience: experience,
        }),
      })

      const json = await res.json()
      if (res.ok) {
        setProfileMessage({ text: 'Profile updated successfully!', error: false })
        setProfile(json.profile)
      } else {
        setProfileMessage({ text: json.error || 'Failed to update profile.', error: true })
      }
    } catch (err: any) {
      setProfileMessage({ text: err.message || 'An error occurred.', error: true })
    } finally {
      setProfileLoading(false)
    }
  }

  // 2. Save Handle / Account
  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileLoading(true)
    setProfileMessage(null)
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          handle: handleInput,
        }),
      })

      const json = await res.json()
      if (res.ok) {
        setProfileMessage({ text: 'Account settings updated successfully!', error: false })
        setProfile(json.profile)
        router.refresh()
      } else {
        setProfileMessage({ text: json.error || 'Failed to update handle.', error: true })
      }
    } catch (err: any) {
      setProfileMessage({ text: err.message || 'An error occurred.', error: true })
    } finally {
      setProfileLoading(false)
    }
  }

  // 3. Save Notification Preferences
  const handleSaveNotifPrefs = async (e: React.FormEvent) => {
    e.preventDefault()
    setNotifMessage(null)
    try {
      const res = await fetch('/api/notifications/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notifPrefs),
      })
      if (res.ok) {
        setNotifMessage({ text: 'Notification preferences saved!', error: false })
      } else {
        const json = await res.json()
        setNotifMessage({ text: json.error || 'Failed to save preferences.', error: true })
      }
    } catch (err: any) {
      setNotifMessage({ text: err.message || 'Error occurred.', error: true })
    }
  }

  // 4. Billing Upgrade Redirect
  const handleUpgrade = async (planId: 'pro' | 'pro_plus') => {
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      })
      if (res.ok) {
        const json = await res.json()
        router.push(json.checkoutUrl)
      }
    } catch (e) {
      console.error(e)
    }
  }

  // 5. Privacy Consent Toggles
  const handleToggleConsent = async (scope: 'telemetry' | 'adaptation' | 'graph', val: boolean) => {
    // Optimistic Update
    setConsents((prev) => ({ ...prev, [scope]: val }))
    try {
      await fetch('/api/me/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope,
          version: 1,
          granted: val,
        }),
      })
    } catch (e) {
      console.error(e)
    }
  }

  // 6. Privacy Data Export
  const handleRequestExport = async () => {
    setExportMessage('Processing data export request...')
    setExportDownloadUrl(null)
    try {
      const res = await fetch('/api/me/request-export', { method: 'POST' })
      if (res.status === 202) {
        const json = await res.json()
        setExportMessage(json.message)
        // Simulate a small delay before download is available
        setTimeout(() => {
          setExportDownloadUrl(json.download_url)
        }, 1500)
      }
    } catch (e) {
      console.error(e)
      setExportMessage('Export failed. Please try again.')
    }
  }

  // 7. Account Deletion schedule/cancel
  const handleRequestDeletion = async (action: 'schedule' | 'cancel') => {
    setDeleteLoading(true)
    try {
      const res = await fetch('/api/me/request-deletion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (res.ok) {
        const json = await res.json()
        setProfile((prev) => ({ ...prev, deletion_scheduled_at: json.deletion_scheduled_at }))
        router.refresh()
      }
    } catch (e) {
      console.error(e)
    } finally {
      setDeleteLoading(false)
    }
  }

  const menuItems = [
    { id: 'profile', name: 'Profile Details', icon: 'person' },
    { id: 'account', name: 'Account Identity', icon: 'badge' },
    { id: 'security', name: 'Security & Access', icon: 'shield' },
    { id: 'notifications', name: 'Quiet Hours & Channels', icon: 'notifications' },
    { id: 'billing', name: 'Plan & Billing', icon: 'credit_card' },
    { id: 'privacy', name: 'Privacy & GDPR', icon: 'gpp_maybe' },
  ]

  return (
    <div className="flex flex-col md:flex-row gap-8 font-mono">
      {/* Sidebar Nav */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="border border-border-primary bg-bg-panel rounded-[8px] p-2 space-y-1">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  setProfileMessage(null)
                  setNotifMessage(null)
                }}
                className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2B5FFF] text-white'
                    : 'text-text-secondary hover:bg-bg-surface hover:text-text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                {item.name}
              </button>
            )
          })}
        </div>

        {profile.deletion_scheduled_at && (
          <div className="mt-4 border border-red-500/20 bg-red-500/5 rounded-[8px] p-4 text-xs">
            <span className="font-bold text-red-500 flex items-center gap-1.5 mb-1">
              <span className="material-symbols-outlined text-[14px]">warning</span>
              DELETION_PENDING
            </span>
            <p className="text-text-secondary text-[10px] leading-relaxed mb-3">
              Account scheduled for deletion on {new Date(profile.deletion_scheduled_at).toLocaleDateString()}.
            </p>
            <button
              onClick={() => handleRequestDeletion('cancel')}
              disabled={deleteLoading}
              className="w-full text-center bg-red-500 text-white rounded-[6px] py-1.5 text-[10px] font-bold hover:bg-opacity-95 cursor-pointer disabled:opacity-50"
            >
              {deleteLoading ? 'REVOKING...' : 'CANCEL_DELETION'}
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 border border-border-primary bg-bg-panel rounded-[8px] p-8 min-h-[500px]">
        {/* Tab 1: Profile Details */}
        {activeTab === 'profile' && (
          <div>
            <h2 className="text-lg font-bold tracking-wider mb-2">PROFILE_DETAILS</h2>
            <p className="text-xs text-text-secondary mb-6">Manage professional credentials.</p>

            {profileMessage && (
              <div
                className={`border text-xs rounded-[6px] p-3 mb-6 ${
                  profileMessage.error
                    ? 'border-red-500/20 bg-red-500/5 text-red-500'
                    : 'border-green-500/20 bg-green-500/5 text-green-500'
                }`}
              >
                {profileMessage.text}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs text-text-secondary mb-1">DISPLAY_NAME</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none"
                  placeholder="e.g. Alex Johnson"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-text-secondary mb-1">PROFESSION</label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none"
                  placeholder="e.g. Software Engineer"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-text-secondary mb-1">SENIORITY</label>
                  <select
                    value={seniority}
                    onChange={(e) => setSeniority(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none cursor-pointer"
                  >
                    <option value="junior">Junior</option>
                    <option value="mid">Mid-Level</option>
                    <option value="senior">Senior</option>
                    <option value="lead">Lead / Architect</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-text-secondary mb-1">EXPERIENCE</label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none cursor-pointer"
                  >
                    <option value="0-2">0 - 2 years</option>
                    <option value="3-5">3 - 5 years</option>
                    <option value="5-10">5 - 10 years</option>
                    <option value="10+">10+ years</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={profileLoading}
                className="bg-[#2B5FFF] text-white text-xs font-bold rounded-[6px] px-4 py-2 hover:bg-opacity-95 cursor-pointer disabled:opacity-50 transition-all"
              >
                {profileLoading ? 'SAVING...' : 'SAVE_PROFILE_CHANGES'}
              </button>
            </form>
          </div>
        )}

        {/* Tab 2: Account Identity */}
        {activeTab === 'account' && (
          <div>
            <h2 className="text-lg font-bold tracking-wider mb-2">ACCOUNT_IDENTITY</h2>
            <p className="text-xs text-text-secondary mb-6">Manage account address and handles.</p>

            {profileMessage && (
              <div
                className={`border text-xs rounded-[6px] p-3 mb-6 ${
                  profileMessage.error
                    ? 'border-red-500/20 bg-red-500/5 text-red-500'
                    : 'border-green-500/20 bg-green-500/5 text-green-500'
                }`}
              >
                {profileMessage.text}
              </div>
            )}

            <form onSubmit={handleSaveAccount} className="space-y-4 max-w-lg mb-12">
              <div>
                <label className="block text-xs text-text-secondary mb-1">EMAIL_ADDRESS</label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full bg-bg-surface/50 border border-border-primary text-text-secondary text-xs rounded-[6px] px-3 py-2 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs text-text-secondary mb-1">UNIQUE_HANDLE</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-text-secondary">@</span>
                  <input
                    type="text"
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] pl-7 pr-3 py-2 focus:border-[#2B5FFF] focus:outline-none"
                    placeholder="handle"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={profileLoading}
                className="bg-[#2B5FFF] text-white text-xs font-bold rounded-[6px] px-4 py-2 hover:bg-opacity-95 cursor-pointer disabled:opacity-50 transition-all"
              >
                {profileLoading ? 'UPDATING...' : 'UPDATE_IDENTITY_HANDLE'}
              </button>
            </form>

            <div className="border-t border-border-primary pt-8">
              <h3 className="text-sm font-bold text-red-500 mb-2">DANGER_ZONE</h3>
              <p className="text-xs text-text-secondary mb-4 leading-relaxed">
                Delete account. This is a reversible saga with a 30-day grace period where you can cancel. Afterwards, all snapshots and data are wiped.
              </p>

              {profile.deletion_scheduled_at ? (
                <div className="flex items-center gap-4">
                  <span className="text-xs text-red-500 font-bold">
                    Scheduled Deletion Date: {new Date(profile.deletion_scheduled_at).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => handleRequestDeletion('cancel')}
                    disabled={deleteLoading}
                    className="bg-green-600 text-white rounded-[6px] px-4 py-2 text-xs font-bold hover:bg-green-700 cursor-pointer disabled:opacity-50"
                  >
                    {deleteLoading ? 'CANCELLING...' : 'CANCEL_DELETION_SAGA'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleRequestDeletion('schedule')}
                  disabled={deleteLoading}
                  className="bg-red-600 text-white rounded-[6px] px-4 py-2 text-xs font-bold hover:bg-red-700 cursor-pointer disabled:opacity-50"
                >
                  {deleteLoading ? 'SCHEDULING...' : 'INITIATE_ACCOUNT_DELETION'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Security & Access */}
        {activeTab === 'security' && (
          <div>
            <h2 className="text-lg font-bold tracking-wider mb-2">SECURITY_AND_ACCESS</h2>
            <p className="text-xs text-text-secondary mb-6">Manage access credentials and MFA.</p>

            <div className="space-y-6 max-w-lg mb-12">
              <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2">CHANGE_PASSWORD</h3>
              <div>
                <label className="block text-xs text-text-secondary mb-1">CURRENT_PASSWORD</label>
                <input
                  type="password"
                  className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-text-secondary mb-1">NEW_PASSWORD</label>
                <input
                  type="password"
                  className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => alert('Password updated (Mock)')}
                className="bg-[#2B5FFF] text-white text-xs font-bold rounded-[6px] px-4 py-2 hover:bg-opacity-95 cursor-pointer"
              >
                UPDATE_PASSWORD
              </button>
            </div>

            <div className="border-t border-border-primary pt-8 max-w-lg">
              <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2 mb-4">TWO_FACTOR_AUTHENTICATION (MFA)</h3>
              <div className="flex gap-6 items-start">
                <div className="bg-white p-3 rounded-[8px] w-32 h-32 flex-shrink-0 flex items-center justify-center border border-border-primary">
                  {/* Mock QR Code */}
                  <div className="w-full h-full border border-black flex flex-wrap p-1">
                    {Array.from({ length: 64 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-1/8 h-1/8 ${
                          (i % 3 === 0 || i % 7 === 1 || i < 8 || i > 56) ? 'bg-black' : 'bg-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-text-secondary mb-3 leading-relaxed">
                    Scan this QR code with your authenticator app (Google Authenticator, Duo) to configure secure TOTP verification.
                  </p>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Enter 6-digit TOTP code"
                      className="w-full bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => alert('MFA successfully enabled (Mock)')}
                      className="bg-bg-surface border border-[#2B5FFF] text-[#2B5FFF] text-[10px] font-bold rounded-[6px] px-3 py-1.5 hover:bg-[#2B5FFF] hover:text-white transition-all cursor-pointer"
                    >
                      VERIFY_AND_ENROLL
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Quiet Hours & Channels */}
        {activeTab === 'notifications' && (
          <div>
            <h2 className="text-lg font-bold tracking-wider mb-2">QUIET_HOURS_AND_CHANNELS</h2>
            <p className="text-xs text-text-secondary mb-6">Enforce capped behavioral settings.</p>

            {notifMessage && (
              <div
                className={`border text-xs rounded-[6px] p-3 mb-6 ${
                  notifMessage.error
                    ? 'border-red-500/20 bg-red-500/5 text-red-500'
                    : 'border-green-500/20 bg-green-500/5 text-green-500'
                }`}
              >
                {notifMessage.text}
              </div>
            )}

            {notifPrefsLoading ? (
              <div className="text-xs text-text-secondary">Loading preferences...</div>
            ) : (
              <form onSubmit={handleSaveNotifPrefs} className="space-y-6 max-w-lg">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2 mb-3">
                    ACTIVE_CHANNELS
                  </h3>
                  <label className="flex items-center gap-3 text-xs text-text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifPrefs.in_app_enabled}
                      onChange={(e) => setNotifPrefs(prev => ({ ...prev, in_app_enabled: e.target.checked }))}
                      className="rounded bg-bg-surface border-border-primary text-[#2B5FFF] focus:ring-[#2B5FFF]"
                    />
                    <span>In-App notification alerts</span>
                  </label>
                  <label className="flex items-center gap-3 text-xs text-text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifPrefs.email_enabled}
                      onChange={(e) => setNotifPrefs(prev => ({ ...prev, email_enabled: e.target.checked }))}
                      className="rounded bg-bg-surface border-border-primary text-[#2B5FFF] focus:ring-[#2B5FFF]"
                    />
                    <span>Email digests & summaries</span>
                  </label>
                  <label className="flex items-center gap-3 text-xs text-text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifPrefs.push_enabled}
                      onChange={(e) => setNotifPrefs(prev => ({ ...prev, push_enabled: e.target.checked }))}
                      className="rounded bg-bg-surface border-border-primary text-[#2B5FFF] focus:ring-[#2B5FFF]"
                    />
                    <span>Browser desktop push alerts</span>
                  </label>
                </div>

                <div className="space-y-3 pt-4">
                  <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2 mb-3">
                    BEHAVIORAL_LIMITS
                  </h3>
                  <div>
                    <label className="block text-xs text-text-secondary mb-1">DAILY_NOTIFICATION_CAP</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={notifPrefs.daily_cap}
                      onChange={(e) => setNotifPrefs(prev => ({ ...prev, daily_cap: parseInt(e.target.value, 10) || 0 }))}
                      className="w-32 bg-bg-surface border border-border-primary text-text-primary text-xs rounded-[6px] px-3 py-2 focus:border-[#2B5FFF] focus:outline-none"
                    />
                    <p className="text-[10px] text-text-secondary mt-1.5">
                      Enforces a hard limit on system dispatches to prevent distraction. (Default: 5).
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-[#2B5FFF] text-white text-xs font-bold rounded-[6px] px-4 py-2 hover:bg-opacity-95 cursor-pointer transition-all"
                >
                  SAVE_NOTIFICATION_PREFERENCES
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 5: Plan & Billing */}
        {activeTab === 'billing' && (
          <div>
            <h2 className="text-lg font-bold tracking-wider mb-2">PLAN_AND_BILLING</h2>
            <p className="text-xs text-text-secondary mb-6">Manage subscription entitlements.</p>

            {checkoutStatus === 'success' && (
              <div className="border border-green-500/20 bg-green-500/5 text-green-500 text-xs rounded-[6px] p-3 mb-6">
                Upgrade successful! Welcome to your new plan entitlements.
              </div>
            )}
            {checkoutStatus === 'cancelled' && (
              <div className="border border-red-500/20 bg-red-500/5 text-red-500 text-xs rounded-[6px] p-3 mb-6">
                Stripe payment checkout cancelled. No changes were made.
              </div>
            )}

            {billingLoading ? (
              <div className="text-xs text-text-secondary">Loading billing details...</div>
            ) : (
              <div className="space-y-8">
                {/* Active Plan Card */}
                <div className="border border-border-primary bg-bg-surface rounded-[8px] p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[10px] font-mono bg-bg-panel border border-border-primary rounded-[4px] px-2 py-0.5 font-bold uppercase text-text-secondary">
                      CURRENT_PLAN
                    </span>
                    <h3 className="text-xl font-bold font-mono text-[#FF5C00] mt-1 uppercase">
                      {billingPlan.plan} (Status: {billingPlan.status})
                    </h3>
                    <p className="text-[10px] text-text-secondary font-mono mt-0.5">
                      {billingPlan.current_period_end
                        ? `Renews on ${new Date(billingPlan.current_period_end).toLocaleDateString()}`
                        : 'Free tier subscription. Basic access.'}
                    </p>
                  </div>
                  {billingPlan.plan === 'free' && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleUpgrade('pro')}
                        className="bg-[#2B5FFF] text-white hover:bg-opacity-95 text-xs font-bold rounded-[6px] px-4 py-2 cursor-pointer"
                      >
                        UPGRADE_TO_PRO ($29/mo)
                      </button>
                      <button
                        onClick={() => handleUpgrade('pro_plus')}
                        className="border border-[#2B5FFF] text-[#2B5FFF] hover:bg-[#2B5FFF] hover:text-white text-xs font-bold rounded-[6px] px-4 py-2 cursor-pointer transition-all"
                      >
                        UPGRADE_TO_PRO+ ($79/mo)
                      </button>
                    </div>
                  )}
                </div>

                {/* Feature Entitlements */}
                <div>
                  <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2 mb-3">
                    FEATURE_ENTITLEMENTS
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-border-primary bg-bg-surface/30 p-4 rounded-[6px] flex items-center justify-between">
                      <span className="text-xs text-text-secondary">BYOW Custom Workflows</span>
                      <span className="text-xs font-bold font-mono">
                        {billingPlan.entitlements.byow_allowed ? 'ALLOWED' : 'DISABLED'}
                      </span>
                    </div>
                    <div className="border border-border-primary bg-bg-surface/30 p-4 rounded-[6px] flex items-center justify-between">
                      <span className="text-xs text-text-secondary">Roadmap Regen Cooldown</span>
                      <span className="text-xs font-bold font-mono">
                        {billingPlan.entitlements.roadmap_regen_cooldown_hours === 0
                          ? 'UNLIMITED'
                          : `${billingPlan.entitlements.roadmap_regen_cooldown_hours} hours`}
                      </span>
                    </div>
                    <div className="border border-border-primary bg-bg-surface/30 p-4 rounded-[6px] flex items-center justify-between col-span-1 sm:col-span-2">
                      <span className="text-xs text-text-secondary">Projects Gate</span>
                      <span className="text-xs font-bold font-mono">
                        {billingPlan.entitlements.unlimited_projects ? 'UNLIMITED PROJECTS' : '1 ACTIVE PROJECT GATE'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Invoice History */}
                <div>
                  <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2 mb-3">
                    INVOICE_HISTORY
                  </h3>
                  {billingPlan.invoices.length === 0 ? (
                    <div className="text-xs text-text-secondary py-4 text-center border border-dashed border-border-primary rounded-[6px]">
                      No invoice history found.
                    </div>
                  ) : (
                    <div className="border border-border-primary rounded-[6px] overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-bg-surface text-text-secondary border-b border-border-primary">
                            <th className="p-3">INVOICE_ID</th>
                            <th className="p-3">AMOUNT</th>
                            <th className="p-3">STATUS</th>
                            <th className="p-3">DATE</th>
                            <th className="p-3 text-right">LINK</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-primary">
                          {billingPlan.invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-bg-surface/30">
                              <td className="p-3 font-bold font-mono">{inv.stripe_invoice_id}</td>
                              <td className="p-3 font-mono">${(inv.amount_paid / 100).toFixed(2)}</td>
                              <td className="p-3">
                                <span className="px-2 py-0.5 text-[10px] rounded-[4px] bg-green-500/10 text-green-500 font-bold font-mono">
                                  {inv.status.toUpperCase()}
                                </span>
                              </td>
                              <td className="p-3 text-text-secondary">
                                {new Date(inv.created_at).toLocaleDateString()}
                              </td>
                              <td className="p-3 text-right">
                                {inv.hosted_invoice_url && (
                                  <a
                                    href={inv.hosted_invoice_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#2B5FFF] hover:underline"
                                  >
                                    View
                                  </a>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Privacy & GDPR */}
        {activeTab === 'privacy' && (
          <div>
            <h2 className="text-lg font-bold tracking-wider mb-2">PRIVACY_AND_GDPR</h2>
            <p className="text-xs text-text-secondary mb-6">Transparency Dashboard for consent registry.</p>

            <div className="space-y-8">
              {/* Consent Toggles */}
              <div>
                <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2 mb-3">
                  CONSENT_REGISTRY
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start justify-between border border-border-primary rounded-[6px] p-4 bg-bg-surface/30">
                    <div className="max-w-md pr-4">
                      <h4 className="text-xs font-bold text-text-primary">Interaction Telemetry & Analytics</h4>
                      <p className="text-[10px] text-text-secondary leading-relaxed mt-1">
                        Collect interaction counts, duration metric triggers, and tool uses to optimize baseline calibrations.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={consents.telemetry}
                        onChange={(e) => handleToggleConsent('telemetry', e.target.checked)}
                        className="rounded bg-bg-surface border-border-primary text-[#2B5FFF] focus:ring-[#2B5FFF] w-4 h-4"
                      />
                    </label>
                  </div>

                  <div className="flex items-start justify-between border border-border-primary rounded-[6px] p-4 bg-bg-surface/30">
                    <div className="max-w-md pr-4">
                      <h4 className="text-xs font-bold text-text-primary">Opt-in Model Adaptation & Feedback</h4>
                      <p className="text-[10px] text-text-secondary leading-relaxed mt-1">
                        Permit in-domain grounding models to utilize history evidence delta projections for roadmap generation.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={consents.adaptation}
                        onChange={(e) => handleToggleConsent('adaptation', e.target.checked)}
                        className="rounded bg-bg-surface border-border-primary text-[#2B5FFF] focus:ring-[#2B5FFF] w-4 h-4"
                      />
                    </label>
                  </div>

                  <div className="flex items-start justify-between border border-border-primary rounded-[6px] p-4 bg-bg-surface/30">
                    <div className="max-w-md pr-4">
                      <h4 className="text-xs font-bold text-text-primary">Skill & Workflow Graph Projection</h4>
                      <p className="text-[10px] text-text-secondary leading-relaxed mt-1">
                        Project user readiness score nodes into the anonymized skill mapping nodes (gates recommendations).
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={consents.graph}
                        onChange={(e) => handleToggleConsent('graph', e.target.checked)}
                        className="rounded bg-bg-surface border-border-primary text-[#2B5FFF] focus:ring-[#2B5FFF] w-4 h-4"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Data Dimensions */}
              <div>
                <h3 className="text-xs font-bold text-text-primary border-b border-border-primary pb-2 mb-3">
                  HELD_DATA_DIMENSIONS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="border border-border-primary p-4 rounded-[6px] text-center bg-bg-surface/20">
                    <span className="text-[10px] text-text-secondary block uppercase">Metadata Profile</span>
                    <span className="text-xl font-bold font-mono mt-1 block">1.8 KB</span>
                  </div>
                  <div className="border border-border-primary p-4 rounded-[6px] text-center bg-bg-surface/20">
                    <span className="text-[10px] text-text-secondary block uppercase">Interaction Logs</span>
                    <span className="text-xl font-bold font-mono mt-1 block">42 Entries</span>
                  </div>
                  <div className="border border-border-primary p-4 rounded-[6px] text-center bg-bg-surface/20">
                    <span className="text-[10px] text-text-secondary block uppercase">Uploads Storage</span>
                    <span className="text-xl font-bold font-mono mt-1 block">12.5 MB</span>
                  </div>
                </div>
              </div>

              {/* DSAR Actions */}
              <div className="border-t border-border-primary pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-text-primary">PORTABLE_DATA_EXPORT (DSAR)</h4>
                  <p className="text-[10px] text-text-secondary leading-relaxed mt-1">
                    Download a full, signed JSON export bundle of all database tables held under your identity.
                  </p>
                </div>
                <div>
                  {exportDownloadUrl ? (
                    <a
                      href={exportDownloadUrl}
                      className="bg-green-600 text-white text-xs font-bold rounded-[6px] px-4 py-2 hover:bg-green-700 block text-center"
                    >
                      DOWNLOAD_EXPORT_DATA
                    </a>
                  ) : (
                    <button
                      onClick={handleRequestExport}
                      className="bg-bg-surface border border-border-primary hover:bg-bg-panel text-xs font-bold rounded-[6px] px-4 py-2 cursor-pointer block"
                    >
                      REQUEST_DATA_EXPORT
                    </button>
                  )}
                  {exportMessage && !exportDownloadUrl && (
                    <p className="text-[10px] text-text-secondary mt-1.5 text-center">{exportMessage}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
