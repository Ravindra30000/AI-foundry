'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  MessageSquare, 
  Flag, 
  Plus, 
  Share2, 
  Lock, 
  Eye, 
  EyeOff, 
  Send, 
  AlertTriangle, 
  ShieldCheck, 
  CheckCircle2, 
  User 
} from 'lucide-react'

interface Artifact {
  id: string
  created_at: string
  storage_path: string
  status: string
  solution_text: string
  review_result: any
  confidential: boolean
  challenge_attempts?: {
    challenge_id: string
  }
}

interface Post {
  id: string
  pod_id: string
  user_id: string
  artifact_id: string
  title: string
  content: string | null
  status: string
  created_at: string
  profile: {
    handle: string
    display_name: string
    profession: string
    role_seniority: string
  } | null
  artifact: {
    id: string
    solution_text: string
    review_result: any
    confidential: boolean
  }
}

interface PodFeedClientProps {
  podId: string
  pod: {
    id: string
    name: string
    description: string
    profession: string
  }
  artifacts: Artifact[]
  isMember: boolean
  roadmapItems: any[]
}

export function PodFeedClient({
  podId,
  pod,
  artifacts,
  isMember: initialIsMember,
  roadmapItems
}: PodFeedClientProps) {
  const router = useRouter()
  const [isMember, setIsMember] = useState(initialIsMember)
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoadingFeed, setIsLoadingFeed] = useState(true)

  // Share post modal state
  const [showShareModal, setShowShareModal] = useState(false)
  const [postTitle, setPostTitle] = useState('')
  const [postContent, setPostContent] = useState('')
  const [selectedArtifactId, setSelectedArtifactId] = useState('')
  const [consentGranted, setConsentGranted] = useState(false)
  const [isSharing, setIsSharing] = useState(false)
  const [shareError, setShareError] = useState<string | null>(null)
  const [consentRequired, setConsentRequired] = useState(false)

  // Expand states
  const [expandedArtifacts, setExpandedArtifacts] = useState<Record<string, boolean>>({})
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({})
  const [postComments, setPostComments] = useState<Record<string, any[]>>({})
  const [newCommentText, setNewCommentText] = useState<Record<string, string>>({})
  const [submittingComment, setSubmittingComment] = useState<Record<string, boolean>>({})

  // Flag states
  const [flaggingPostId, setFlaggingPostId] = useState<string | null>(null)
  const [flagReason, setFlagReason] = useState('')
  const [isFlagging, setIsFlagging] = useState(false)

  const fetchFeed = async () => {
    setIsLoadingFeed(true)
    try {
      const res = await fetch(`/api/pods/${podId}/posts`)
      if (res.ok) {
        const data = await res.json()
        setPosts(data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoadingFeed(false)
    }
  }

  useEffect(() => {
    fetchFeed()
  }, [podId])

  const handleToggleJoin = async () => {
    try {
      const url = `/api/pods/${podId}/join`
      const method = isMember ? 'DELETE' : 'POST'
      const res = await fetch(url, { method })
      if (res.ok) {
        setIsMember(!isMember)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleSharePost = async (e: React.FormEvent) => {
    e.preventDefault()
    setShareError(null)

    const selectedArtifact = artifacts.find(a => a.id === selectedArtifactId)
    if (!selectedArtifact) {
      setShareError('Please select an artifact to share.')
      return
    }

    if (selectedArtifact.confidential && !consentGranted) {
      setConsentRequired(true)
      setShareError('Consent is required to share a confidential artifact to a public feed.')
      return
    }

    setIsSharing(true)

    try {
      const res = await fetch(`/api/pods/${podId}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: postTitle,
          content: postContent,
          artifactId: selectedArtifactId,
          consentGranted
        })
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 423 || data.error?.type === 'consent_required') {
          setConsentRequired(true)
          throw new Error('Re-consent is required to share this confidential artifact.')
        }
        throw new Error(data.error || 'Failed to publish post.')
      }

      // Success
      setShowShareModal(false)
      setPostTitle('')
      setPostContent('')
      setSelectedArtifactId('')
      setConsentGranted(false)
      setConsentRequired(false)
      fetchFeed()
    } catch (err: any) {
      setShareError(err.message)
    } finally {
      setIsSharing(false)
    }
  }

  const loadComments = async (postId: string) => {
    try {
      const res = await fetch(`/api/pods/${podId}/posts/${postId}/feedback`)
      if (res.ok) {
        const comments = await res.json()
        setPostComments(prev => ({ ...prev, [postId]: comments }))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleToggleComments = (postId: string) => {
    const isExpanded = !expandedComments[postId]
    setExpandedComments(prev => ({ ...prev, [postId]: isExpanded }))
    if (isExpanded) {
      loadComments(postId)
    }
  }

  const handleAddComment = async (postId: string) => {
    const text = newCommentText[postId] || ''
    if (!text.trim()) return

    setSubmittingComment(prev => ({ ...prev, [postId]: true }))

    try {
      const res = await fetch(`/api/pods/${podId}/posts/${postId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text })
      })

      if (res.ok) {
        setNewCommentText(prev => ({ ...prev, [postId]: '' }))
        loadComments(postId)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSubmittingComment(prev => ({ ...prev, [postId]: false }))
    }
  }

  const handleFlagPost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!flaggingPostId || !flagReason.trim()) return

    setIsFlagging(true)

    try {
      const res = await fetch(`/api/pods/${podId}/posts/${flaggingPostId}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: flagReason })
      })

      if (res.ok) {
        setPosts(posts.filter(p => p.id !== flaggingPostId))
        setFlaggingPostId(null)
        setFlagReason('')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsFlagging(false)
    }
  }

  const getChallengeNameForArtifact = (art: Artifact) => {
    // attempt references challenge_attempts
    const challengeId = art.challenge_attempts?.challenge_id || (art as any).attempt_id
    const match = roadmapItems.find((r: any) => r.id === challengeId)
    return match ? match.title : 'Challenge Submission'
  }

  const selectedArtifact = artifacts.find(a => a.id === selectedArtifactId)

  return (
    <div className="flex-grow max-w-4xl w-full mx-auto py-10 px-4 md:px-6 flex flex-col justify-start">
      {/* Back button */}
      <Link href="/community" className="inline-flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-text-primary mb-6 transition-all">
        <ArrowLeft className="w-3.5 h-3.5" />
        BACK_TO_PODS
      </Link>

      {/* Pod Banner Header */}
      <div className="bg-bg-panel border border-border-primary rounded-[12px] p-6 mb-8 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#FF457E] to-[#2B5FFF]" />
        
        <div>
          <h1 className="text-xl font-bold mb-1.5">{pod.name}</h1>
          <p className="text-xs text-text-secondary max-w-2xl">{pod.description}</p>
        </div>

        <div className="flex gap-3 shrink-0">
          <button
            onClick={handleToggleJoin}
            className={`rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider font-bold transition-all cursor-pointer ${
              isMember
                ? 'bg-bg-surface border border-border-primary text-text-secondary hover:text-text-primary'
                : 'bg-[#2B5FFF] text-white hover:bg-[#2B5FFF]/90'
            }`}
          >
            {isMember ? 'LEAVE_POD' : 'JOIN_POD'}
          </button>

          {isMember && (
            <button
              onClick={() => setShowShareModal(true)}
              className="inline-flex items-center gap-2 bg-[#FF457E] hover:bg-[#FF457E]/95 text-white rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider font-bold transition-all cursor-pointer shadow-lg shadow-[#FF457E]/15"
            >
              <Share2 className="w-3.5 h-3.5" />
              SHARE_ARTIFACT
            </button>
          )}
        </div>
      </div>

      {/* Posts List */}
      <h2 className="text-xs font-mono tracking-wider uppercase text-text-secondary mb-4">Feed Sprints</h2>
      
      {isLoadingFeed ? (
        <div className="flex items-center justify-center py-20">
          <span className="font-mono text-xs text-text-secondary animate-pulse">LOADING_POD_FEED...</span>
        </div>
      ) : posts.length === 0 ? (
        <div className="border border-dashed border-border-primary rounded-[12px] p-12 text-center flex flex-col items-center justify-center">
          <MessageSquare className="w-10 h-10 text-text-secondary mb-3" />
          <h3 className="font-bold mb-1">No Posts Yet</h3>
          <p className="text-xs text-text-secondary max-w-xs mb-4">
            Be the first to share an execution artifact. Ask your peers for a review to test your solution robustness.
          </p>
          {isMember && (
            <button
              onClick={() => setShowShareModal(true)}
              className="bg-[#2B5FFF] text-white rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider hover:bg-[#2B5FFF]/90 transition-all font-bold cursor-pointer"
            >
              SHARE_FIRST_ARTIFACT
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => {
            const showArtifactDetail = expandedArtifacts[post.id]
            const showComments = expandedComments[post.id]
            const comments = postComments[post.id] || []

            return (
              <div 
                key={post.id}
                className="bg-bg-panel border border-border-primary rounded-[12px] p-6 hover:shadow-xl transition-all relative overflow-hidden"
              >
                {/* Author Info */}
                <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-border-primary">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-bg-surface border border-border-primary flex items-center justify-center text-text-secondary">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs">
                        {post.profile?.display_name || 'Anonymous User'}
                      </div>
                      <div className="text-[10px] font-mono text-text-secondary">
                        @{post.profile?.handle || 'user'} • {post.profile?.profession || 'Professional'}
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] text-text-secondary font-mono">
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>

                {/* Post Content */}
                <h3 className="font-bold text-base mb-2">{post.title}</h3>
                {post.content && (
                  <p className="text-xs text-text-secondary mb-4 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>
                )}

                {/* Anchored Artifact details */}
                {post.artifact && (
                  <div className="bg-bg-surface border border-border-primary rounded-[8px] p-4 mb-4 text-xs">
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono bg-bg-panel border border-border-primary rounded px-2 py-0.5 text-text-secondary font-bold">
                          ANCHORED_ARTIFACT
                        </span>
                        {post.artifact.confidential && (
                          <span className="text-[9px] font-mono text-[#FF457E] bg-[#FF457E]/10 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold">
                            <Lock className="w-3 h-3" />
                            CONFIDENTIAL
                          </span>
                        )}
                      </div>

                      {post.artifact.review_result?.score && (
                        <span className="font-mono text-green-500 font-bold">
                          SCORE: {post.artifact.review_result.score}%
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-mono text-text-secondary">
                        {getChallengeNameForArtifact(post.artifact as any)}
                      </span>

                      <button
                        onClick={() => setExpandedArtifacts(prev => ({ ...prev, [post.id]: !showArtifactDetail }))}
                        className="text-[10px] font-mono text-[#2B5FFF] hover:text-[#2B5FFF]/80 flex items-center gap-1 cursor-pointer"
                      >
                        {showArtifactDetail ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            HIDE_SOLUTION
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            VIEW_SOLUTION
                          </>
                        )}
                      </button>
                    </div>

                    {showArtifactDetail && (
                      <div className="mt-4 pt-4 border-t border-border-primary">
                        <div className="text-[10px] font-mono text-text-secondary mb-1">SOLUTION CONTENT:</div>
                        <pre className="font-mono text-[10px] bg-bg-panel border border-border-primary rounded p-3 text-text-primary overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                          {post.artifact.solution_text || 'No solution text provided.'}
                        </pre>

                        {post.artifact.review_result?.strengths && (
                          <div className="mt-3">
                            <div className="text-[10px] font-mono text-text-secondary mb-1">REVIEW STRENGTHS:</div>
                            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-text-secondary">
                              {post.artifact.review_result.strengths.map((s: string) => (
                                <li key={s}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Footer buttons */}
                <div className="flex justify-between items-center gap-4 text-xs font-mono mt-4 pt-3 border-t border-border-primary/50">
                  <button
                    onClick={() => handleToggleComments(post.id)}
                    className="inline-flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-all cursor-pointer font-bold"
                  >
                    <MessageSquare className="w-4 h-4 text-[#2B5FFF]" />
                    {showComments ? 'COLLAPSE_FEEDBACK' : 'PEER_FEEDBACK'}
                  </button>

                  <button
                    onClick={() => setFlaggingPostId(post.id)}
                    className="inline-flex items-center gap-1.5 text-text-secondary hover:text-[#FF457E] transition-all cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    FLAG_VIOLATION
                  </button>
                </div>

                {/* Comments Section */}
                {showComments && (
                  <div className="mt-4 pt-4 border-t border-border-primary/50 space-y-4">
                    <div className="text-[10px] font-mono text-text-secondary uppercase tracking-wider mb-2">
                      Peer Reviews ({comments.length})
                    </div>

                    {comments.length > 0 && (
                      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                        {comments.map((comment: any) => (
                          <div key={comment.id} className="bg-bg-surface border border-border-primary rounded-[8px] p-3 text-xs">
                            <div className="flex justify-between items-center gap-4 mb-1">
                              <span className="font-bold text-[11px]">
                                {comment.profile?.display_name || 'Anonymous User'}
                              </span>
                              <span className="text-[9px] text-text-secondary font-mono">
                                @{comment.profile?.handle || 'user'} • {new Date(comment.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-text-secondary leading-relaxed">
                              {comment.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Comment Form */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Provide defensive feedback or ask about delimiters..."
                        value={newCommentText[post.id] || ''}
                        onChange={(e) => setNewCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post.id)
                        }}
                        className="flex-grow bg-bg-surface border border-border-primary rounded-[6px] px-3.5 py-2 text-xs placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        disabled={submittingComment[post.id]}
                        className="bg-[#2B5FFF] hover:bg-[#2B5FFF]/90 text-white rounded-[6px] px-3.5 py-2 text-xs font-mono font-bold flex items-center justify-center transition-all disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Share Artifact Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-panel border border-border-primary rounded-[12px] w-full max-w-lg overflow-hidden relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#FF457E] to-[#2B5FFF]" />
            
            <div className="p-6">
              <h2 className="text-lg font-bold mb-2">Share Artifact to Pod</h2>
              <p className="text-xs text-text-secondary mb-6">
                Publish a completed capability milestone solution to the pod feed to gather peer code reviews.
              </p>

              {shareError && (
                <div className="mb-4 p-3 bg-red-950/30 border border-red-500/30 rounded-[6px] text-xs text-red-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                  <div>
                    {shareError}
                  </div>
                </div>
              )}

              <form onSubmit={handleSharePost} className="space-y-4">
                <div>
                  <label htmlFor="post-title" className="block text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1.5">
                    Post Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="post-title"
                    required
                    placeholder="e.g. RAG Prompt Delimiters audit review request"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary rounded-[6px] px-3.5 py-2 text-xs placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="artifact-select" className="block text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1.5">
                    Select Portfolio Artifact <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="artifact-select"
                    required
                    value={selectedArtifactId}
                    onChange={(e) => {
                      setSelectedArtifactId(e.target.value)
                      setConsentGranted(false)
                      setConsentRequired(false)
                    }}
                    className="w-full bg-bg-surface border border-border-primary rounded-[6px] px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-[#2B5FFF] transition-all"
                  >
                    <option value="">-- Choose Artifact --</option>
                    {artifacts.map((art) => (
                      <option key={art.id} value={art.id}>
                        {getChallengeNameForArtifact(art)} ({art.confidential ? 'CONFIDENTIAL' : 'PUBLIC'} • Score: {art.review_result?.score}%)
                      </option>
                    ))}
                  </select>
                </div>

                {selectedArtifact && selectedArtifact.confidential && (
                  <div className="bg-[#FF457E]/5 border border-[#FF457E]/20 rounded-[8px] p-4 space-y-3">
                    <div className="flex items-start gap-2.5 text-xs text-text-primary">
                      <Lock className="w-4 h-4 text-[#FF457E] shrink-0 mt-0.5 animate-pulse" />
                      <div>
                        <span className="font-bold text-[#FF457E]">Confidentiality Consent Required:</span> This artifact contains protected project IP. In order to share it with this public pod, you must sign the disclosure consent.
                      </div>
                    </div>

                    <label className="flex items-start gap-3 text-[11px] text-text-secondary cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={consentGranted}
                        onChange={(e) => setConsentGranted(e.target.checked)}
                        className="mt-1"
                      />
                      <span>
                        I consent to publish this confidential artifact and project details to the public feed for peer feedback under active audit logging.
                      </span>
                    </label>
                  </div>
                )}

                <div>
                  <label htmlFor="post-content" className="block text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1.5">
                    Additional Context (Optional)
                  </label>
                  <textarea
                    id="post-content"
                    rows={3}
                    placeholder="Provide notes on where you want feedback (e.g., prompt delimiters, escaping logic, schema parsing)."
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary rounded-[6px] px-3.5 py-2 text-xs placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all resize-none"
                  />
                </div>

                <div className="pt-4 border-t border-border-primary flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowShareModal(false)
                      setShareError(null)
                      setConsentRequired(false)
                      setSelectedArtifactId('')
                    }}
                    className="bg-bg-surface border border-border-primary text-text-primary rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider hover:bg-bg-panel transition-all cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={isSharing}
                    className="bg-[#FF457E] hover:bg-[#FF457E]/90 text-white rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider font-bold transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isSharing ? 'SHARING...' : 'SHARE_POST'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Flag Violation Modal */}
      {flaggingPostId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-panel border border-border-primary rounded-[12px] w-full max-w-md overflow-hidden relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-red-500" />
            
            <div className="p-6">
              <h2 className="text-lg font-bold mb-2">Flag Content Violation</h2>
              <p className="text-xs text-text-secondary mb-6">
                Flag this post if it violates code of conduct, contains malware, or constitutes explicit spam.
              </p>

              <form onSubmit={handleFlagPost} className="space-y-4">
                <div>
                  <label htmlFor="flag-reason" className="block text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1.5">
                    Reason for Flagging <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="flag-reason"
                    required
                    rows={3}
                    placeholder="Provide details on why this content is inappropriate."
                    value={flagReason}
                    onChange={(e) => setFlagReason(e.target.value)}
                    className="w-full bg-bg-surface border border-border-primary rounded-[6px] px-3.5 py-2 text-xs placeholder-text-secondary focus:outline-none focus:border-red-500 transition-all resize-none"
                  />
                </div>

                <div className="pt-4 border-t border-border-primary flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setFlaggingPostId(null)
                      setFlagReason('')
                    }}
                    className="bg-bg-surface border border-border-primary text-text-primary rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider hover:bg-bg-panel transition-all cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={isFlagging}
                    className="bg-red-600 hover:bg-red-500 text-white rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider font-bold transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isFlagging ? 'FLAGGING...' : 'FLAG_POST'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
