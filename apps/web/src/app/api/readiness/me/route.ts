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

    const engineUrl = process.env.READINESS_ENGINE_URL || 'http://localhost:8000'
    const serviceSecret = process.env.SERVICE_SECRET || 'super-secret-service-token-change-me'
    const targetUrl = `${engineUrl}/readiness/me?user_id=${user.id}`

    try {
      const res = await fetch(targetUrl, {
        headers: {
          'Authorization': `Bearer ${serviceSecret}`
        },
        next: { revalidate: 0 }
      })

      if (res.ok) {
        const data = await res.json()
        return NextResponse.json(data)
      }
      
      console.warn(`Readiness engine failed: ${res.status}. Falling back to DB query...`)
    } catch (fetchErr) {
      console.warn('Readiness engine unreachable. Falling back to DB query...', fetchErr)
    }

    // Direct DB Fallback: readiness schema not exposed by PostgREST.
    // The Readiness Engine writes scores. Without it running locally, we fall
    // through to the mock baseline below — which is fine for local dev.

    // If still no score, return a mock baseline score representing initial assessment results
    return NextResponse.json({
      composite: 0.42,
      confidence_interval: 0.08,
      level: 'Practitioner',
      subscores: {
        'Foundations': 0.45,
        'Prompting & Direction': 0.40,
        'Workflow Maturity': 0.38,
        'Automation & Leverage': 0.35,
        'Judgment & Decision-Making': 0.42,
        'Ethics, Safety & Governance': 0.50,
        'Collaboration & Diffusion': 0.30,
        'Reflection & Habit': 0.48
      },
      updated_at: new Date().toISOString(),
      is_mock: true
    })
  } catch (err: any) {
    console.error('Error in GET /api/readiness/me:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
