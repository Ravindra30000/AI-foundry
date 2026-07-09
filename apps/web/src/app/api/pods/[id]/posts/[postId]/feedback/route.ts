import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; postId: string }> }
) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { postId } = await params

    const { data: comments, error: fetchError } = await supabase
      .from('pod_feedback')
      .select(`
        *,
        profile:profiles(handle, display_name, profession, role_seniority)
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: true })

    if (fetchError) {
      console.error('Error fetching comments:', fetchError)
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    return NextResponse.json(comments || [])
  } catch (err: any) {
    console.error('Error in GET /api/pods/[id]/posts/[postId]/feedback:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; postId: string }> }
) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { postId } = await params
    const body = await req.json()
    const { content } = body

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Feedback content cannot be empty.' }, { status: 400 })
    }

    const { data: feedback, error: insertError } = await supabase
      .from('pod_feedback')
      .insert({
        post_id: postId,
        user_id: user.id,
        content: content.trim()
      })
      .select(`
        *,
        profile:profiles(handle, display_name, profession, role_seniority)
      `)
      .single()

    if (insertError) {
      console.error('Error inserting feedback:', insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, feedback })
  } catch (err: any) {
    console.error('Error in POST /api/pods/[id]/posts/[postId]/feedback:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
