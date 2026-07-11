import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { SettingsClient } from './SettingsClient'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .maybeSingle() as any

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <Navigation handle={profile?.handle} />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <SettingsClient initialProfile={profile} />
      </main>
    </div>
  )
}
