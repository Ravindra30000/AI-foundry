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
    const { attempt_id, item_id, selected_option, time_spent_ms } = body

    if (!attempt_id || !item_id || !selected_option || time_spent_ms === undefined) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
    }

    const { data, error } = await supabase.rpc('submit_assessment_answer', {
      p_attempt_id: attempt_id,
      p_item_id: item_id,
      p_selected_option: selected_option,
      p_time_spent_ms: time_spent_ms,
    })

    if (error) {
      console.error('Error submitting assessment answer:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (err: any) {
    console.error('Error in POST /api/assessments/answer:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
