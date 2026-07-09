import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { CatalogClient } from './CatalogClient'

export default async function CatalogPage() {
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

  // Fetch existing roadmap items via public RPC
  const { data: itemsRaw } = await supabase
    .rpc('get_my_roadmap_items')

  const items = Array.isArray(itemsRaw) ? itemsRaw : (itemsRaw ? Object.values(itemsRaw) : [])

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col">
        <CatalogClient
          roadmapItems={items || []}
          userProfession={profile.profession || 'dev'}
        />
      </main>
    </div>
  )
}
