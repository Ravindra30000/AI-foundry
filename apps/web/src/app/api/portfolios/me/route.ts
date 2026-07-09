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

    // Call public.get_my_portfolio_data() RPC
    const { data, error } = await supabase.rpc('get_my_portfolio_data')

    if (error) {
      console.error('Error fetching portfolio data:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (err: any) {
    console.error('Error in GET /api/portfolios/me:', err)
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
    const { bio, featured_skills, curated_artifacts } = body

    // Call public.save_portfolio_configuration() RPC
    const { data, error } = await supabase.rpc('save_portfolio_configuration', {
      p_bio: bio,
      p_featured_skills: featured_skills || [],
      p_curated_artifacts: curated_artifacts || []
    })

    if (error) {
      console.error('Error saving portfolio configuration:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (err: any) {
    console.error('Error in PATCH /api/portfolios/me:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
