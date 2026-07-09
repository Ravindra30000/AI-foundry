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

    const body = await req.json()
    const { attempt_id } = body

    if (!attempt_id) {
      return NextResponse.json({ error: 'Missing attempt_id parameter' }, { status: 400 })
    }

    const { data, error } = await supabase.rpc('complete_assessment_session', {
      p_attempt_id: attempt_id,
    })

    if (error) {
      console.error('Error completing assessment session:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (err: any) {
    console.error('Error in POST /api/assessments/complete:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
