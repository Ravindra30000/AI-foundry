import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { TodayClient } from './TodayClient'

export default async function TodayPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Fetch the user's profile from the custom `identity` schema via public RPC
  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .single() as any

  // Redirect to onboarding if they haven't finished the onboarding steps
  if (!profile || profile.onboarding_step !== 'completed') {
    // If we have profile.onboarding_step, redirect accordingly
    const step = profile?.onboarding_step || 'profession'
    redirect(`/onboarding/${step}`)
  }

  // Fetch today's aggregated data via public RPC
  const { data: todayData, error } = await supabase.rpc('get_today_data', {
    p_timezone: 'UTC', // Default to UTC on server-side initial render
  })

  if (error) {
    console.error('Error fetching today data in server component:', error)
  }

  // Setup defaults
  const streak = todayData?.streak || { current: 0, longest: 0 }
  const focal_mission = todayData?.focal_mission || null
  const next_roadmap_item = todayData?.next_roadmap_item || null

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col">
        <TodayClient
          initialStreak={streak}
          initialMission={focal_mission}
          initialRoadmapItem={next_roadmap_item}
        />
      </main>
    </div>
  )
}
