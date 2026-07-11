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

    // Fetch subscription
    const { data: subscription, error: subError } = await supabase
      .schema('billing')
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (subError) {
      console.error('Error fetching subscription:', subError)
      return NextResponse.json({ error: subError.message }, { status: 500 })
    }

    // Fetch entitlements
    const { data: entitlements, error: entError } = await supabase
      .schema('billing')
      .from('entitlements')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (entError) {
      console.error('Error fetching entitlements:', entError)
      return NextResponse.json({ error: entError.message }, { status: 500 })
    }

    // Fetch invoices
    const { data: invoices, error: invError } = await supabase
      .schema('billing')
      .from('invoices')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (invError) {
      console.error('Error fetching invoices:', invError)
      return NextResponse.json({ error: invError.message }, { status: 500 })
    }

    return NextResponse.json({
      plan: subscription?.plan_id || 'free',
      status: subscription?.status || 'active',
      current_period_start: subscription?.current_period_start || null,
      current_period_end: subscription?.current_period_end || null,
      entitlements: entitlements?.features || {
        byow_allowed: false,
        roadmap_regen_cooldown_hours: 168,
        unlimited_projects: false,
      },
      invoices: invoices || [],
    })
  } catch (err: any) {
    console.error('Error in GET /api/billing/plan:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
