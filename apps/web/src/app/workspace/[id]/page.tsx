import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { WorkspaceClient } from './WorkspaceClient'

export default async function WorkspacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams?: Promise<{ projectId?: string }>
}) {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  const { id } = await params
  const { projectId } = (await searchParams) || {}

  // Fetch user profile to verify onboarding completion
  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .single() as any

  if (!profile || profile.onboarding_step !== 'completed') {
    const step = profile?.onboarding_step || 'profession'
    redirect(`/onboarding/${step}`)
  }

  // Fetch roadmap items via public RPC to find our target item
  const { data: itemsRaw, error } = await supabase
    .rpc('get_my_roadmap_items')

  if (error) {
    console.error('Error fetching roadmap items in workspace:', error)
  }

  const items = Array.isArray(itemsRaw) ? itemsRaw : (itemsRaw ? Object.values(itemsRaw) : [])
  const roadmapItem = items.find((item: any) => item.id === id)

  if (!roadmapItem) {
    // If not found, redirect to the roadmap page
    redirect('/roadmap')
  }

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col">
        <WorkspaceClient roadmapItem={roadmapItem} projectId={projectId} />
      </main>
    </div>
  )
}
