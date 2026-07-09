import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ handle: string; artifactId: string }> }
) {
  try {
    const supabase = await createClient()
    const { handle, artifactId } = await params

    if (!handle || !artifactId) {
      return NextResponse.json({ error: 'Handle and Artifact ID required' }, { status: 400 })
    }

    // Call public.verify_portfolio_artifact() RPC
    const { data: verifyData, error: verifyError } = await supabase.rpc('verify_portfolio_artifact', {
      p_handle: handle,
      p_artifact_id: artifactId
    })

    if (verifyError) {
      console.error('Error verifying artifact:', verifyError)
      return NextResponse.json({ error: verifyError.message }, { status: 500 })
    }

    if (!verifyData) {
      return NextResponse.json({ error: 'Verification failed. Artifact not found or not published on this portfolio.' }, { status: 404 })
    }

    return NextResponse.json(verifyData)
  } catch (err: any) {
    console.error('Error in GET /api/p/[handle]/verify/[artifactId]:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
