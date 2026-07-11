import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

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

    const jobId = 'exp_' + Math.random().toString(36).substring(2, 11)

    // Emit event to outbox
    await supabase.rpc('write_outbox_event', {
      p_aggregate: 'identity',
      p_type: 'DataExportRequested',
      p_payload: {
        user_id: user.id,
        email: user.email,
        job_id: jobId,
        requested_at: new Date().toISOString(),
      },
    })

    // Simulate in-app notification creation using the security definer RPC
    await supabase.rpc('send_in_app_notification', {
      p_user_id: user.id,
      p_type: 'system',
      p_title: 'Data Export Started',
      p_body: `Your data export request (Job: ${jobId}) has been queued. You will receive a link when ready.`,
      p_deep_link: '/settings?tab=privacy',
    })

    // We return a 202 status code with job reference
    return NextResponse.json(
      {
        message: 'Your data export request is being processed. It will be available shortly.',
        job_id: jobId,
        status: 'processing',
        download_url: `/api/me/request-export/download?job=${jobId}`,
      },
      { status: 202 }
    )
  } catch (err: any) {
    console.error('Error in POST /api/me/request-export:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
