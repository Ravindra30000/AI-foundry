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

    const { data: preferences, error } = await supabase
      .schema('notifications')
      .from('preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      console.error('Error fetching preferences:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(preferences || {
      user_id: user.id,
      email_enabled: true,
      push_enabled: true,
      in_app_enabled: true,
      daily_cap: 5,
    })
  } catch (err: any) {
    console.error('Error in GET /api/notifications/preferences:', err)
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
    const { email_enabled, push_enabled, in_app_enabled, daily_cap } = body

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    }
    if (email_enabled !== undefined) updates.email_enabled = !!email_enabled
    if (push_enabled !== undefined) updates.push_enabled = !!push_enabled
    if (in_app_enabled !== undefined) updates.in_app_enabled = !!in_app_enabled
    if (daily_cap !== undefined) {
      const capVal = parseInt(daily_cap, 10)
      if (isNaN(capVal) || capVal < 0) {
        return NextResponse.json({ error: 'Daily cap must be a non-negative number' }, { status: 400 })
      }
      updates.daily_cap = capVal
    }

    const { data: preferences, error } = await supabase
      .schema('notifications')
      .from('preferences')
      .upsert({ user_id: user.id, ...updates })
      .select()
      .single()

    if (error) {
      console.error('Error updating preferences:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(preferences)
  } catch (err: any) {
    console.error('Error in PATCH /api/notifications/preferences:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
