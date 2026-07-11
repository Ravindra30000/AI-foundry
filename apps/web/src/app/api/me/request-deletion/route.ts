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

    const body = await req.json()
    const { action } = body

    if (action !== 'schedule' && action !== 'cancel') {
      return NextResponse.json({ error: 'Invalid action. Must be "schedule" or "cancel".' }, { status: 400 })
    }

    let deletionScheduledAt: string | null = null
    let eventType = 'AccountDeletionCancelled'

    if (action === 'schedule') {
      const targetDate = new Date()
      targetDate.setDate(targetDate.getDate() + 30)
      deletionScheduledAt = targetDate.toISOString()
      eventType = 'AccountDeletionScheduled'
    }

    // Update in identity schema
    const { data: profile, error: updateError } = await supabase
      .schema('identity')
      .from('profiles')
      .update({ deletion_scheduled_at: deletionScheduledAt })
      .eq('id', user.id)
      .select()
      .maybeSingle()

    if (updateError) {
      console.error('Error updating deletion schedule:', updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Write outbox event
    await supabase.rpc('write_outbox_event', {
      p_aggregate: 'identity',
      p_type: eventType,
      p_payload: {
        user_id: user.id,
        deletion_scheduled_at: deletionScheduledAt,
        timestamp: new Date().toISOString(),
      },
    })

    if (action === 'schedule') {
      // Send warning notification
      await supabase.rpc('send_in_app_notification', {
        p_user_id: user.id,
        p_type: 'warning',
        p_title: 'Account Deletion Scheduled',
        p_body: `Your account deletion is scheduled for ${new Date(deletionScheduledAt!).toLocaleDateString()}. You have 30 days to cancel this request.`,
        p_deep_link: '/settings?tab=privacy',
      })
    } else {
      // Send confirmation notification
      await supabase.rpc('send_in_app_notification', {
        p_user_id: user.id,
        p_type: 'system',
        p_title: 'Account Deletion Cancelled',
        p_body: 'Your account deletion request has been successfully cancelled.',
        p_deep_link: '/settings?tab=privacy',
      })
    }

    return NextResponse.json({
      success: true,
      action,
      deletion_scheduled_at: deletionScheduledAt,
    })
  } catch (err: any) {
    console.error('Error in POST /api/me/request-deletion:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
