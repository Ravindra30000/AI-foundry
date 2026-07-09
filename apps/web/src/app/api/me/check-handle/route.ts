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
    const handle = searchParams.get('handle')

    if (!handle || typeof handle !== 'string') {
      return NextResponse.json({ available: false, error: 'Handle parameter is required.' }, { status: 400 })
    }

    const trimmedHandle = handle.trim().toLowerCase()

    if (trimmedHandle.length < 3) {
      return NextResponse.json({ available: false, error: 'Handle must be at least 3 characters.' })
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(trimmedHandle)) {
      return NextResponse.json({ available: false, error: 'Only alphanumeric characters, underscores, and hyphens.' })
    }

    // Check via SECURITY DEFINER RPC — avoids PostgREST schema restriction
    const { data: available, error } = await supabase.rpc('check_handle_available', {
      p_handle: trimmedHandle,
    })

    if (error) {
      console.error('RPC check_handle_available error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ available: available === true })
  } catch (err: any) {
    console.error('Error in GET /api/me/check-handle:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
