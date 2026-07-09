'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, FolderOpen, Calendar, CheckCircle2, ChevronRight, AlertTriangle, ExternalLink } from 'lucide-react'
import { Navigation } from '@/components/Navigation'

interface Project {
  id: string
  title: string
  description: string
  status: string
  created_at: string
  updated_at: string
}

export default function ProjectsPage() {
  const [handle, setHandle] = useState<string | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  // Dialog state
  const [showModal, setShowModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects')
      if (res.ok) {
        const data = await res.json()
        setProjects(data)
      }
    } catch (e) {
      console.error('Error fetching projects:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    async function init() {
      try {
        const res = await fetch('/api/me')
        if (res.ok) {
          const data = await res.json()
          setHandle(data.handle)
        }
      } catch (e) {
        console.error(e)
      }
      fetchProjects()
    }
    init()
  }, [])

  const handleStartProject = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setIsCreating(true)

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc
        })
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.error === 'PlanLimitReached') {
          throw new Error('PLAN_LIMIT: Your current plan only supports 1 active project. Please complete your active project first.')
        }
        throw new Error(data.error || 'Failed to start project.')
      }

      // Success
      setShowModal(false)
      setNewTitle('')
      setNewDesc('')
      fetchProjects()
    } catch (err: any) {
      setErrorMsg(err.message)
    } finally {
      setIsCreating(false)
    }
  }

  const activeProjects = projects.filter(p => p.status === 'active')
  const completedProjects = projects.filter(p => p.status === 'completed')

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={handle} />

      <main className="flex-grow max-w-6xl w-full mx-auto py-10 px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Multi-Artifact Projects</h1>
            <p className="text-sm text-text-secondary">
              Organize related AI execution milestones under discrete projects to track readiness progression.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-[#2B5FFF] hover:bg-[#2B5FFF]/90 text-white rounded-[6px] px-4 py-2.5 text-xs font-mono tracking-wider font-bold transition-all shrink-0 cursor-pointer shadow-lg shadow-[#2B5FFF]/20"
          >
            <Plus className="w-4 h-4" />
            START_NEW_PROJECT
          </button>
        </div>

        {/* Plan status indicator */}
        <div className="bg-bg-panel border border-border-primary rounded-[8px] p-4 mb-8 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#2B5FFF]" />
            <span className="text-text-secondary">
              Plan Limit: <strong className="text-text-primary">1 Active Project</strong> (PRO tier limitation).
            </span>
          </div>
          <span className="font-mono text-text-secondary">
            Active: {activeProjects.length} / 1
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <span className="font-mono text-xs text-text-secondary animate-pulse">LOADING_PROJECTS...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="border border-dashed border-border-primary rounded-[12px] p-12 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-[8px] border border-border-primary bg-bg-surface flex items-center justify-center text-text-secondary mb-4">
              <FolderOpen className="w-6 h-6" />
            </div>
            <h3 className="font-bold mb-1">No Projects Found</h3>
            <p className="text-xs text-text-secondary max-w-sm mb-6">
              You haven't started any multi-artifact projects yet. Combine several execution sprints to measure aggregate performance.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="bg-bg-panel border border-border-primary text-text-primary rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider hover:bg-bg-surface transition-all cursor-pointer"
            >
              START_FIRST_PROJECT
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Active Projects */}
            {activeProjects.length > 0 && (
              <div>
                <h2 className="text-xs font-mono tracking-wider uppercase text-text-secondary mb-4 flex items-center gap-2">
                  <span>Active Projects</span>
                  <span className="bg-[#2B5FFF]/10 text-[#2B5FFF] px-1.5 py-0.5 rounded-[4px] text-[10px]">
                    {activeProjects.length}
                  </span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeProjects.map((project) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.id}`}
                      className="group bg-bg-panel border border-border-primary hover:border-[#2B5FFF]/40 rounded-[12px] p-6 transition-all flex flex-col justify-between hover:shadow-xl relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-[#2B5FFF] opacity-0 group-hover:opacity-100 transition-all" />
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h3 className="font-bold text-base group-hover:text-[#2B5FFF] transition-all">
                            {project.title}
                          </h3>
                          <ChevronRight className="w-4 h-4 text-text-secondary group-hover:translate-x-1 transition-all" />
                        </div>
                        <p className="text-xs text-text-secondary mb-4 line-clamp-2">
                          {project.description || 'No project details provided.'}
                        </p>
                      </div>
                      <div className="border-t border-border-primary pt-4 flex items-center justify-between text-[11px] text-text-secondary font-mono">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(project.created_at).toLocaleDateString()}
                        </span>
                        <span className="text-[#2B5FFF] font-bold">ACTIVE_WORKSPACE</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Projects */}
            {completedProjects.length > 0 && (
              <div>
                <h2 className="text-xs font-mono tracking-wider uppercase text-text-secondary mb-4 flex items-center gap-2">
                  <span>Completed Projects</span>
                  <span className="bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded-[4px] text-[10px]">
                    {completedProjects.length}
                  </span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {completedProjects.map((project) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.id}`}
                      className="group bg-bg-panel border border-border-primary hover:border-green-500/40 rounded-[12px] p-6 transition-all flex flex-col justify-between hover:shadow-xl relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-green-500 opacity-0 group-hover:opacity-100 transition-all" />
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h3 className="font-bold text-base group-hover:text-green-500 transition-all">
                            {project.title}
                          </h3>
                          <ChevronRight className="w-4 h-4 text-text-secondary group-hover:translate-x-1 transition-all" />
                        </div>
                        <p className="text-xs text-text-secondary mb-4 line-clamp-2">
                          {project.description || 'No project details provided.'}
                        </p>
                      </div>
                      <div className="border-t border-border-primary pt-4 flex items-center justify-between text-[11px] text-text-secondary font-mono">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(project.created_at).toLocaleDateString()}
                        </span>
                        <span className="text-green-500 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          COMPLETED
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Dialog */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-bg-panel border border-border-primary rounded-[12px] w-full max-w-md overflow-hidden relative shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#2B5FFF] to-[#FF457E]" />
              
              <div className="p-6">
                <h2 className="text-lg font-bold mb-2">Start Multi-Artifact Project</h2>
                <p className="text-xs text-text-secondary mb-6">
                  Initialize a structured development container. Complete milestones within it to unlock deep aggregate capabilities.
                </p>

                {errorMsg && (
                  <div className="mb-4 p-3 bg-red-950/30 border border-red-500/30 rounded-[6px] text-xs text-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                    <div>
                      {errorMsg.startsWith('PLAN_LIMIT:') ? (
                        <>
                          <span className="font-bold">Plan Limit Reached:</span> {errorMsg.replace('PLAN_LIMIT:', '')}
                        </>
                      ) : (
                        errorMsg
                      )}
                    </div>
                  </div>
                )}

                <form onSubmit={handleStartProject} className="space-y-4">
                  <div>
                    <label htmlFor="modal-title" className="block text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1.5">
                      Project Title
                    </label>
                    <input
                      type="text"
                      id="modal-title"
                      required
                      placeholder="e.g. Next-Gen Enterprise RAG Engine"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-bg-surface border border-border-primary rounded-[6px] px-3.5 py-2 text-xs placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="modal-desc" className="block text-[10px] font-mono tracking-wider uppercase text-text-secondary mb-1.5">
                      Description / Scope
                    </label>
                    <textarea
                      id="modal-desc"
                      rows={3}
                      placeholder="Briefly summarize the target system architecture, security scope, and prompt workflows."
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      className="w-full bg-bg-surface border border-border-primary rounded-[6px] px-3.5 py-2 text-xs placeholder-text-secondary focus:outline-none focus:border-[#2B5FFF] transition-all resize-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-border-primary flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false)
                        setErrorMsg(null)
                      }}
                      className="bg-bg-surface border border-border-primary text-text-primary rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider hover:bg-bg-panel transition-all cursor-pointer"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      disabled={isCreating}
                      className="bg-[#2B5FFF] hover:bg-[#2B5FFF]/90 text-white rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {isCreating ? 'CREATING...' : 'START_PROJECT'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
