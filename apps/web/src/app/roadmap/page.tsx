import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { RoadmapClient } from './RoadmapClient'

export default async function RoadmapPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Fetch profile via public RPC function
  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .single() as any

  if (!profile || profile.onboarding_step !== 'completed') {
    const step = profile?.onboarding_step || 'profession'
    redirect(`/onboarding/${step}`)
  }

  // Fetch existing roadmap items via public RPC (learning schema not directly exposed)
  const { data: itemsRaw, error } = await supabase
    .rpc('get_my_roadmap_items')

  if (error) {
    console.error('Error fetching roadmap items:', error)
  }

  // RPC returns a jsonb array — normalise to JS array
  const items = Array.isArray(itemsRaw) ? itemsRaw : (itemsRaw ? Object.values(itemsRaw) : [])

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col">
        <RoadmapClient
          initialItems={items || []}
          userProfession={profile.profession || 'dev'}
        />
      </main>
    </div>
  )
}
