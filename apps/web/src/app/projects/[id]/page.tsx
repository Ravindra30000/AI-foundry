import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Navigation } from '@/components/Navigation'
import { ProjectWorkspaceClient } from './ProjectWorkspaceClient'

export default async function ProjectDetailPage({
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

  const { id: projectId } = await params

  // 1. Fetch project details
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  if (projectError || !project) {
    console.error('Error fetching project:', projectError)
    redirect('/projects')
  }

  // 2. Fetch profile via public RPC function
  const { data: profile } = await supabase
    .rpc('get_my_profile')
    .single() as any

  if (!profile || profile.onboarding_step !== 'completed') {
    const step = profile?.onboarding_step || 'profession'
    redirect(`/onboarding/${step}`)
  }

  // 3. Fetch roadmap items to dynamically map challenges
  const { data: itemsRaw } = await supabase.rpc('get_my_roadmap_items')
  const items = Array.isArray(itemsRaw) ? itemsRaw : (itemsRaw ? Object.values(itemsRaw) : [])

  // 4. Fetch attempts and artifacts linked to this project via RPC
  // (avoids cross-schema FK join failure through public views)
  const { data: attemptsRaw } = await supabase
    .rpc('get_project_attempts', { p_project_id: projectId })

  const attempts = Array.isArray(attemptsRaw) ? attemptsRaw : []

  return (
    <div className="bg-bg-base text-text-primary min-h-screen flex flex-col font-sans antialiased">
      <Navigation handle={profile.handle} />
      <main className="flex-grow flex flex-col">
        <ProjectWorkspaceClient
          projectId={projectId}
          initialProject={project}
          initialAttempts={attempts || []}
          roadmapItems={items}
        />
      </main>
    </div>
  )
}
