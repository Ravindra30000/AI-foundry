import { NextRequest, NextResponse } from 'next/server'
import { evaluateAuthz, AuthzRequest } from '@foundry/auth-lib'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization')
    const token = authHeader?.split(' ')[1]
    const secret = process.env.INTERNAL_SERVICE_SECRET || 'dev-service-secret'

    if (token !== secret) {
      return NextResponse.json({ error: 'Unauthorized service request.' }, { status: 401 })
    }

    const body: AuthzRequest = await req.json()
    if (!body || !body.actor || !body.verb || !body.object) {
      return NextResponse.json({ error: 'Invalid request body. actor, verb, and object are required.' }, { status: 400 })
    }

    // Create a Supabase client to query schemas (e.g. consent_records)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const result = await evaluateAuthz(body, supabase)

    return NextResponse.json(result)
  } catch (err: any) {
    console.error('Error in PDP route:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
