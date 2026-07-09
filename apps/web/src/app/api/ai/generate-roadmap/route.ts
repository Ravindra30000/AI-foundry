import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const AI_GATEWAY_URL = process.env.AI_GATEWAY_URL || 'http://localhost:8001'
const SERVICE_SECRET = process.env.SERVICE_SECRET || 'super-secret-service-token-change-me'

export async function POST(req: NextRequest) {
  let weakestDimensionStr = 'Foundations'
  let previousScoreVal = 50
  let newScoreVal = 50
  let completedChallengeVal = 'Challenge Submission'

  try {
    const body = await req.json().catch(() => ({}))
    previousScoreVal = body.previousScore || 50
    newScoreVal = body.newScore || 50
    weakestDimensionStr = body.weakestDimension || 'Foundations'
    completedChallengeVal = body.completedChallenge || 'Challenge Submission'
  } catch (e) {
    console.warn('Failed to parse request body in generate-roadmap:', e)
  }

  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Call the Python AI Gateway
    const gatewayRes = await fetch(`${AI_GATEWAY_URL}/internal/ai/generate-roadmap`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_SECRET}`
      },
      body: JSON.stringify({
        user_id: user.id,
        previous_score: previousScoreVal,
        new_score: newScoreVal,
        weakest_dimension: weakestDimensionStr,
        completed_challenge: completedChallengeVal
      })
    })

    if (!gatewayRes.ok) {
      const errText = await gatewayRes.text()
      console.error('AI Gateway roadmap call failed:', errText)
      throw new Error(`AI Gateway error: ${errText}`)
    }

    const roadmapData = await gatewayRes.json()
    return NextResponse.json(roadmapData)

  } catch (err: any) {
    console.error('Error in POST /api/ai/generate-roadmap:', err)
    // Fallback roadmap format matching the UI expectations
    return NextResponse.json({
      rationale: "Observe and balance your capability dimensions to secure readiness growth.",
      steps: [
        { step: 1, action: "Refine prompt safety sanitization", dimension: weakestDimensionStr, why: "Target weakest link" },
        { step: 2, action: "Add structured JSON format parsing checks", dimension: "Foundations", why: "Build extraction safety" },
        { step: 3, action: "Engage the AI Mentor regarding optimization constraints", dimension: "Reflection & Habit", why: "Close the feedback loop" }
      ]
    })
  }
}
