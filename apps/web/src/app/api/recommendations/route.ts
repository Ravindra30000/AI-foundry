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

    // 1. Fetch user's profile to get profession
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('profession')
      .eq('id', user.id)
      .maybeSingle()

    const profession = profile?.profession || 'dev'

    // 2. Fetch user's graph consent status
    const { data: consent, error: consentError } = await supabase
      .from('consent_records')
      .select('granted')
      .eq('user_id', user.id)
      .eq('scope', 'graph')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    const hasGraphConsent = consent?.granted === true

    // 3. If no consent, return fallback recommendations (assigned items in roadmap)
    if (!hasGraphConsent) {
      const { data: fallbackItems } = await supabase
        .from('roadmap_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'assigned')
        .order('sequence_order', { ascending: true })

      return NextResponse.json({
        consented: false,
        recommendations: fallbackItems || [],
        source: 'roadmap_fallback'
      })
    }

    // 4. If consented, find their last completed challenge
    const { data: lastCompleted } = await supabase
      .from('roadmap_items')
      .select('title')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!lastCompleted) {
      // Consented, but hasn't completed any challenges yet.
      // Return first assigned roadmap items.
      const { data: roadmapItems } = await supabase
        .from('roadmap_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'assigned')
        .order('sequence_order', { ascending: true })

      return NextResponse.json({
        consented: true,
        recommendations: roadmapItems || [],
        source: 'roadmap_initial'
      })
    }

    // 5. Query graph edges starting from this challenge
    const { data: edges } = await supabase
      .from('graph_edges')
      .select('to_challenge_id, count, average_delta')
      .eq('from_challenge_id', lastCompleted.title)
      .eq('profession', profession)
      .order('count', { ascending: false })
      .limit(3)

    if (!edges || edges.length === 0) {
      // Fallback if no matching transition edges exist yet in the graph for this challenge
      const { data: roadmapItems } = await supabase
        .from('roadmap_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'assigned')
        .order('sequence_order', { ascending: true })

      return NextResponse.json({
        consented: true,
        recommendations: roadmapItems || [],
        source: 'roadmap_no_edges'
      })
    }

    // Format graph recommendations
    const recommendations = edges.map(edge => ({
      title: edge.to_challenge_id,
      dimension: 'Recommended Path',
      expected_delta: Number(edge.average_delta),
      peer_completed_count: edge.count,
      rationale: `Completed by ${edge.count} peers in your track with an average score increase of +${Number(edge.average_delta).toFixed(2)}.`
    }))

    return NextResponse.json({
      consented: true,
      recommendations,
      source: 'workflow_graph',
      lastCompletedTitle: lastCompleted.title
    })
  } catch (err: any) {
    console.error('Error in GET /api/recommendations:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
