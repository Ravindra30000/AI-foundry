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

    const { data: records } = await supabase
      .from('consent_records')
      .select('scope, granted')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    const consents = {
      telemetry: true,
      adaptation: true,
      graph: false,
    }

    if (records) {
      const seen = new Set<string>()
      for (const record of records) {
        if (!seen.has(record.scope)) {
          seen.add(record.scope)
          if (record.scope === 'telemetry') consents.telemetry = record.granted
          if (record.scope === 'adaptation') consents.adaptation = record.granted
          if (record.scope === 'graph') consents.graph = record.granted
        }
      }
    }

    return NextResponse.json(consents)
  } catch (err: any) {
    console.error('Error in GET /api/me/consent:', err)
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

    const body = await req.json()
    const { scope, version, granted } = body

    if (!scope || typeof scope !== 'string' || scope.trim().length === 0) {
      return NextResponse.json({ error: 'Scope is required.' }, { status: 400 })
    }
    if (version === undefined || typeof version !== 'number') {
      return NextResponse.json({ error: 'Version is required as a number.' }, { status: 400 })
    }
    if (granted === undefined || typeof granted !== 'boolean') {
      return NextResponse.json({ error: 'Granted status must be a boolean.' }, { status: 400 })
    }

    // Insert via SECURITY DEFINER RPC — bypasses PostgREST identity schema restriction
    const { data: record, error: insertError } = await supabase.rpc('insert_consent_record', {
      p_scope: scope.trim(),
      p_version: version,
      p_granted: granted,
    })

    if (insertError) {
      console.error('RPC insert_consent_record error:', insertError)
      return NextResponse.json({ error: insertError.message }, { status: 400 })
    }

    // Write ConsentGranted / ConsentRevoked event to outbox
    const eventType = granted ? 'ConsentGranted' : 'ConsentRevoked'
    await supabase.rpc('write_outbox_event', {
      p_aggregate: 'identity',
      p_type: eventType,
      p_payload: {
        user_id: user.id,
        scope: scope.trim(),
        version,
        granted,
        timestamp: new Date().toISOString(),
      },
    })

    return NextResponse.json({ success: true, record })
  } catch (err: any) {
    console.error('Error in POST /api/me/consent:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
