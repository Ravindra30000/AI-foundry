import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 })
    }

    // 2. Fetch challenge attempts and their artifacts for this project
    const { data: attempts, error: attemptsError } = await supabase
      .from('challenge_attempts')
      .select('*, artifacts(*)')
      .eq('project_id', projectId)

    if (attemptsError) {
      console.error('Error fetching project attempts:', attemptsError)
      return NextResponse.json({ error: attemptsError.message }, { status: 500 })
    }

    return NextResponse.json({
      project,
      attempts: attempts || []
    })
  } catch (err: any) {
    console.error('Error in GET /api/projects/[id]:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
