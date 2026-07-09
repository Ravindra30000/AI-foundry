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
    const { profession } = body

    if (!profession || typeof profession !== 'string' || profession.trim().length === 0) {
      return NextResponse.json({ error: 'Profession is required.' }, { status: 400 })
    }

    // Update profession via PATCH /me (uses public.update_my_profile RPC under the hood)
    // identity.profiles is not directly exposed — use public.update_my_profile RPC
    const { data: updatedProfile, error: updateError } = await supabase
      .rpc('update_my_profile', {
        p_profession: profession.trim()
      })

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 })
    }

    // Write ProfessionChanged event to outbox via public RPC
    const { error: outboxError } = await supabase
      .rpc('write_outbox_event', {
        p_aggregate: 'identity',
        p_type: 'ProfessionChanged',
        p_payload: {
          user_id: user.id,
          profession: profession.trim(),
          changed_at: new Date().toISOString()
        }
      })

    if (outboxError) {
      console.error('Failed to write ProfessionChanged to outbox:', outboxError)
    }

    return NextResponse.json({
      success: true,
      profile: updatedProfile
    })
  } catch (err: any) {
    console.error('Error in POST /api/me/change-profession:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
