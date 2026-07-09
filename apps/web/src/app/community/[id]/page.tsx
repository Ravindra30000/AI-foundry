import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { PodFeedClient } from './PodFeedClient'

export default async function PodFeedPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  const { id: podId } = await params

  // 1. Fetch profile
  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .single() as any

  if (!profile || profile.onboarding_step !== 'completed') {
    const step = profile?.onboarding_step || 'profession'
    redirect(`/onboarding/${step}`)
  }

  // 2. Fetch pod details
  const { data: pod, error: podError } = await supabase
    .from('pods')
    .select('*')
    .eq('id', podId)
    .single()

  if (podError || !pod) {
    console.error('Error fetching pod:', podError)
    redirect('/community')
  }

  // 3. Fetch user's artifacts for sharing
  const { data: artifacts } = await supabase
    .from('artifacts')
    .select('*, challenge_attempts(*)')
    .eq('user_id', user.id)

  // 4. Check if user is a member of this pod
  const { data: membership } = await supabase
    .from('pod_memberships')
    .select('id')
    .eq('pod_id', podId)
    .eq('user_id', user.id)
    .maybeSingle()

  // 5. Fetch all roadmap items to get matching titles for artifacts
  const { data: roadmapItemsRaw } = await supabase.rpc('get_my_roadmap_items')
  const roadmapItems = Array.isArray(roadmapItemsRaw) ? roadmapItemsRaw : (roadmapItemsRaw ? Object.values(roadmapItemsRaw) : [])

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col">
        <PodFeedClient
          podId={podId}
          pod={pod}
          artifacts={artifacts || []}
          isMember={!!membership}
          roadmapItems={roadmapItems}
        />
      </main>
    </div>
  )
}
