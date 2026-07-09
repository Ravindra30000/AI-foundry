import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch projects for user
    const { data: projects, error: fetchError } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (fetchError) {
      console.error('Error fetching projects:', fetchError)
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    return NextResponse.json(projects)
  } catch (err: any) {
    console.error('Error in GET /api/projects:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { title, description } = body

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Project title is required.' }, { status: 400 })
    }

    // Enforce Pro plan gate: limit to 1 active project for free/Pro, unlimited for Pro+
    const { data: activeProjects, error: countError } = await supabase
      .from('projects')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'active')

    if (countError) {
      console.error('Error checking active projects:', countError)
      return NextResponse.json({ error: countError.message }, { status: 500 })
    }

    // Read query parameter bypass_plan_gate for local manual testing/seeding, or check for PRO+
    const bypassPlanGate = req.nextUrl.searchParams.get('bypass_plan_gate') === 'true'
    const isProPlus = user.app_metadata?.roles?.includes('PRO+') || false

    if (activeProjects && activeProjects.length >= 1 && !isProPlus && !bypassPlanGate) {
      return NextResponse.json({
        error: 'PlanLimitReached',
        message: 'Your current plan limits you to 1 active project. Complete your active project or upgrade to PRO+ for unlimited projects.'
      }, { status: 403 })
    }

    // Call public.start_project(p_title, p_description) RPC
    const { data: resData, error: startError } = await supabase.rpc('start_project', {
      p_title: title.trim(),
      p_description: description ? description.trim() : null
    })

    if (startError) {
      console.error('Error starting project:', startError)
      return NextResponse.json({ error: startError.message }, { status: 500 })
    }

    return NextResponse.json(resData)
  } catch (err: any) {
    console.error('Error in POST /api/projects:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
