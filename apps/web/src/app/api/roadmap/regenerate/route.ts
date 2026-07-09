import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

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

    const body = await req.json().catch(() => ({}))
    const { profession } = body

    // Note: cadence gate is enforced inside regenerate_my_roadmap RPC (24h rule).
    // We skip the direct schema read (learning not exposed) and call the RPC directly.
    // Call the database function to regenerate
    const { data, error } = await supabase.rpc('regenerate_my_roadmap', {
      p_profession: profession || null,
    })

    if (error) {
      console.error('Error regenerating roadmap:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ data })
  } catch (err: any) {
    console.error('Error in POST /api/roadmap/regenerate:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
