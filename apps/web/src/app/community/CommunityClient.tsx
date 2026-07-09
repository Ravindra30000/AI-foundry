'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Users, Code, BookOpen, BarChart3, Globe, Plus, LogIn, LogOut, ChevronRight } from 'lucide-react'

interface Pod {
  id: string
  name: string
  description: string
  profession: string
  created_at: string
  member_count: number
  joined: boolean
}

interface CommunityClientProps {
  initialPods: Pod[]
}

export function CommunityClient({ initialPods }: CommunityClientProps) {
  const [pods, setPods] = useState<Pod[]>(initialPods)
  const [isUpdating, setIsUpdating] = useState<string | null>(null)

  const handleToggleJoin = async (podId: string, currentlyJoined: boolean) => {
    setIsUpdating(podId)

    try {
      const url = `/api/pods/${podId}/join`
      const method = currentlyJoined ? 'DELETE' : 'POST'
      
      const res = await fetch(url, { method })
      if (!res.ok) {
        throw new Error('Failed to update membership status')
      }

      setPods(pods.map(pod => {
        if (pod.id === podId) {
          return {
            ...pod,
            joined: !currentlyJoined,
            member_count: currentlyJoined ? pod.member_count - 1 : pod.member_count + 1
          }
        }
        return pod
      }))
    } catch (e) {
      console.error(e)
    } finally {
      setIsUpdating(null)
    }
  }

  // Get icon for the pod based on profession
  const getPodIcon = (profession: string) => {
    switch (profession) {
      case 'pm':
        return <BookOpen className="w-5 h-5" />
      case 'dev':
        return <Code className="w-5 h-5" />
      case 'mkt':
        return <BarChart3 className="w-5 h-5" />
      default:
        return <Globe className="w-5 h-5" />
    }
  }

  const getProfessionLabel = (profession: string) => {
    switch (profession) {
      case 'pm': return 'Product Management'
      case 'dev': return 'Software Engineering'
      case 'mkt': return 'Marketing & Growth'
      default: return 'Cross-Functional'
    }
  }

  return (
    <div className="flex-grow max-w-6xl w-full mx-auto py-10 px-4 md:px-8 flex flex-col justify-start">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Community Pods</h1>
        <p className="text-sm text-text-secondary">
          Join professional networks, share artifacts, and gather defensive peer reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pods.map((pod) => (
          <div 
            key={pod.id}
            className="group bg-bg-panel border border-border-primary rounded-[12px] p-6 flex flex-col justify-between hover:shadow-xl transition-all relative overflow-hidden"
          >
            {/* Top Ember Accent Line on Hover */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-[#FF457E] opacity-0 group-hover:opacity-100 transition-all" />

            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-bg-surface border border-border-primary rounded-[8px] text-text-primary">
                    {getPodIcon(pod.profession)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base group-hover:text-[#FF457E] transition-all">
                      {pod.name}
                    </h3>
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-wider">
                      {getProfessionLabel(pod.profession)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px] font-mono text-text-secondary">
                  <Users className="w-3.5 h-3.5" />
                  <span>{pod.member_count}</span>
                </div>
              </div>

              <p className="text-xs text-text-secondary mb-6 leading-relaxed">
                {pod.description}
              </p>
            </div>

            <div className="border-t border-border-primary pt-4 flex items-center justify-between gap-4">
              <button
                onClick={() => handleToggleJoin(pod.id, pod.joined)}
                disabled={isUpdating === pod.id}
                className={`inline-flex items-center gap-1.5 rounded-[6px] px-4 py-2 text-xs font-mono tracking-wider font-bold transition-all disabled:opacity-50 cursor-pointer ${
                  pod.joined
                    ? 'bg-bg-surface border border-border-primary text-text-secondary hover:bg-bg-panel hover:text-text-primary'
                    : 'bg-[#2B5FFF] text-white hover:bg-[#2B5FFF]/90'
                }`}
              >
                {isUpdating === pod.id ? (
                  'UPDATING...'
                ) : pod.joined ? (
                  <>
                    <LogOut className="w-3.5 h-3.5" />
                    LEAVE_POD
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5" />
                    JOIN_POD
                  </>
                )}
              </button>

              <Link
                href={`/community/${pod.id}`}
                className="inline-flex items-center gap-1 text-xs font-mono text-[#2B5FFF] hover:text-[#2B5FFF]/90 font-bold transition-all group-hover:translate-x-1"
              >
                VIEW_FEED
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
