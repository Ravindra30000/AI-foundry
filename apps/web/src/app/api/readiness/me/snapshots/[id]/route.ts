import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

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

    const engineUrl = process.env.READINESS_ENGINE_URL || 'http://localhost:8000'
    const serviceSecret = process.env.SERVICE_SECRET || 'super-secret-service-token-change-me'

    const targetUrl = `${engineUrl}/readiness/me/snapshots/${id}?user_id=${user.id}`

    const res = await fetch(targetUrl, {
      headers: {
        'Authorization': `Bearer ${serviceSecret}`
      },
      next: { revalidate: 0 }
    })

    if (!res.ok) {
      const errorText = await res.text()
      console.error(`Readiness engine error: ${res.status} - ${errorText}`)
      return NextResponse.json(
        { error: 'Failed to retrieve snapshot from engine' },
        { status: res.status }
      )
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (err: any) {
    console.error('Error in GET /api/readiness/me/snapshots/[id]:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
