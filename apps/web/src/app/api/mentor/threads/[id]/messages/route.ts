import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const SERVICE_SECRET = process.env.SERVICE_SECRET || 'super-secret-service-token-change-me'
const AI_GATEWAY_URL = process.env.AI_GATEWAY_URL || 'http://localhost:8001'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const text = body.text || body.content

    if (!text || !text.trim()) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 })
    }

    // Call AI Gateway streaming message endpoint
    const gatewayRes = await fetch(`${AI_GATEWAY_URL}/mentor/threads/${id}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SERVICE_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: user.id,
        text: text.trim(),
      }),
    })

    if (!gatewayRes.ok || !gatewayRes.body) {
      const errorText = await gatewayRes.text()
      console.error(`AI Gateway SSE failed for thread ${id}:`, errorText)
      return NextResponse.json({ error: 'Failed to process message with AI Mentor' }, { status: gatewayRes.status })
    }

    // Return the stream directly from the gateway
    return new Response(gatewayRes.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    })
  } catch (err: any) {
    console.error('Error in POST /api/mentor/threads/[id]/messages:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
