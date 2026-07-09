import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { CommunityClient } from './CommunityClient'

export default async function CommunityPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // 1. Fetch profile via public RPC function
  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .single() as any

  if (!profile || profile.onboarding_step !== 'completed') {
    const step = profile?.onboarding_step || 'profession'
    redirect(`/onboarding/${step}`)
  }

  // 2. Fetch pods list
  const { data: pods, error: podsError } = await supabase.rpc('get_pods')

  if (podsError) {
    console.error('Error fetching pods in server component:', podsError)
  }

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col">
        <CommunityClient initialPods={pods || []} />
      </main>
    </div>
  )
}
