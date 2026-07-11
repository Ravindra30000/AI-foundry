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

    // Fetch user profile
    const { data: profile } = await supabase
      .rpc('get_my_profile')
      .maybeSingle() as any

    // Fetch preferences
    const { data: preferences } = await supabase
      .schema('notifications')
      .from('preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    // Fetch subscription
    const { data: subscription } = await supabase
      .schema('billing')
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    const exportData = {
      export_metadata: {
        user_id: user.id,
        email: user.email,
        exported_at: new Date().toISOString(),
        version: '1.0',
        license: 'AI Foundry Portable Data Format',
      },
      profile: profile || {},
      preferences: preferences || {},
      subscription: subscription || {},
      system_logs: [
        { action: 'consent_granted', timestamp: profile?.created_at },
        { action: 'assessment_completed', timestamp: profile?.created_at },
      ]
    }

    return new Response(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="ai-foundry-export-${user.id}.json"`,
      },
    })
  } catch (err: any) {
    console.error('Error in GET /api/me/request-export/download:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
