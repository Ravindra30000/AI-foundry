import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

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
    const { reason } = body

    if (!reason || !reason.trim()) {
      return NextResponse.json({ error: 'Reason for flagging is required.' }, { status: 400 })
    }

    // Call public.flag_post(p_post_id, p_reason) RPC
    const { data: resData, error: flagError } = await supabase.rpc('flag_post', {
      p_post_id: postId,
      p_reason: reason.trim()
    })

    if (flagError) {
      console.error('Error flagging post:', flagError)
      return NextResponse.json({ error: flagError.message }, { status: 500 })
    }

    return NextResponse.json(resData)
  } catch (err: any) {
    console.error('Error in POST /api/pods/[id]/posts/[postId]/flag:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
