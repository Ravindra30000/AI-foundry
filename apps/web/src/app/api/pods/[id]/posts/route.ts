import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(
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

    const { id: podId } = await params

    // Fetch posts in this pod.
    // Query pod_posts, joining profile and artifact.
    // We join profile via profiles table in the public/identity schema.
    const { data: posts, error: fetchError } = await supabase
      .from('pod_posts')
      .select(`
        *,
        profile:profiles(handle, display_name, profession, role_seniority),
        artifact:artifacts(*)
      `)
      .eq('pod_id', podId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    if (fetchError) {
      console.error('Error fetching pod posts:', fetchError)
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    return NextResponse.json(posts || [])
  } catch (err: any) {
    console.error('Error in GET /api/pods/[id]/posts:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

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

    const { id: podId } = await params
    const body = await req.json()
    const { title, content, artifactId, consentGranted } = body

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Post title is required.' }, { status: 400 })
    }
    if (!artifactId) {
      return NextResponse.json({ error: 'Post must be anchored to a valid artifact.' }, { status: 400 })
    }

    // Call public.create_pod_post RPC
    const { data: resData, error: postError } = await supabase.rpc('create_pod_post', {
      p_pod_id: podId,
      p_artifact_id: artifactId,
      p_title: title.trim(),
      p_content: content ? content.trim() : null,
      p_consent_granted: !!consentGranted
    })

    if (postError) {
      console.error('Error creating pod post:', postError)
      return NextResponse.json({ error: postError.message }, { status: 500 })
    }

    if (resData && resData.success === false) {
      if (resData.error === 'consent_required') {
        return NextResponse.json({
          error: {
            type: 'consent_required',
            status: 423,
            message: 'Re-consent is required to share a confidential artifact to a public feed.'
          }
        }, { status: 423 })
      }
      return NextResponse.json({ error: resData.error || 'Failed to create post.' }, { status: 400 })
    }

    return NextResponse.json({ success: true, post_id: resData.post_id })
  } catch (err: any) {
    console.error('Error in POST /api/pods/[id]/posts:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
