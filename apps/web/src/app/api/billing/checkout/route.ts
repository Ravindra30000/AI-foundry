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
    const { planId } = body

    if (planId !== 'pro' && planId !== 'pro_plus') {
      return NextResponse.json({ error: 'Invalid plan ID specified.' }, { status: 400 })
    }

    // Generate a checkout redirect URL targeting our simulator page
    const checkoutUrl = `/billing/checkout-simulator?plan=${planId}`

    return NextResponse.json({ checkoutUrl })
  } catch (err: any) {
    console.error('Error in POST /api/billing/checkout:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
