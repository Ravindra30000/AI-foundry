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

    const { data: sessions, error: rpcError } = await supabase.rpc('get_my_sessions')

    if (rpcError) {
      console.error('Error fetching sessions:', rpcError)
      return NextResponse.json({ error: rpcError.message }, { status: 400 })
    }

    return NextResponse.json(sessions || [])
  } catch (err: any) {
    console.error('Error in GET /api/me/sessions:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
