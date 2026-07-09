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

    // Call public.unpublish_portfolio() RPC
    const { error: unpubError } = await supabase.rpc('unpublish_portfolio')

    if (unpubError) {
      console.error('Error unpublishing portfolio:', unpubError)
      return NextResponse.json({ error: unpubError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Error in POST /api/portfolios/me/unpublish:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
