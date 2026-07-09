import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const timezone = req.headers.get('x-timezone') || 'UTC'

    // Complete the mission in DB and update the streak
    const { data, error } = await supabase.rpc('complete_mission', {
      p_mission_id: id,
      p_timezone: timezone,
    })

    if (error) {
      console.error('Error completing mission:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Get the next roadmap item via get_today_data RPC (learning schema not exposed)
    const { data: todayData } = await supabase
      .rpc('get_today_data', { p_timezone: timezone })

    const nextItem = todayData?.next_roadmap_item || null

    return NextResponse.json({
      data: {
        mission_id: id,
        streak: data.streak,
        next: nextItem ? { type: nextItem.type, id: nextItem.id } : null,
      },
    })
  } catch (err: any) {
    console.error('Error in POST /api/missions/[id]/complete:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
