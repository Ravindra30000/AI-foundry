'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Flame, Trophy, Compass, ArrowRight, Activity, Zap } from 'lucide-react'

interface Streak {
  current: number
  longest: number
}

interface Mission {
  id: string
  title: string
  description: string
  status: 'assigned' | 'completed'
}

interface RoadmapItem {
  id: string
  title: string
  description: string
  type: string
  status: 'assigned' | 'completed' | 'skipped'
  rationale: string
  dimension: string
}

interface TodayClientProps {
  initialStreak: Streak
  initialMission: Mission | null
  initialRoadmapItem: RoadmapItem | null
}

export function TodayClient({
  initialStreak,
  initialMission,
  initialRoadmapItem,
}: TodayClientProps) {
  const [streak, setStreak] = useState<Streak>(initialStreak)
  const [mission, setMission] = useState<Mission | null>(initialMission)
  const [roadmapItem, setRoadmapItem] = useState<RoadmapItem | null>(initialRoadmapItem)
  const [isCompletingMission, setIsCompletingMission] = useState(false)

  const handleCompleteMission = async () => {
    if (!mission || mission.status === 'completed' || isCompletingMission) return
    setIsCompletingMission(true)

    try {
      const res = await fetch(`/api/missions/${mission.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-timezone': Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        },
      })

      if (res.ok) {
        const json = await res.json()
        if (json.data) {
          setStreak(json.data.streak)
          setMission({ ...mission, status: 'completed' })
        }
      } else {
        console.error('Failed to complete mission')
      }
    } catch (err) {
      console.error('Error completing mission:', err)
    } finally {
      setIsCompletingMission(false)
    }
  }

  return (
    <div className="flex-grow p-6 md:p-8 max-w-[1200px] w-full mx-auto flex flex-col gap-8">
      {/* Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text-primary">
            Daily Habit Home
          </h1>
          <p className="text-sm text-text-secondary font-mono mt-1">
            Build and measure your professional Applied-AI capabilities.
          </p>
        </div>
        <div className="text-xs text-text-secondary font-mono bg-bg-base/20 border border-border-primary px-3 py-1.5 rounded-md">
          SYSTEM_STATE // ONLINE
        </div>
      </div>

      {/* Top Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Streak Card */}
        <div className="bg-bg-surface border border-border-primary rounded-lg p-6 flex items-center justify-between hover:border-border-primary/80 transition-all">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-mono text-text-secondary uppercase tracking-wider">
              Habit Streak
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold font-mono text-text-primary">
                {streak.current}
              </span>
              <span className="text-sm text-text-secondary font-mono">days</span>
            </div>
            <span className="text-xs font-mono text-text-secondary mt-1">
              Longest: {streak.longest} days
            </span>
          </div>
          {/* Flame Icon using the single Ember color */}
          <div className="w-12 h-12 rounded-lg bg-[#E1562A]/10 border border-[#E1562A]/20 flex items-center justify-center">
            <Flame className="w-6 h-6 text-[#E1562A]" />
          </div>
        </div>

        {/* Readiness Quick Access */}
        <div className="bg-bg-surface border border-border-primary rounded-lg p-6 flex items-center justify-between hover:border-border-primary/80 transition-all">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-mono text-text-secondary uppercase tracking-wider">
              Readiness Score
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold font-mono text-text-primary">
                View
              </span>
              <span className="text-sm text-text-secondary font-mono">Index</span>
            </div>
            <Link
              href="/readiness"
              className="text-xs font-mono text-[#2B5FFF] hover:underline mt-1 flex items-center gap-1"
            >
              Analyze dimensions <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-lg bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 flex items-center justify-center">
            <Activity className="w-6 h-6 text-[#2B5FFF]" />
          </div>
        </div>

        {/* Personalized Roadmap Summary */}
        <div className="bg-bg-surface border border-border-primary rounded-lg p-6 flex items-center justify-between hover:border-border-primary/80 transition-all">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-mono text-text-secondary uppercase tracking-wider">
              Roadmap Progress
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold font-mono text-text-primary">
                Active
              </span>
            </div>
            <Link
              href="/roadmap"
              className="text-xs font-mono text-[#2B5FFF] hover:underline mt-1 flex items-center gap-1"
            >
              View milestone path <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-lg bg-bg-base border border-border-primary flex items-center justify-center">
            <Compass className="w-6 h-6 text-text-secondary" />
          </div>
        </div>
      </div>

      {/* Main Focus Split Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-2">
        {/* Left Column: Focal Action / Daily Mission */}
        <div className="flex flex-col gap-4">
          <div className="text-xs font-mono text-text-secondary uppercase tracking-wider">
            Focal Action // Today's Habit
          </div>

          {mission ? (
            <div className="bg-bg-surface border border-border-primary rounded-lg p-8 flex flex-col gap-6 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 text-[#2B5FFF] text-[10px] uppercase font-bold tracking-wider font-mono">
                  Daily Mission
                </span>
                <span className="text-xs font-mono text-text-secondary">
                  {mission.status === 'completed' ? 'STATUS: DONE' : 'STATUS: ASSIGNED'}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-xl font-bold text-text-primary">{mission.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {mission.description}
                </p>
              </div>

              <div className="border-t border-border-secondary pt-6 flex items-center justify-between gap-4">
                {mission.status === 'completed' ? (
                  <div className="flex items-center gap-2 text-emerald-500 font-mono text-sm">
                    <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span>Streak advanced for today!</span>
                  </div>
                ) : (
                  <button
                    onClick={handleCompleteMission}
                    disabled={isCompletingMission}
                    className="w-full bg-[#2B5FFF] hover:bg-[#1E4BD9] text-white font-mono text-xs font-bold py-3 px-4 rounded-[6px] transition-all cursor-pointer flex justify-center items-center gap-2 disabled:opacity-40"
                  >
                    {isCompletingMission ? 'MARKING...' : 'MARK AS COMPLETE'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-bg-surface border border-border-primary rounded-lg p-8 text-center flex flex-col items-center justify-center gap-4 py-16">
              <Trophy className="w-10 h-10 text-text-secondary" />
              <div className="flex flex-col gap-1">
                <p className="text-sm text-text-primary font-bold">All caught up!</p>
                <p className="text-xs text-text-secondary">Come back tomorrow for your next daily mission.</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Next Roadmap Milestone */}
        <div className="flex flex-col gap-4">
          <div className="text-xs font-mono text-text-secondary uppercase tracking-wider">
            Up Next // Personalized Roadmap
          </div>

          {roadmapItem ? (
            <div className="bg-bg-surface border border-border-primary rounded-lg p-8 flex flex-col gap-6 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded bg-bg-base border border-border-primary text-text-secondary text-[10px] uppercase font-bold tracking-wider font-mono">
                  {roadmapItem.type.toUpperCase()}
                </span>
                <span className="text-[10px] font-mono text-[#2B5FFF] font-bold">
                  {roadmapItem.dimension}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-xl font-bold text-text-primary">{roadmapItem.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {roadmapItem.description}
                </p>
              </div>

              {roadmapItem.rationale && (
                <div className="bg-bg-base/20 border border-border-secondary rounded-md p-4 flex flex-col gap-1">
                  <span className="text-[10px] font-mono text-[#2B5FFF] uppercase tracking-wider font-bold">
                    Why this next:
                  </span>
                  <p className="text-xs text-text-secondary leading-normal italic">
                    "{roadmapItem.rationale}"
                  </p>
                </div>
              )}

              <div className="border-t border-border-secondary pt-6 flex items-center justify-between gap-4">
                <Link
                  href={`/workspace/${roadmapItem.id}`}
                  className="w-full bg-[#2B5FFF]/10 border border-[#2B5FFF]/20 hover:bg-[#2B5FFF]/20 text-[#2B5FFF] font-mono text-xs font-bold py-3 px-4 rounded-[6px] transition-all text-center flex justify-center items-center gap-2"
                >
                  LAUNCH WORKSPACE <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-bg-surface border border-border-primary rounded-lg p-8 text-center flex flex-col items-center justify-center gap-4 py-16">
              <Compass className="w-10 h-10 text-text-secondary" />
              <div className="flex flex-col gap-1">
                <p className="text-sm text-text-primary font-bold">No active roadmap items.</p>
                <p className="text-xs text-text-secondary">Go to your Roadmap page to initialize or regenerate your plan.</p>
              </div>
              <Link
                href="/roadmap"
                className="mt-2 text-xs bg-[#2B5FFF] text-white font-mono px-4 py-2 rounded-[6px] hover:bg-[#1E4BD9] transition-colors"
              >
                INITIALIZE ROADMAP
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
