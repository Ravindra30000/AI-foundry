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

    let consentedArtifactIds: string[] = []
    try {
      const body = await req.json()
      consentedArtifactIds = body.consentedArtifactIds || []
    } catch (e) {
      // Empty body is okay if no confidential files
    }

    // Call public.publish_portfolio() RPC
    const { data: resData, error: pubError } = await supabase.rpc('publish_portfolio', {
      p_consented_artifacts: consentedArtifactIds
    })

    if (pubError) {
      console.error('Error publishing portfolio:', pubError)
      return NextResponse.json({ error: pubError.message }, { status: 500 })
    }

    if (resData && resData.success === false) {
      if (resData.error === 'confidential_locked') {
        return NextResponse.json({
          error: {
            type: 'confidential_locked',
            status: 423,
            title: 'A selected artifact is confidential',
            retryable: false
          }
        }, { status: 423 })
      }
      return NextResponse.json({ error: resData.error || 'Failed to publish' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Error in POST /api/portfolios/me/publish:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
