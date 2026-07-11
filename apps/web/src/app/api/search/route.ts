import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

// Hardcoded master catalog challenges to search against
const MASTER_CHALLENGES = [
  {
    id: 'dev-1',
    track: 'dev',
    title: 'Structured Schema Extraction',
    description: 'Instruct LLMs to extract schema-compliant logs and validate outputs programmatically.',
    dimension: 'Foundations & Prompting',
    expected_delta: 0.15,
  },
  {
    id: 'dev-2',
    track: 'dev',
    title: 'Multi-Agent API Pipelines',
    description: 'Run scripts chaining API requests with local memory, retries, and structured RAG constraints.',
    dimension: 'Workflow & Automation',
    expected_delta: 0.20,
  },
  {
    id: 'dev-3',
    track: 'dev',
    title: 'Critical Code Audit & Safety Gates',
    description: 'Enforce input verification and audit generated code for vulnerabilities before deployment.',
    dimension: 'Judgment & Governance',
    expected_delta: 0.18,
  },
  {
    id: 'pm-1',
    track: 'pm',
    title: 'Spec Framing & PRD Validation',
    description: 'Structure system constraints and extract feature matrices from unstructured customer interviews.',
    dimension: 'Foundations & Prompting',
    expected_delta: 0.15,
  },
  {
    id: 'pm-2',
    track: 'pm',
    title: 'Automated Competitive Audit',
    description: 'Chain API calls to parse competitor logs and run structured alignment analysis.',
    dimension: 'Workflow & Automation',
    expected_delta: 0.20,
  },
  {
    id: 'pm-3',
    track: 'pm',
    title: 'Agentic Product Prioritization',
    description: 'Evaluate features using multi-criteria reasoning models under strict safety policies.',
    dimension: 'Judgment & Governance',
    expected_delta: 0.18,
  },
  {
    id: 'mkt-1',
    track: 'mkt',
    title: 'Copy Variation & Audience Alignment',
    description: 'Instruct models with exact customer personas and voice constraints to prevent generic output.',
    dimension: 'Foundations & Prompting',
    expected_delta: 0.15,
  },
  {
    id: 'mkt-2',
    track: 'mkt',
    title: 'High-Volume Campaign Pipeline',
    description: 'Run a batch API script to localize 50 ad copies and audit them automatically.',
    dimension: 'Workflow & Automation',
    expected_delta: 0.20,
  },
  {
    id: 'mkt-3',
    track: 'mkt',
    title: 'Governance & Output Compliance',
    description: 'Vet output copies against strict ethical and safety rules before public publishing.',
    dimension: 'Judgment & Governance',
    expected_delta: 0.18,
  },
]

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

    const { searchParams } = new URL(req.url)
    const q = (searchParams.get('q') || '').trim().toLowerCase()

    if (!q) {
      return NextResponse.json({
        challenges: [],
        customWorkflows: [],
        pods: [],
        posts: []
      })
    }

    // 1. Search static catalog challenges in memory
    const matchedCatalog = MASTER_CHALLENGES.filter(
      c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    )

    // 2. Search custom workflows (BYOW) via Supabase Client (RLS matches true)
    const { data: matchedCustom } = await supabase
      .from('custom_workflows')
      .select('*')
      .or(`title.ilike.%${q}%,description.ilike.%${q}%`)
      .limit(10)

    // 3. Search community pods
    const { data: matchedPods } = await supabase
      .from('pods')
      .select('*')
      .or(`name.ilike.%${q}%,description.ilike.%${q}%`)
      .limit(10)

    // 4. Search active pod posts (inheriting status='active' RLS gate automatically)
    const { data: matchedPosts } = await supabase
      .from('pod_posts')
      .select('*, pod:pods(name)')
      .or(`title.ilike.%${q}%,content.ilike.%${q}%`)
      .limit(10)

    return NextResponse.json({
      challenges: matchedCatalog || [],
      customWorkflows: matchedCustom || [],
      pods: matchedPods || [],
      posts: matchedPosts || []
    })
  } catch (err: any) {
    console.error('Error in GET /api/search:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
