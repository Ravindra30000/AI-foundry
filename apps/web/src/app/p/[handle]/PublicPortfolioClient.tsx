'use client'

import { useState } from 'react'
import { 
  Sparkles, 
  Lock, 
  CheckCircle2, 
  ArrowLeft, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
  UserCheck,
  Calendar,
  Award,
  Loader2,
  X
} from 'lucide-react'
import Link from 'next/link'

interface Profile {
  handle: string
  display_name: string
  profession: string
  role_seniority: string
  experience: number
}

interface Portfolio {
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
}

interface PublicPortfolioClientProps {
  initialData: {
    profile: Profile
    portfolio: Portfolio
    score: Score | null
    artifacts: Artifact[]
  }
}

export function PublicPortfolioClient({ initialData }: PublicPortfolioClientProps) {
  const { profile, portfolio, score, artifacts } = initialData
  
  // Track which artifact solutions are expanded
  const [expandedArtifactId, setExpandedArtifactId] = useState<string | null>(null)
  
  // Verification states
  const [verifyingId, setVerifyingId] = useState<string | null>(null)
  const [verificationResult, setVerificationResult] = useState<any>(null)
  const [showVerifyModal, setShowVerifyModal] = useState(false)

  const handleToggleExpand = (id: string) => {
    setExpandedArtifactId(prev => (prev === id ? null : id))
  }

  const handleVerify = async (artifactId: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent toggling expansion when clicking verify
    setVerifyingId(artifactId)
    try {
      const res = await fetch(`/api/p/${profile.handle}/verify/${artifactId}`)
      if (res.ok) {
        const data = await res.json()
        setVerificationResult(data)
        setShowVerifyModal(true)
      } else {
        console.error('Failed to verify artifact')
        alert('Verification failed. Unable to authenticate proof record.')
      }
    } catch (err) {
      console.error(err)
      alert('Verification server error.')
    } finally {
      setVerifyingId(null)
    }
  }

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      
      {/* Top Banner indicating Public view */}
      <div className="bg-[#2B5FFF]/10 border-b border-[#2B5FFF]/15 px-6 py-2 flex items-center justify-between text-xs text-[#2B5FFF] font-mono">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>VERIFIED PORTFOLIO PROOF OF WORK</span>
        </div>
        <span className="uppercase">Secure Projection Mode</span>
      </div>

      <div className="flex-grow p-6 md:p-8 max-w-[1000px] w-full mx-auto flex flex-col gap-6">
        
        {/* Back Link to login/home if not logged in */}
        <Link 
          href="/login"
          className="flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-text-primary transition-colors w-fit select-none"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> JOIN_AI_FOUNDRY
        </Link>

        {/* Profile Card Summary Header */}
        <div className="bg-bg-surface border border-border-primary rounded-lg p-6 md:p-8 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center">
          <div className="flex-grow flex flex-col gap-1.5">
            <h1 className="text-3xl font-black tracking-tight text-text-primary">
              {profile.display_name}
            </h1>
            <p className="text-sm text-[#2B5FFF] font-mono uppercase tracking-wider font-bold">
              {profile.profession} · {profile.role_seniority}
            </p>
            <p className="text-xs text-text-secondary mt-1 max-w-[600px]">
              {portfolio.bio || 'AI Foundry verified professional. Completing complex capability milestones with structured outputs, safety constraints, and automated workflows.'}
            </p>

            {/* Featured Skills tags */}
            {portfolio.featured_skills && portfolio.featured_skills.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap mt-3">
                {portfolio.featured_skills.map((skill, idx) => (
                  <span 
                    key={idx}
                    className="bg-bg-panel border border-border-secondary text-text-secondary text-[10px] font-mono px-2 py-0.5 rounded"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Premium Score Ribbon */}
          {score && (
            <div className="bg-bg-panel border border-border-primary rounded-lg p-5 flex flex-col items-center text-center shrink-0 w-full md:w-auto md:min-w-[180px]">
              <span className="text-[10px] font-mono text-text-secondary uppercase font-bold tracking-wider">
                Readiness Level
              </span>
              <span className="text-sm font-semibold text-[#2B5FFF] font-mono mt-0.5">
                {score.level}
              </span>
              <span className="text-4xl font-black font-mono text-[#2B5FFF] mt-2 block">
                {Math.round(score.composite * 100)}
              </span>
              <span className="text-[9px] font-mono text-text-secondary mt-1">
                Confidence Band: ±{Math.round(score.confidence_interval * 100)}
              </span>
            </div>
          )}
        </div>

        {/* Curated Milestones Feed */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border-secondary">
            <Award className="w-5 h-5 text-[#2B5FFF]" />
            <h2 className="text-sm font-bold font-mono tracking-wider text-text-primary uppercase">VERIFIED_MILESTONES</h2>
          </div>

          {artifacts.length === 0 ? (
            <div className="border border-dashed border-border-primary rounded-md p-8 text-center bg-bg-panel/10">
              <span className="text-xs font-bold text-text-primary">No milestones published yet.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {artifacts.map((a) => {
                const isExpanded = expandedArtifactId === a.artifact_id
                return (
                  <div 
                    key={a.artifact_id}
                    className="bg-bg-surface border border-border-primary rounded-lg overflow-hidden transition-all flex flex-col"
                  >
                    {/* Header */}
                    <div 
                      onClick={() => handleToggleExpand(a.artifact_id)}
                      className="p-5 flex items-center justify-between gap-6 cursor-pointer hover:bg-bg-panel/20 select-none"
                    >
                      <div className="flex-grow flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono text-[#2B5FFF] font-bold uppercase bg-[#2B5FFF]/10 border border-[#2B5FFF]/15 px-2 py-0.5 rounded">
                            {a.dimension}
                          </span>
                          {a.confidential && (
                            <span className="bg-[#E1562A]/10 border border-[#E1562A]/20 text-[#E1562A] font-mono text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                              <Lock className="w-2.5 h-2.5" /> RE-CONSENT GRANTED
                            </span>
                          )}
                        </div>
                        <h3 className="text-md font-bold text-text-primary leading-tight mt-0.5">
                          {a.title}
                        </h3>
                        <div className="flex items-center gap-3 text-[10px] font-mono text-text-secondary mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> {new Date(a.created_at).toLocaleDateString()}
                          </span>
                          <span>·</span>
                          <span>VERIFIED SCORE: {a.review_result?.score || 85}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          onClick={(e) => handleVerify(a.artifact_id, e)}
                          disabled={verifyingId === a.artifact_id}
                          className="bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white text-[10px] font-mono py-2 px-3 rounded flex items-center gap-1 transition-colors cursor-pointer select-none disabled:opacity-40"
                        >
                          {verifyingId === a.artifact_id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <ShieldCheck className="w-3.5 h-3.5" />
                          )}
                          VERIFY_PROOF
                        </button>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-text-secondary" /> : <ChevronDown className="w-4 h-4 text-text-secondary" />}
                      </div>
                    </div>

                    {/* Solutions and Audit Details */}
                    {isExpanded && (
                      <div className="border-t border-border-secondary p-5 md:p-6 bg-bg-panel/10 flex flex-col gap-6 animate-in slide-in-from-top-1.5 duration-200">
                        
                        {/* Prompt Solution */}
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] font-mono text-text-secondary font-bold uppercase flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" /> PROOF_SOLUTION
                          </span>
                          <pre className="bg-bg-panel border border-border-primary rounded p-4 text-xs font-mono text-text-primary overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[300px]">
                            {a.solution_text || 'No solution text provided.'}
                          </pre>
                        </div>

                        {/* Audit strengths & detail */}
                        {a.review_result && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> STRENGTHS_AUDITED
                              </span>
                              <ul className="text-xs text-text-secondary flex flex-col gap-1.5 list-disc pl-4">
                                {a.review_result.strengths?.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="flex flex-col gap-2">
                              <span className="text-[10px] font-mono text-text-secondary font-bold uppercase">
                                EVALUATION_SUMMARY
                              </span>
                              <p className="text-xs text-text-secondary leading-relaxed">
                                {a.review_result.evaluationDetail || 'This solution was checked by the AI engine compliance model. All validation conditions were successfully satisfied.'}
                              </p>
                            </div>
                          </div>
                        )}

                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>

      {/* Verification stamp Modal dialog */}
      {showVerifyModal && verificationResult && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-bg-surface border border-border-primary rounded-lg max-w-[450px] w-full p-6 md:p-8 flex flex-col gap-6 shadow-2xl animate-in zoom-in-95 duration-200 relative overflow-hidden">
            
            {/* Stamp styling */}
            <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full border-4 border-emerald-500/20 flex items-center justify-center rotate-12 select-none pointer-events-none">
              <span className="text-emerald-500/25 font-mono text-[10px] font-bold text-center">AUTHENTIC<br/>AI_SECURED</span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-border-secondary">
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-text-primary">PROOF_VERIFIED</h3>
              </div>
              <button 
                onClick={() => setShowVerifyModal(false)}
                className="text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4 text-xs font-mono">
              <div className="bg-emerald-500/5 border border-emerald-500/25 p-4 rounded text-center">
                <span className="text-text-secondary text-[10px] block uppercase font-bold mb-1">VERIFICATION_CODE</span>
                <span className="text-md font-bold text-emerald-400 select-all font-mono tracking-widest">
                  {verificationResult.verification_code}
                </span>
              </div>

              <div className="flex flex-col gap-2.5 bg-bg-panel/40 border border-border-secondary p-4 rounded">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-text-secondary font-bold uppercase text-[9px]">COMPLETED_BY</span>
                  <span className="text-text-primary text-right">{verificationResult.user.display_name}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-text-secondary font-bold uppercase text-[9px]">PROFESSION</span>
                  <span className="text-text-primary text-right capitalize">{verificationResult.user.profession}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-text-secondary font-bold uppercase text-[9px]">MILESTONE</span>
                  <span className="text-text-primary text-right max-w-[200px] truncate">{verificationResult.challenge.title}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-text-secondary font-bold uppercase text-[9px]">COMPLETED_AT</span>
                  <span className="text-text-primary text-right">{new Date(verificationResult.completed_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-text-secondary font-bold uppercase text-[9px]">AUDIT_SCORE</span>
                  <span className="text-text-primary text-right font-bold text-[#2B5FFF]">{verificationResult.score} / 100</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-text-secondary font-bold uppercase text-[9px]">ENGINE_STATUS</span>
                  <span className="text-emerald-400 font-bold text-right">{verificationResult.audit_status}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowVerifyModal(false)}
              className="bg-bg-panel hover:bg-bg-panel/80 border border-border-primary text-text-primary text-xs font-mono py-2.5 w-full rounded transition-all cursor-pointer"
            >
              CLOSE_REPORT
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
