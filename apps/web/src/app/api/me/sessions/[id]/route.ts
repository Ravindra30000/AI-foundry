import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    if (!id) {
      return NextResponse.json({ error: 'Session ID is required.' }, { status: 400 })
    }

    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: success, error: rpcError } = await supabase.rpc('revoke_session', {
      session_id: id,
    })

    if (rpcError) {
      console.error('Error revoking session:', rpcError)
      return NextResponse.json({ error: rpcError.message }, { status: 400 })
    }

    if (!success) {
      return NextResponse.json({ error: 'Session not found or not owned by you.' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Error in DELETE /api/me/sessions/[id]:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
