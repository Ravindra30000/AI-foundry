import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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

    const { id: podId } = await params

    // Call public.join_pod(p_pod_id) RPC
    const { data: resData, error: joinError } = await supabase.rpc('join_pod', {
      p_pod_id: podId
    })

    if (joinError) {
      console.error('Error joining pod:', joinError)
      return NextResponse.json({ error: joinError.message }, { status: 500 })
    }

    return NextResponse.json(resData)
  } catch (err: any) {
    console.error('Error in POST /api/pods/[id]/join:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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

    const { id: podId } = await params

    // Call public.leave_pod(p_pod_id) RPC
    const { data: resData, error: leaveError } = await supabase.rpc('leave_pod', {
      p_pod_id: podId
    })

    if (leaveError) {
      console.error('Error leaving pod:', leaveError)
      return NextResponse.json({ error: leaveError.message }, { status: 500 })
    }

    return NextResponse.json(resData)
  } catch (err: any) {
    console.error('Error in DELETE /api/pods/[id]/join:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
