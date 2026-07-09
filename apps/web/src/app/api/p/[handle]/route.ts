import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
) {
  try {
    const supabase = await createClient()
    const { handle } = await params

    if (!handle) {
      return NextResponse.json({ error: 'Handle required' }, { status: 400 })
    }

    // Call public.get_public_portfolio_data() RPC
    const { data, error } = await supabase.rpc('get_public_portfolio_data', {
      p_handle: handle
    })

    if (error) {
      console.error('Error fetching public portfolio:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Portfolio not found or not published' }, { status: 404 })
    }

    return NextResponse.json(data)
  } catch (err: any) {
    console.error('Error in GET /api/p/[handle]:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
