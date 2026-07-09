import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const VALID_DIMENSIONS = [
  'Foundations',
  'Prompting & Direction',
  'Workflow Maturity',
  'Automation & Leverage',
  'Judgment & Decision-Making',
  'Ethics, Safety & Governance',
  'Collaboration & Diffusion',
  'Reflection & Habit'
]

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
    const { title, description, expected_artifact, dimensions } = body

    // --- Quality Gate validation ---
    if (!title || title.trim().length < 5) {
      return NextResponse.json({ error: 'Title must be at least 5 characters long.' }, { status: 400 })
    }
    if (!description || description.trim().length < 10) {
      return NextResponse.json({ error: 'Description must be at least 10 characters long.' }, { status: 400 })
    }
    if (!expected_artifact || expected_artifact.trim().length < 3) {
      return NextResponse.json({ error: 'Expected artifact description must be at least 3 characters long.' }, { status: 400 })
    }
    if (!Array.isArray(dimensions) || dimensions.length === 0) {
      return NextResponse.json({ error: 'At least one target dimension must be selected.' }, { status: 400 })
    }
    const invalidDims = dimensions.filter((d: string) => !VALID_DIMENSIONS.includes(d))
    if (invalidDims.length > 0) {
      return NextResponse.json({ error: `Invalid dimensions selected: ${invalidDims.join(', ')}` }, { status: 400 })
    }

    // Insert into work.custom_workflows
    const { data: workflow, error: insertError } = await supabase
      .from('custom_workflows')
      .insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        expected_artifact: expected_artifact.trim(),
        dimensions: dimensions,
        status: 'approved'
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error inserting custom workflow:', insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    // Write outbox event ByowQualityGated via public RPC helper
    await supabase.rpc('write_outbox_event', {
      p_aggregate: 'byow',
      p_type: 'ByowQualityGated',
      p_payload: {
        workflow_id: workflow.id,
        user_id: user.id,
        title: workflow.title,
        dimensions: workflow.dimensions,
        created_at: workflow.created_at
      }
    })

    return NextResponse.json({ success: true, workflow })
  } catch (err: any) {
    console.error('Error in POST /api/workflows/byow:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
