'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navigation } from '@/components/Navigation'
import { Search, Compass, BookOpen, MessageSquare, ShieldAlert, Users, ArrowRight, Loader2, Sparkles } from 'lucide-react'

export default function SearchPage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'challenges' | 'pods' | 'posts'>('all')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<{
    challenges: any[]
    customWorkflows: any[]
    pods: any[]
    posts: any[]
  }>({
    challenges: [],
    customWorkflows: [],
    pods: [],
    posts: []
  })

  // Recommendations state (if search query is empty)
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [recsLoading, setRecsLoading] = useState(true)
  const [recsSource, setRecsSource] = useState('roadmap_fallback')
  const [consented, setConsented] = useState(false)

  // Fetch recommendations on initial load
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const res = await fetch('/api/recommendations')
        if (res.ok) {
          const json = await res.json()
          setRecommendations(json.recommendations || [])
          setRecsSource(json.source || 'roadmap_fallback')
          setConsented(json.consented || false)
        }
      } catch (e) {
        console.error('Error fetching recommendations:', e)
      } finally {
        setRecsLoading(false)
      }
    }
    fetchRecommendations()
  }, [])

  // Handle live search
  useEffect(() => {
    if (!query.trim()) {
      setResults({ challenges: [], customWorkflows: [], pods: [], posts: [] })
      return
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        if (res.ok) {
          const json = await res.json()
          setResults(json)
        }
      } catch (err) {
        console.error('Search error:', err)
      } finally {
        setLoading(false)
      }
    }, 300) // 300ms debounce

    return () => clearTimeout(delayDebounceFn)
  }, [query])

  // Count matches
  const hasMatches =
    results.challenges.length > 0 ||
    results.customWorkflows.length > 0 ||
    results.pods.length > 0 ||
    results.posts.length > 0

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col">
      <Navigation />
      
      <main className="flex-grow max-w-5xl w-full mx-auto px-6 py-12 flex flex-col gap-8 font-mono">
        {/* Search Header */}
        <div className="text-center sm:text-left">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
            UNIFIED_SEARCH
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Search challenges, community pods, and peer portfolios instantly under RLS gates.
          </p>
        </div>

        {/* Large Search Bar */}
        <div className="relative group">
          <div className="absolute inset-0 bg-[#2B5FFF]/5 rounded-xl blur-lg group-focus-within:bg-[#2B5FFF]/10 transition-all pointer-events-none" />
          <div className="relative flex items-center bg-bg-panel border-2 border-border-primary focus-within:border-[#2B5FFF] rounded-xl px-5 py-4 transition-all">
            <Search className="w-5 h-5 text-text-secondary mr-3" />
            <input
              type="text"
              autoFocus
              placeholder="Search by keywords (e.g. schema, PM, copilot, pod, markdown)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-text-primary text-sm w-full font-mono placeholder:text-text-secondary/70"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs text-text-secondary hover:text-[#FF457E] px-2 py-1 bg-bg-surface border border-border-primary rounded-[4px] cursor-pointer"
              >
                CLEAR [ESC]
              </button>
            )}
          </div>
        </div>

        {/* Tabs & Filters */}
        {query.trim() && (
          <div className="flex border-b border-border-primary gap-4 text-xs font-bold scrollbar-none overflow-x-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`pb-3 px-1 transition-all border-b-2 cursor-pointer ${
                activeTab === 'all'
                  ? 'border-[#2B5FFF] text-[#2B5FFF]'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              ALL_RESULTS
            </button>
            <button
              onClick={() => setActiveTab('challenges')}
              className={`pb-3 px-1 transition-all border-b-2 cursor-pointer ${
                activeTab === 'challenges'
                  ? 'border-[#2B5FFF] text-[#2B5FFF]'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              CHALLENGES ({results.challenges.length + results.customWorkflows.length})
            </button>
            <button
              onClick={() => setActiveTab('pods')}
              className={`pb-3 px-1 transition-all border-b-2 cursor-pointer ${
                activeTab === 'pods'
                  ? 'border-[#2B5FFF] text-[#2B5FFF]'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              PODS ({results.pods.length})
            </button>
            <button
              onClick={() => setActiveTab('posts')}
              className={`pb-3 px-1 transition-all border-b-2 cursor-pointer ${
                activeTab === 'posts'
                  ? 'border-[#2B5FFF] text-[#2B5FFF]'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              POD_POSTS ({results.posts.length})
            </button>
          </div>
        )}

        {/* Results / Recommended Content Panel */}
        <div className="flex-grow flex flex-col gap-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="w-8 h-8 text-[#2B5FFF] animate-spin" />
              <span className="text-xs text-text-secondary">INDEXING_RESOURCES...</span>
            </div>
          ) : !query.trim() ? (
            /* Recommendations Mode */
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border-primary pb-2">
                <span className="text-xs font-bold text-text-secondary flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#2B5FFF]" />
                  RECOMMENDED_CHALLENGES
                </span>
                <span className="text-[10px] text-text-secondary bg-bg-surface px-2.5 py-1 border border-border-primary rounded-full uppercase">
                  Source: {recsSource.replace('_', ' ')} {consented ? '(Graph Consented)' : '(Fallback)'}
                </span>
              </div>

              {recsLoading ? (
                <div className="text-xs text-text-secondary py-4">Loading pathways...</div>
              ) : recommendations.length === 0 ? (
                <div className="text-xs text-text-secondary py-4 italic">No recommendations found. Try starting some challenges first!</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="bg-bg-panel border border-border-primary rounded-lg p-5 flex flex-col justify-between gap-4 transition-all hover:border-[#2B5FFF]/40"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] text-[#2B5FFF] font-bold bg-[#2B5FFF]/5 px-2 py-0.5 border border-[#2B5FFF]/20 rounded-full">
                            {rec.dimension?.toUpperCase() || 'RECOMMENDED'}
                          </span>
                          {rec.peer_completed_count && (
                            <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 border border-emerald-500/10 rounded-full">
                              {rec.peer_completed_count} PEER_PATHS
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-text-primary">{rec.title}</h3>
                        <p className="text-xs text-text-secondary leading-relaxed">
                          {rec.description || rec.rationale}
                        </p>
                      </div>
                      <div className="flex items-center justify-between border-t border-border-secondary pt-3 mt-1">
                        <span className="text-[10px] text-text-secondary">
                          +{rec.expected_delta} DELTA
                        </span>
                        <Link
                          href="/catalog"
                          className="text-[10px] text-[#2B5FFF] font-bold hover:underline flex items-center gap-1 group"
                        >
                          LAUNCH_CHALLENGE <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : !hasMatches ? (
            /* No Matches found */
            <div className="border border-dashed border-border-primary rounded-lg p-12 text-center flex flex-col items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-[#FF5C00]" />
              <h3 className="text-sm font-bold">NO_RESOURCES_MATCHED</h3>
              <p className="text-xs text-text-secondary max-w-sm leading-relaxed mx-auto">
                Your search query did not match any active pods, active posts, or challenges. Check spelling or try a different term.
              </p>
            </div>
          ) : (
            /* Results Display */
            <div className="space-y-8">
              {/* Category: Challenges */}
              {(activeTab === 'all' || activeTab === 'challenges') &&
                (results.challenges.length > 0 || results.customWorkflows.length > 0) && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-text-secondary border-b border-border-primary pb-2 uppercase tracking-wider flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#2B5FFF]" />
                      Challenges & Workflows
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Catalog items */}
                      {results.challenges.map((c) => (
                        <div key={c.id} className="bg-bg-panel border border-border-primary rounded-lg p-5 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[9px] text-[#2B5FFF] font-bold">{c.dimension.toUpperCase()}</span>
                              <span className="text-[10px] text-[#2B5FFF] bg-[#2B5FFF]/5 border border-[#2B5FFF]/10 rounded px-1.5 py-0.5">CATALOG</span>
                            </div>
                            <h4 className="text-sm font-bold">{c.title}</h4>
                            <p className="text-xs text-text-secondary mt-1 leading-relaxed">{c.description}</p>
                          </div>
                          <div className="flex justify-between items-center border-t border-border-secondary pt-3 mt-1 text-[10px]">
                            <span className="text-text-secondary">+{c.expected_delta} DELTA</span>
                            <Link href="/catalog" className="text-[#2B5FFF] hover:underline flex items-center gap-1 font-bold">
                              LAUNCH <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      ))}

                      {/* Custom workflow items */}
                      {results.customWorkflows.map((c) => (
                        <div key={c.id} className="bg-bg-panel border border-border-primary rounded-lg p-5 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[9px] text-[#FF457E] font-bold">CUSTOM WORKFLOW</span>
                              <span className="text-[10px] text-[#FF457E] bg-[#FF457E]/5 border border-[#FF457E]/10 rounded px-1.5 py-0.5">BYOW</span>
                            </div>
                            <h4 className="text-sm font-bold">{c.title}</h4>
                            <p className="text-xs text-text-secondary mt-1 leading-relaxed">{c.description}</p>
                          </div>
                          <div className="flex justify-between items-center border-t border-border-secondary pt-3 mt-1 text-[10px]">
                            <span className="text-text-secondary">Expected: {c.expected_artifact}</span>
                            <Link href={`/workflows/byow`} className="text-[#FF457E] hover:underline flex items-center gap-1 font-bold">
                              RUN_FLOW <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Category: Pods */}
              {(activeTab === 'all' || activeTab === 'pods') && results.pods.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-secondary border-b border-border-primary pb-2 uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    Community Pods
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.pods.map((p) => (
                      <div key={p.id} className="bg-bg-panel border border-border-primary rounded-lg p-5 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] text-emerald-400 font-bold uppercase">{p.profession} pod</span>
                          </div>
                          <h4 className="text-sm font-bold">{p.name}</h4>
                          <p className="text-xs text-text-secondary mt-1 leading-relaxed">{p.description}</p>
                        </div>
                        <div className="flex justify-between items-center border-t border-border-secondary pt-3 mt-1 text-[10px]">
                          <span className="text-text-secondary">COMMUNITY GATED</span>
                          <Link href="/pods" className="text-emerald-400 hover:underline flex items-center gap-1 font-bold">
                            VISIT_POD <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category: Pod Posts */}
              {(activeTab === 'all' || activeTab === 'posts') && results.posts.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-secondary border-b border-border-primary pb-2 uppercase tracking-wider flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#FF5C00]" />
                    Shared Artifact Posts
                  </h3>
                  <div className="space-y-4">
                    {results.posts.map((post) => (
                      <div key={post.id} className="bg-bg-panel border border-border-primary rounded-lg p-5 flex flex-col gap-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] text-[#FF5C00] font-bold block mb-1">
                              POSTED_IN_{post.pod?.name?.toUpperCase().replace(/\s+/g, '_') || 'GENERAL'}
                            </span>
                            <h4 className="text-sm font-bold">{post.title}</h4>
                          </div>
                          <span className="text-[10px] text-text-secondary">{new Date(post.created_at).toLocaleDateString()}</span>
                        </div>
                        {post.content && (
                          <p className="text-xs text-text-secondary leading-relaxed bg-bg-surface/50 p-3 rounded border border-border-primary/40 font-mono whitespace-pre-wrap">
                            {post.content}
                          </p>
                        )}
                        <div className="flex justify-between items-center border-t border-border-secondary/40 pt-3 mt-1 text-[10px]">
                          <span className="text-[#FF5C00] font-bold">ACTIVE_POST</span>
                          <Link href="/pods" className="text-text-secondary hover:text-text-primary flex items-center gap-1 font-bold">
                            GO_TO_POD_FEED <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
