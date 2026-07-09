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

    const { searchParams } = new URL(req.url)
    const attemptId = searchParams.get('attempt_id')

    if (!attemptId) {
      return NextResponse.json({ error: 'Missing attempt_id parameter' }, { status: 400 })
    }

    const { data, error } = await supabase.rpc('get_next_assessment_item', {
      p_attempt_id: attemptId,
    })

    if (error) {
      console.error('Error fetching assessment item:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (err: any) {
    console.error('Error in GET /api/assessments/item:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
