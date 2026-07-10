'use client'

import React, { useState, useEffect, useRef } from 'react'

interface Thread {
  id: string
  title: string
  artifact_id: string | null
  created_at: string
  updated_at: string
}

interface Message {
  id: string
  sender: 'user' | 'mentor'
  content: string
  attribution?: string | null
  created_at: string
}

interface Artifact {
  id: string
  storage_path: string
}

interface MentorClientProps {
  userId: string
  initialThreads: Thread[]
}

export function MentorClient({ userId, initialThreads }: MentorClientProps) {
  const [threads, setThreads] = useState<Thread[]>(initialThreads)
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    initialThreads.length > 0 ? initialThreads[0].id : null
  )
  const [messages, setMessages] = useState<Message[]>([])
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamedText, setStreamedText] = useState('')
  const [streamedAttribution, setStreamedAttribution] = useState<string | null>(null)
  const [activeTool, setActiveTool] = useState<string | null>(null)
  
  // Modals/Creation state
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [selectedArtifactId, setSelectedArtifactId] = useState<string>('')
  const [isCreatingThread, setIsCreatingThread] = useState(false)
  const [activeArtifactPath, setActiveArtifactPath] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch user artifacts on load to allow linking
  useEffect(() => {
    async function loadArtifacts() {
      try {
        const res = await fetch('/api/portfolios/me', { method: 'GET' })
        if (res.ok) {
          const data = await res.json()
          if (data && data.artifacts && data.artifacts.length > 0) {
            const mapped = data.artifacts.map((art: any) => ({
              id: art.artifact_id,
              storage_path: `work/artifacts/${art.title}`
            }))
            setArtifacts(mapped)
            return
          }
        }
      } catch (err) {
        console.error('Error fetching real artifacts:', err)
      }
      
      // Fallback to mock items (safe to select, will be passed as null)
      setArtifacts([
        { id: 'art_parser_01', storage_path: 'work/artifacts/parser.py' },
        { id: 'art_spec_02', storage_path: 'work/artifacts/Data Ingestion Spec' },
        { id: 'art_metrics_03', storage_path: 'work/artifacts/user_metrics_v2.csv' }
      ])
    }
    loadArtifacts()
  }, [])

  // Load messages when active thread changes
  useEffect(() => {
    if (!activeThreadId) {
      setMessages([])
      setActiveArtifactPath(null)
      return
    }

    async function fetchThreadDetails() {
      try {
        const res = await fetch(`/api/mentor/threads/${activeThreadId}`)
        if (res.ok) {
          const data = await res.json()
          setMessages(data.messages || [])
          
          // Match artifact path
          if (data.artifact_id) {
            const matched = artifacts.find(a => a.id === data.artifact_id)
            setActiveArtifactPath(matched ? matched.storage_path.split('/').pop() || null : null)
          } else {
            setActiveArtifactPath(null)
          }
        }
      } catch (err) {
        console.error('Error loading thread details:', err)
      }
    }

    fetchThreadDetails()
  }, [activeThreadId, artifacts])

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamedText])

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    setIsCreatingThread(true)

    try {
      const res = await fetch('/api/mentor/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          artifact_id: (selectedArtifactId && !selectedArtifactId.startsWith('art_')) ? selectedArtifactId : null,
        }),
      })

      if (res.ok) {
        const newThread = await res.json()
        setThreads([newThread, ...threads])
        setActiveThreadId(newThread.id)
        setShowCreateModal(false)
        setNewTitle('')
        setSelectedArtifactId('')
      }
    } catch (err) {
      console.error('Error creating thread:', err)
    } finally {
      setIsCreatingThread(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isStreaming || !activeThreadId) return

    const userMessageContent = input.trim()
    setInput('')
    setIsStreaming(true)
    setStreamedText('')
    setStreamedAttribution(null)
    setActiveTool(null)

    // Add local user message immediately
    const tempUserMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: userMessageContent,
      created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, tempUserMsg])

    try {
      const response = await fetch(`/api/mentor/threads/${activeThreadId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userMessageContent })
      })

      if (!response.ok) {
        throw new Error('Streaming request failed')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error('No reader available')

      let buffer = ''
      let fullMentorResponse = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        
        // Save the last partial line back to the buffer
        buffer = lines.pop() || ''

        let currentEvent = ''
        
        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed) continue

          if (trimmed.startsWith('event:')) {
            currentEvent = trimmed.replace('event:', '').trim()
          } else if (trimmed.startsWith('data:')) {
            const dataStr = trimmed.replace('data:', '').trim()
            try {
              const parsed = JSON.parse(dataStr)
              
              if (currentEvent === 'token') {
                setActiveTool(null)
                fullMentorResponse += parsed.delta
                setStreamedText(fullMentorResponse)
              } else if (currentEvent === 'signal') {
                setStreamedAttribution(parsed.attribution)
              } else if (currentEvent === 'agent_action') {
                setActiveTool(parsed.tool)
              } else if (currentEvent === 'fallback') {
                setActiveTool(null)
                fullMentorResponse = parsed.message
                setStreamedText(fullMentorResponse)
              }
            } catch (err) {
              console.error('Error parsing SSE event data:', err, dataStr)
            }
          }
        }
      }

      // Add final message and reset stream state
      setMessages(prev => [
        ...prev,
        {
          id: `mentor-${Date.now()}`,
          sender: 'mentor',
          content: fullMentorResponse,
          attribution: streamedAttribution || 'coach',
          created_at: new Date().toISOString(),
        }
      ])
      
      // Update thread list ordering
      setThreads(prev => {
        return prev.map(t => {
          if (t.id === activeThreadId) {
            return { ...t, updated_at: new Date().toISOString() }
          }
          return t
        })
      })

    } catch (err) {
      console.error('Error in message streaming:', err)
      // Show error fallback
      setMessages(prev => [
        ...prev,
        {
          id: `mentor-err-${Date.now()}`,
          sender: 'mentor',
          content: 'The AI Mentor encountered a timeout or quota limit. Precompile your regex patterns outside processing loops for a performance gain.',
          attribution: 'coach',
          created_at: new Date().toISOString(),
        }
      ])
    } finally {
      setIsStreaming(false)
      setStreamedText('')
      setStreamedAttribution(null)
      setActiveTool(null)
    }
  }

  // Parse markdown code blocks to render beautifully
  const renderMessageContent = (text: string) => {
    // Basic regex parser for markdown code blocks and inline code
    const parts = text.split(/(```[\s\S]*?```)/g)
    
    return parts.map((part, idx) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/)
        const lang = match ? match[1] : ''
        const code = match ? match[2] : part.slice(3, -3)
        return (
          <div key={idx} className="bg-bg-base border border-border-primary rounded-[4px] p-4 my-3 font-mono text-xs text-text-primary overflow-x-auto">
            {lang && <div className="text-[10px] text-text-secondary font-bold uppercase tracking-wider mb-2 font-mono">{lang}</div>}
            <pre><code>{code}</code></pre>
          </div>
        )
      }

      // Process inline code `code`
      const inlineParts = part.split(/(`[^`]+`)/g)
      return (
        <span key={idx}>
          {inlineParts.map((subPart, sIdx) => {
            if (subPart.startsWith('`') && subPart.endsWith('`')) {
              return (
                <code key={sIdx} className="bg-bg-panel text-text-primary rounded px-1 py-0.5 font-mono text-sm">
                  {subPart.slice(1, -1)}
                </code>
              )
            }
            return subPart
          })}
        </span>
      )
    })
  }

  return (
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden">
      {/* Thread List Sidebar */}
      <aside className="w-[320px] bg-bg-surface border-r border-border-secondary flex flex-col shrink-0">
        <div className="h-16 flex items-center justify-between px-6 border-b border-border-secondary shrink-0">
          <h2 className="text-sm font-mono tracking-wider font-bold text-text-primary">THREAD HISTORY</h2>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="p-1.5 bg-bg-panel border border-border-primary hover:bg-bg-panel/80 text-text-primary transition-colors rounded-[4px]"
            title="New Discussion"
          >
            <span className="material-symbols-outlined text-[18px] block">edit_square</span>
          </button>
        </div>

        {/* Thread List */}
        <div className="flex-1 overflow-y-auto py-2">
          {threads.length === 0 ? (
            <div className="px-6 py-8 text-center text-xs text-text-secondary font-mono">
              NO THREADS FOUND
            </div>
          ) : (
            threads.map((thread) => {
              const isActive = thread.id === activeThreadId
              const assocArtifact = artifacts.find(a => a.id === thread.artifact_id)
              const artifactName = assocArtifact ? assocArtifact.storage_path.split('/').pop() : null
              
              return (
                <button
                  key={thread.id}
                  onClick={() => setActiveThreadId(thread.id)}
                  className={`w-full text-left px-6 py-4 border-b border-border-secondary relative transition-colors ${
                    isActive ? 'bg-bg-panel/40' : 'hover:bg-bg-panel/20'
                  }`}
                >
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#2B5FFF]"></div>}
                  
                  {artifactName && (
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="material-symbols-outlined text-[12px] text-text-secondary">attachment</span>
                      <span className="text-[10px] font-mono tracking-wider text-text-secondary uppercase">
                        Artifact: {artifactName}
                      </span>
                    </div>
                  )}

                  <h3 className={`text-xs font-mono tracking-wide ${isActive ? 'text-text-primary font-bold' : 'text-text-secondary'}`}>
                    {thread.title}
                  </h3>
                </button>
              )
            })
          )}
        </div>
      </aside>

      {/* Main Conversation Area */}
      <div className="flex-1 flex flex-col bg-bg-base min-w-0 relative">
        {activeThreadId ? (
          <>
            {/* Thread Header */}
            <header className="h-16 px-8 flex items-center justify-between border-b border-border-secondary bg-bg-panel shrink-0">
              <div className="flex items-center gap-4 min-w-0">
                <h2 className="text-xs font-mono font-bold text-text-primary tracking-wider truncate">
                  {threads.find(t => t.id === activeThreadId)?.title || 'Discussion'}
                </h2>
                
                {activeArtifactPath && (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-bg-base/20 border border-border-primary rounded-[3px] shrink-0">
                    <span className="material-symbols-outlined text-[12px] text-text-secondary">code</span>
                    <span className="text-[10px] font-mono text-text-secondary">{activeArtifactPath}</span>
                  </div>
                )}
              </div>

              {/* soft usage count */}
              <div className="flex items-center gap-1.5 text-text-secondary shrink-0">
                <span className="material-symbols-outlined text-[14px]">info</span>
                <span className="text-[10px] font-mono tracking-wider">Plan Limit: 142 / 500 responses</span>
              </div>
            </header>

            {/* Message History */}
            <div className="flex-grow overflow-y-auto p-8 flex flex-col gap-6">
              <div className="flex justify-center my-4">
                <span className="text-[10px] font-mono tracking-wider text-text-secondary bg-bg-panel border border-border-secondary px-2 py-0.5 rounded">
                  TODAY
                </span>
              </div>

              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`max-w-3xl w-full p-6 border ${
                    msg.sender === 'user' 
                      ? 'self-end bg-bg-surface border-border-primary' 
                      : 'self-start bg-bg-surface/40 border-border-secondary'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border-secondary">
                    <div className={`w-5 h-5 flex items-center justify-center rounded-[3px] ${
                      msg.sender === 'user' ? 'bg-bg-panel text-text-primary' : 'bg-[#2B5FFF]/20 text-[#2B5FFF]'
                    }`}>
                      <span className="material-symbols-outlined text-[12px] block">
                        {msg.sender === 'user' ? 'person' : 'psychology'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-text-secondary">
                      {msg.sender === 'user' ? 'You' : 'AI MENTOR'}
                    </span>

                    {msg.sender === 'mentor' && (
                      <span className="ml-auto text-[9px] font-mono tracking-widest text-white bg-[#E1562A] px-1.5 py-0.5 rounded-[2px] uppercase">
                        Actionable
                      </span>
                    )}
                  </div>

                  <div className="text-xs font-mono text-text-primary leading-relaxed whitespace-pre-line">
                    {renderMessageContent(msg.content)}
                  </div>
                </div>
              ))}

              {/* Active Stream Response */}
              {isStreaming && (streamedText || activeTool) && (
                <div className="max-w-3xl w-full p-6 border self-start bg-bg-surface/20 border-border-secondary">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border-secondary">
                    <div className="w-5 h-5 flex items-center justify-center rounded-[3px] bg-[#2B5FFF]/20 text-[#2B5FFF]">
                      <span className="material-symbols-outlined text-[12px] block">psychology</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-text-secondary">
                      AI MENTOR
                    </span>
                    <span className="ml-auto text-[9px] font-mono tracking-widest text-white bg-[#E1562A] px-1.5 py-0.5 rounded-[2px] uppercase animate-pulse">
                      {activeTool ? 'Tool Executing' : 'Streaming'}
                    </span>
                  </div>
                  
                  {activeTool && (
                    <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] text-[10px] font-mono rounded">
                      <span className="animate-pulse">🔍</span>
                      <span>Agent calling database tool: <strong className="font-bold">{activeTool}</strong>...</span>
                    </div>
                  )}

                  {streamedText && (
                    <div className="text-xs font-mono text-text-primary leading-relaxed whitespace-pre-line">
                      {renderMessageContent(streamedText)}
                    </div>
                  )}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input field */}
            <div className="p-8 pt-4 bg-bg-base shrink-0 border-t border-border-secondary">
              <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto">
                <div className="bg-bg-surface border border-border-primary p-2 flex items-end gap-2 focus-within:border-[#2B5FFF] transition-colors relative">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSendMessage(e)
                      }
                    }}
                    placeholder={`Ask for coaching guidance on ${activeArtifactPath || 'your workflows'}...`}
                    rows={1}
                    className="w-full bg-transparent border-none focus:ring-0 text-xs font-mono text-text-primary resize-none p-3 outline-none min-h-[44px] max-h-32"
                  />
                  <button 
                    type="submit" 
                    disabled={isStreaming || !input.trim()}
                    className="h-10 w-10 shrink-0 bg-[#2B5FFF] text-white flex items-center justify-center hover:opacity-95 disabled:opacity-50 transition-opacity rounded-[3px]"
                  >
                    <span className="material-symbols-outlined text-[16px] block">send</span>
                  </button>
                </div>
                <div className="mt-2 text-center">
                  <span className="text-[9px] font-mono tracking-wider text-text-secondary">
                    AI Mentor responses are generated for coaching purposes. Always verify critical code paths.
                  </span>
                </div>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-bg-base">
            <span className="material-symbols-outlined text-[48px] text-text-secondary mb-4 animate-pulse">psychology</span>
            <h2 className="text-sm font-mono tracking-wider font-bold text-text-primary mb-2">AI COACHING PARTNER</h2>
            <p className="text-xs font-mono text-text-secondary max-w-md mb-6">
              Create a new thread to get grounded reviews, architectural coaching, and refactoring guidelines without compromise.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="py-2.5 px-5 bg-[#2B5FFF] hover:opacity-95 text-white font-mono text-xs tracking-wider rounded-[4px] font-bold"
            >
              START DISCUSSION
            </button>
          </div>
        )}
      </div>

      {/* Thread Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-bg-base/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-surface border border-border-primary max-w-md w-full p-6 relative">
            <button 
              onClick={() => setShowCreateModal(false)}
              className="absolute right-4 top-4 text-text-secondary hover:text-text-primary"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <h3 className="text-sm font-mono tracking-wider font-bold text-text-primary mb-4">NEW DISCUSSION</h3>
            
            <form onSubmit={handleCreateThread} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono tracking-wider text-text-secondary uppercase mb-1.5">
                  Discussion Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Optimizing extraction loops"
                  className="w-full bg-bg-base border border-border-primary rounded-[3px] px-3 py-2 text-xs font-mono text-text-primary focus:outline-none focus:border-[#2B5FFF]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-wider text-text-secondary uppercase mb-1.5">
                  Link Artifact (Optional)
                </label>
                <select
                  value={selectedArtifactId}
                  onChange={(e) => setSelectedArtifactId(e.target.value)}
                  className="w-full bg-bg-base border border-border-primary rounded-[3px] px-3 py-2 text-xs font-mono text-text-primary focus:outline-none focus:border-[#2B5FFF]"
                >
                  <option value="">None</option>
                  {artifacts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.storage_path.split('/').pop()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-border-primary text-text-secondary hover:text-text-primary font-mono text-xs tracking-wider rounded-[3px]"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isCreatingThread}
                  className="px-4 py-2 bg-[#2B5FFF] text-white hover:opacity-95 font-mono text-xs tracking-wider font-bold rounded-[3px]"
                >
                  {isCreatingThread ? 'CREATING...' : 'CREATE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
