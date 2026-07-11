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

    // Fetch profile via public RPC function
    const { data: profile } = await supabase
      .rpc('get_my_profile')
      .maybeSingle() as any

    // Roles: identity.user_roles not exposed by PostgREST — default to PRO for now
    // (roles are enforced server-side via auth-lib, client gets a hint only)
    const roles = ['PRO']

    return NextResponse.json({
      id: user.id,
      email: user.email,
      handle: profile?.handle || null,
      display_name: profile?.display_name || null,
      profession: profile?.profession || null,
      role_seniority: profile?.role_seniority || null,
      experience: profile?.experience || null,
      tools: profile?.tools || [],
      goals: profile?.goals || [],
      onboarding_step: profile?.onboarding_step || 'profession',
      created_at: profile?.created_at || null,
      deletion_scheduled_at: profile?.deletion_scheduled_at || null,
      roles,
    })
  } catch (err: any) {
    console.error('Error in GET /api/me:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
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
    const { handle, display_name, profession, role_seniority, experience, tools, goals, onboarding_step } = body

    // --- Validation (BFF layer) ---
    if (handle !== undefined) {
      const trimmedHandle = (handle as string).trim()
      if (trimmedHandle.length < 3) {
        return NextResponse.json({ error: 'Handle must be at least 3 characters.' }, { status: 400 })
      }
      if (!/^[a-zA-Z0-9_-]+$/.test(trimmedHandle)) {
        return NextResponse.json({ error: 'Handle can only contain letters, numbers, underscores, and hyphens.' }, { status: 400 })
      }
    }

    if (display_name !== undefined && !(display_name as string).trim()) {
      return NextResponse.json({ error: 'Display name cannot be empty.' }, { status: 400 })
    }

    if (profession !== undefined && !(profession as string).trim()) {
      return NextResponse.json({ error: 'Profession cannot be empty.' }, { status: 400 })
    }

    if (onboarding_step !== undefined) {
      const allowedSteps = [
        'profession',
        'profile',
        'consent',
        'assessment',
        'score-reveal',
        'roadmap-intro',
        'first-challenge',
        'completed',
      ]
      if (!allowedSteps.includes(onboarding_step)) {
        return NextResponse.json({ error: 'Invalid onboarding step.' }, { status: 400 })
      }
    }

    // Build RPC params — only pass non-undefined fields
    const rpcParams: Record<string, any> = {}
    if (handle !== undefined)         rpcParams.p_handle          = (handle as string).trim().toLowerCase()
    if (display_name !== undefined)   rpcParams.p_display_name    = (display_name as string).trim()
    if (profession !== undefined)     rpcParams.p_profession      = (profession as string).trim()
    if (role_seniority !== undefined) rpcParams.p_role_seniority  = role_seniority ? (role_seniority as string).trim() : null
    if (experience !== undefined)     rpcParams.p_experience      = experience ? (experience as string).trim() : null
    if (tools !== undefined)          rpcParams.p_tools           = Array.isArray(tools) ? tools : []
    if (goals !== undefined)          rpcParams.p_goals           = Array.isArray(goals) ? goals : []
    if (onboarding_step !== undefined) rpcParams.p_onboarding_step = onboarding_step

    if (Object.keys(rpcParams).length === 0) {
      return NextResponse.json({ error: 'No fields to update.' }, { status: 400 })
    }

    // Call SECURITY DEFINER RPC — avoids PostgREST Content-Profile restriction
    const { data: updatedProfile, error: updateError } = await supabase
      .rpc('update_my_profile', rpcParams)

    if (updateError) {
      // Unique handle violation bubbles up from the DB function
      if (updateError.code === '23505' || updateError.message?.includes('unique')) {
        return NextResponse.json({ error: 'This handle is already taken.' }, { status: 400 })
      }
      console.error('RPC update_my_profile error:', updateError)
      return NextResponse.json({ error: updateError.message }, { status: 400 })
    }

    // Write ProfileUpdated event to outbox via RPC
    await supabase.rpc('write_outbox_event', {
      p_aggregate: 'identity',
      p_type: 'ProfileUpdated',
      p_payload: {
        user_id: user.id,
        ...updatedProfile,
        updated_at: new Date().toISOString(),
      },
    })

    return NextResponse.json({ success: true, profile: updatedProfile })
  } catch (err: any) {
    console.error('Error in PATCH /api/me:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
