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

    // Use get_today_data RPC to get streak (learning schema not exposed by PostgREST)
    const { data: todayData, error } = await supabase
      .rpc('get_today_data', { p_timezone: 'UTC' })

    if (error) {
      console.error('Error fetching streak:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({
      data: todayData?.streak || { current: 0, longest: 0 },
    })
  } catch (err: any) {
    console.error('Error in GET /api/streak:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
