import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const SERVICE_SECRET = process.env.SERVICE_SECRET || 'super-secret-service-token-change-me'
const AI_GATEWAY_URL = process.env.AI_GATEWAY_URL || 'http://localhost:8001'

export async function GET(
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

    // Fetch thread from AI Gateway
    const gatewayRes = await fetch(`${AI_GATEWAY_URL}/mentor/threads/${id}?user_id=${user.id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${SERVICE_SECRET}`,
      },
    })

    if (!gatewayRes.ok) {
      const errorText = await gatewayRes.text()
      console.error(`AI Gateway fetch thread ${id} failed:`, errorText)
      return NextResponse.json({ error: 'Failed to retrieve thread details' }, { status: gatewayRes.status })
    }

    const threadDetails = await gatewayRes.json()
    return NextResponse.json(threadDetails)
  } catch (err: any) {
    console.error('Error in GET /api/mentor/threads/[id]:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
