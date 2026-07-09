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

    const { id: projectId } = await params

    // Call public.complete_project(p_project_id) RPC
    const { data: resData, error: completeError } = await supabase.rpc('complete_project', {
      p_project_id: projectId
    })

    if (completeError) {
      console.error('Error completing project:', completeError)
      return NextResponse.json({ error: completeError.message }, { status: 500 })
    }

    return NextResponse.json(resData)
  } catch (err: any) {
    console.error('Error in POST /api/projects/[id]/complete:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
