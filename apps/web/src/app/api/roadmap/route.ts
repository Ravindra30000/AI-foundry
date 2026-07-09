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

    // Retrieve roadmap items via public RPC (learning schema not exposed by PostgREST)
    const { data: itemsRaw, error } = await supabase
      .rpc('get_my_roadmap_items')

    if (error) {
      console.error('Error fetching roadmap items:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    const items = Array.isArray(itemsRaw) ? itemsRaw : (itemsRaw ? Object.values(itemsRaw) : [])
    return NextResponse.json({ data: items })
  } catch (err: any) {
    console.error('Error in GET /api/roadmap:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
