import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { NotificationsClient } from './NotificationsClient'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function NotificationsPage() {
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
      <main className="max-w-3xl mx-auto px-6 py-12">
        <NotificationsClient />
      </main>
    </div>
  )
}
