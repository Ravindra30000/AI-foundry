import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const SERVICE_SECRET = process.env.SERVICE_SECRET || 'super-secret-service-token-change-me'
const AI_GATEWAY_URL = process.env.AI_GATEWAY_URL || 'http://localhost:8001'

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

    // Query threads via public RPC (learning schema not exposed by PostgREST)
    const { data: threadsRaw, error: threadsError } = await supabase
      .rpc('get_my_mentor_threads')

    if (threadsError) {
      console.error('Error fetching mentor threads:', threadsError)
      return NextResponse.json({ error: threadsError.message }, { status: 400 })
    }

    const threads = Array.isArray(threadsRaw) ? threadsRaw : (threadsRaw ? Object.values(threadsRaw) : [])
    return NextResponse.json(threads)
  } catch (err: any) {
    console.error('Error in GET /api/mentor/threads:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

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

    const { title, artifact_id } = await req.json()
    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Try AI Gateway first; fall back to direct RPC if gateway is unreachable (local dev)
    try {
      const gatewayRes = await fetch(`${AI_GATEWAY_URL}/mentor/threads`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${SERVICE_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          title: title.trim(),
          artifact_id: artifact_id || null,
        }),
        signal: AbortSignal.timeout(4000), // 4s timeout
      })

      if (gatewayRes.ok) {
        const createdThread = await gatewayRes.json()
        return NextResponse.json(createdThread)
      }
      // Gateway returned an error – fall through to RPC fallback
      console.warn('AI Gateway thread creation returned non-OK, using RPC fallback')
    } catch (gatewayErr) {
      // Gateway unreachable (local dev without gateway running)
      console.warn('AI Gateway unreachable, using RPC fallback:', (gatewayErr as Error).message)
    }

    // RPC fallback — creates thread directly in DB
    const { data: thread, error: rpcErr } = await supabase.rpc('create_mentor_thread', {
      p_title: title.trim(),
      p_artifact_id: artifact_id || null,
    })
    if (rpcErr) {
      console.error('RPC create_mentor_thread failed:', rpcErr)
      return NextResponse.json({ error: rpcErr.message }, { status: 500 })
    }
    return NextResponse.json(thread)
  } catch (err: any) {
    console.error('Error in POST /api/mentor/threads:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
