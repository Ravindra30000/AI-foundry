import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { MentorClient } from './MentorClient'

export default async function MentorPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Fetch profile via public RPC
  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .single() as any

  if (!profile || profile.onboarding_step !== 'completed') {
    const step = profile?.onboarding_step || 'profession'
    redirect(`/onboarding/${step}`)
  }

  // Fetch initial list of threads via public RPC (learning schema not directly exposed)
  const { data: threadsRaw, error: threadsError } = await supabase
    .rpc('get_my_mentor_threads')

  if (threadsError) {
    console.error('Error fetching initial threads:', threadsError)
  }

  // RPC returns a jsonb array
  const initialThreads = Array.isArray(threadsRaw) ? threadsRaw : (threadsRaw ? Object.values(threadsRaw) : [])

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col overflow-hidden">
        <MentorClient
          userId={user.id}
          initialThreads={initialThreads || []}
        />
      </main>
    </div>
  )
}
