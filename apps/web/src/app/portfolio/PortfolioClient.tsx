'use client'

import { useState, useEffect } from 'react'
import { 
  Sparkles, 
  ShieldAlert, 
  ExternalLink, 
  Lock, 
  Check, 
  Copy, 
  Save, 
  Globe, 
  Eye, 
  Loader2, 
  Info,
  ChevronRight,
  User,
  BookOpen
} from 'lucide-react'

interface Profile {
  handle: string
  display_name: string
  profession: string
  role_seniority: string
  experience: number
}

interface Portfolio {
  id: string
  published: boolean
  bio: string | null
  featured_skills: string[] | null
}

interface Score {
  composite: number
  level: string
  confidence_interval: number
}

interface Artifact {
  artifact_id: string
  solution_text: string | null
  review_result: {
    score: number
    complianceStatus: string
    strengths: string[]
    recommendations: string[]
    evaluationDetail: string
  } | null
  confidential: boolean
  created_at: string
  title: string
  dimension: string
  is_curated: boolean
}

export function PortfolioClient() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  
  const [profile, setProfile] = useState<Profile | null>(null)
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [score, setScore] = useState<Score | null>(null)
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  
  // Local form states
  const [bio, setBio] = useState('')
  const [skillsText, setSkillsText] = useState('')
  const [curatedIds, setCuratedIds] = useState<string[]>([])
  
  const [showConsentModal, setShowConsentModal] = useState(false)
  const [hasConsented, setHasConsented] = useState(false)
  
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const fetchPortfolioData = async () => {
    try {
      const res = await fetch('/api/portfolios/me')
      if (res.ok) {
        const data = await res.json()
        setProfile(data.profile)
        setPortfolio(data.portfolio)
        setScore(data.score)
        setArtifacts(data.artifacts || [])
        
        // Initialize form states
        setBio(data.portfolio?.bio || '')
        setSkillsText((data.portfolio?.featured_skills || []).join(', '))
        setCuratedIds(
          (data.artifacts || [])
            .filter((a: Artifact) => a.is_curated)
            .map((a: Artifact) => a.artifact_id)
        )
      } else {
        showNotice('error', 'Failed to load portfolio details.')
      }
    } catch (err) {
      console.error(err)
      showNotice('error', 'Error connecting to the server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPortfolioData()
  }, [])

  const showNotice = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const handleCopyLink = () => {
    if (!profile) return
    const publicUrl = `${window.location.origin}/p/${profile.handle}`
    navigator.clipboard.writeText(publicUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    showNotice('success', 'Public URL copied to clipboard!')
  }

  const handleToggleArtifact = (artifactId: string) => {
    setCuratedIds(prev => 
      prev.includes(artifactId)
        ? prev.filter(id => id !== artifactId)
        : [...prev, artifactId]
    )
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const skillsArray = skillsText
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0)

      const res = await fetch('/api/portfolios/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bio,
          featured_skills: skillsArray,
          curated_artifacts: curatedIds
        })
      })

      if (res.ok) {
        const data = await res.json()
        setPortfolio(data.portfolio)
        setArtifacts(data.artifacts || [])
        showNotice('success', 'Portfolio configuration saved successfully.')
      } else {
        const errJson = await res.json().catch(() => ({}))
        showNotice('error', errJson.error || 'Failed to save portfolio configuration.')
      }
    } catch (err) {
      console.error(err)
      showNotice('error', 'Network error. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handlePublishClick = () => {
    // Check if any of the curated artifacts are confidential
    const selectedConfidential = artifacts.filter(
      a => curatedIds.includes(a.artifact_id) && a.confidential
    )

    if (selectedConfidential.length > 0) {
      setShowConsentModal(true)
    } else {
      executePublish([])
    }
  }

  const executePublish = async (consentedIds: string[]) => {
    setPublishing(true)
    try {
      const res = await fetch('/api/portfolios/me/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentedArtifactIds: consentedIds
        })
      })

      if (res.ok) {
        showNotice('success', 'Portfolio published successfully!')
        setShowConsentModal(false)
        setHasConsented(false)
        await fetchPortfolioData()
      } else {
        const errJson = await res.json().catch(() => ({}))
        showNotice('error', errJson.error || 'Failed to publish portfolio.')
      }
    } catch (err) {
      console.error(err)
      showNotice('error', 'Network error during publish.')
    } finally {
      setPublishing(false)
    }
  }

  const handleUnpublish = async () => {
    setPublishing(true)
    try {
      const res = await fetch('/api/portfolios/me/unpublish', {
        method: 'POST'
      })

      if (res.ok) {
        showNotice('success', 'Portfolio unpublished. It is no longer visible to the public.')
        await fetchPortfolioData()
      } else {
        showNotice('error', 'Failed to unpublish portfolio.')
      }
    } catch (err) {
      console.error(err)
      showNotice('error', 'Network error during unpublish.')
    } finally {
      setPublishing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#2B5FFF] animate-spin" />
          <span className="font-mono text-xs text-text-secondary">RETRIEVING_PORTFOLIO_STATE...</span>
        </div>
      </div>
    )
  }

  const confidentialCurated = artifacts.filter(
    a => curatedIds.includes(a.artifact_id) && a.confidential
  )

  return (
    <div className="flex-grow p-6 md:p-8 max-w-[1200px] w-full mx-auto flex flex-col gap-6">
      
      {/* Notifications banner */}
      {notification && (
        <div className={`p-4 rounded-md border text-xs font-mono flex items-center gap-2.5 transition-all animate-in fade-in slide-in-from-top-2 duration-200 ${
          notification.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
            : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          {notification.type === 'success' ? <Check className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header Profile Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border-primary pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">
              PORTFOLIO_OPS
            </span>
            {portfolio?.published ? (
              <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <Globe className="w-2.5 h-2.5" /> PUBLIC
              </span>
            ) : (
              <span className="bg-text-secondary/10 border border-border-primary text-text-secondary font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                PRIVATE_DRAFT
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold mt-2 text-text-primary">Portfolio Proof Surface</h1>
          <p className="text-xs text-text-secondary mt-1">
            Curate your verified capabilities, write a professional profile summary, and publish to share with recruiters or peers.
          </p>
        </div>

        {/* Public Sharing Operations */}
        <div className="flex items-center gap-2.5">
          {portfolio?.published ? (
            <>
              <a 
                href={`/p/${profile?.handle}`}
                target="_blank"
                rel="noreferrer"
                className="bg-bg-panel hover:bg-bg-panel/80 border border-border-primary text-text-primary text-xs font-mono py-2.5 px-4 rounded flex items-center gap-1.5 transition-colors cursor-pointer select-none"
              >
                <Eye className="w-3.5 h-3.5" /> VIEW_PUBLIC
              </a>
              <button
                onClick={handleCopyLink}
                className="bg-bg-panel hover:bg-bg-panel/80 border border-border-primary text-text-primary text-xs font-mono py-2.5 px-4 rounded flex items-center gap-1.5 transition-colors cursor-pointer select-none"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                SHARE_LINK
              </button>
              <button
                onClick={handleUnpublish}
                disabled={publishing}
                className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-xs font-mono py-2.5 px-4 rounded flex items-center gap-1.5 transition-colors cursor-pointer select-none"
              >
                {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                UNPUBLISH
              </button>
            </>
          ) : (
            <button
              onClick={handlePublishClick}
              disabled={publishing || curatedIds.length === 0}
              className="bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white text-xs font-mono py-2.5 px-4 rounded flex items-center gap-1.5 transition-colors cursor-pointer select-none disabled:opacity-40"
            >
              {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
              PUBLISH_PORTFOLIO
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Profile Summary & Editor */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Profile Card Info */}
          <div className="bg-bg-surface border border-border-primary rounded-lg p-5 md:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-border-secondary">
              <User className="w-4 h-4 text-[#2B5FFF]" />
              <h2 className="text-xs font-bold font-mono tracking-wider text-text-primary uppercase">PROFESSIONAL_INFO</h2>
            </div>
            
            {profile && (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-[10px] font-mono text-text-secondary uppercase font-bold">Name & Handle</label>
                  <p className="text-sm font-bold text-text-primary mt-0.5">{profile.display_name}</p>
                  <p className="text-xs text-text-secondary font-mono mt-0.5">@{profile.handle}</p>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-text-secondary uppercase font-bold">Profession & Seniority</label>
                  <p className="text-xs text-text-primary capitalize mt-0.5">{profile.profession} · {profile.role_seniority}</p>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-text-secondary uppercase font-bold">Years of Experience</label>
                  <p className="text-xs text-text-primary mt-0.5">{profile.experience} years</p>
                </div>
              </div>
            )}

            {score && (
              <div className="bg-bg-panel border border-border-secondary rounded p-3 flex items-center justify-between mt-1">
                <div>
                  <span className="text-[10px] font-mono text-text-secondary uppercase font-bold block">VERIFIED_SCORE</span>
                  <span className="text-xs font-semibold text-[#2B5FFF] font-mono mt-0.5">{score.level}</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black font-mono block text-[#2B5FFF]">{Math.round(score.composite * 100)}</span>
                  <span className="text-[9px] font-mono text-text-secondary block">CI_RANGE: ±{Math.round(score.confidence_interval * 100)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Bio and Skills Editor Form */}
          <div className="bg-bg-surface border border-border-primary rounded-lg p-5 md:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-border-secondary">
              <Sparkles className="w-4 h-4 text-[#2B5FFF]" />
              <h2 className="text-xs font-bold font-mono tracking-wider text-text-primary uppercase">EDIT_PRESENTATION</h2>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-text-secondary uppercase font-bold">
                  Professional Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your AI-leverage expertise, preferred workflow frameworks, and core professional specialization."
                  rows={4}
                  className="w-full bg-bg-panel border border-border-primary rounded-[6px] p-3 text-xs font-mono text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-[#2B5FFF] transition-all resize-none leading-relaxed"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-text-secondary uppercase font-bold">
                  Featured AI Skills (Comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="e.g., Schema Enforcement, Defensive Prompting, Log Parsing"
                  className="w-full bg-bg-panel border border-border-primary rounded-[6px] p-3 text-xs font-mono text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-[#2B5FFF] transition-all"
                />
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white text-xs font-mono py-2.5 px-4 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none disabled:opacity-40"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                SAVE_CONFIGURATION
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Milestones checklist */}
        <div className="lg:col-span-2 bg-bg-surface border border-border-primary rounded-lg p-5 md:p-6 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border-secondary">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2B5FFF]" />
              <h2 className="text-xs font-bold font-mono tracking-wider text-text-primary uppercase">CURATE_MILESTONES</h2>
            </div>
            <span className="text-[10px] font-mono text-text-secondary bg-bg-panel border border-border-secondary py-1 px-2.5 rounded">
              CURATED_ITEMS: {curatedIds.length} / {artifacts.length}
            </span>
          </div>

          {artifacts.length === 0 ? (
            <div className="border border-dashed border-border-primary rounded-md p-8 text-center bg-bg-panel/10">
              <Info className="w-6 h-6 text-text-secondary mx-auto mb-2" />
              <span className="text-xs font-bold text-text-primary block">No milestones completed yet.</span>
              <p className="text-[10px] text-text-secondary mt-1">Complete challenge roadmap milestones in the workspace first.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {artifacts.map((a) => {
                const isSelected = curatedIds.includes(a.artifact_id)
                return (
                  <div 
                    key={a.artifact_id}
                    onClick={() => handleToggleArtifact(a.artifact_id)}
                    className={`border rounded-lg p-4 flex items-start justify-between gap-4 cursor-pointer transition-all hover:bg-bg-panel/40 select-none ${
                      isSelected 
                        ? 'border-[#2B5FFF]/40 bg-[#2B5FFF]/5' 
                        : 'border-border-primary bg-bg-panel/15'
                    }`}
                  >
                    <div className="flex-grow flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono text-[#2B5FFF] font-bold uppercase">
                          {a.dimension}
                        </span>
                        {a.confidential && (
                          <span className="bg-[#E1562A]/10 border border-[#E1562A]/20 text-[#E1562A] font-mono text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> CONFIDENTIAL
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-text-primary leading-tight mt-0.5">
                        {a.title}
                      </h3>
                      <p className="text-[10px] font-mono text-text-secondary mt-1">
                        SCORE: {a.review_result?.score || 85} · COMPLETED: {new Date(a.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                      isSelected 
                        ? 'bg-[#2B5FFF] border-[#2B5FFF] text-white' 
                        : 'border-border-primary bg-bg-surface'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>

      {/* Confidentiality consent dialog modal */}
      {showConsentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-bg-surface border border-border-primary rounded-lg max-w-[500px] w-full p-6 md:p-8 flex flex-col gap-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 pb-3 border-b border-border-secondary text-[#E1562A]">
              <Lock className="w-5 h-5 shrink-0" />
              <h3 className="text-md font-bold font-mono uppercase tracking-wider text-text-primary">CONFIDENTIALITY_CONSENT</h3>
            </div>

            <div className="flex flex-col gap-3 text-xs leading-relaxed text-text-secondary">
              <p>
                Your portfolio contains milestones marked as <strong className="text-text-primary">CONFIDENTIAL</strong> that are curated for public display:
              </p>
              
              <ul className="list-disc pl-4 flex flex-col gap-1.5 text-text-primary font-mono bg-bg-panel/40 p-3.5 border border-border-secondary rounded">
                {confidentialCurated.map(c => (
                  <li key={c.artifact_id}>{c.title}</li>
                ))}
              </ul>

              <p>
                Under our system constraints, you must confirm explicit re-consent before these items can be projected on a public portfolio page.
              </p>
            </div>

            {/* Checkbox consent */}
            <div className="flex items-start gap-3 bg-[#E1562A]/5 border border-[#E1562A]/15 p-4 rounded">
              <input 
                type="checkbox"
                id="confidential-consent-chk"
                checked={hasConsented}
                onChange={(e) => setHasConsented(e.target.checked)}
                className="w-4 h-4 accent-[#E1562A] shrink-0 mt-0.5 cursor-pointer"
              />
              <label htmlFor="confidential-consent-chk" className="text-[11px] leading-snug text-text-primary select-none cursor-pointer">
                I hereby grant consent to make these confidential milestones public. I understand they will be visible to external recruiters and third parties.
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border-secondary pt-4">
              <button
                onClick={() => {
                  setShowConsentModal(false)
                  setHasConsented(false)
                }}
                className="bg-bg-base/20 hover:bg-bg-base/40 text-text-secondary hover:text-text-primary font-mono text-[10px] font-bold py-2.5 px-4 rounded transition-all cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={() => executePublish(confidentialCurated.map(c => c.artifact_id))}
                disabled={!hasConsented || publishing}
                className="bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white font-mono text-[10px] font-bold py-2.5 px-4 rounded transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40 select-none"
              >
                {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                CONFIRM_&_PUBLISH
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
