import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function POST(req: NextRequest) {
  try {
    // For local testing & simulation, we don't enforce strict Stripe crypto signature verify
    // but we can parse the webhook body to mimic production webhook state machine
    const body = await req.json()
    const { type, data } = body

    if (!type || !data || !data.object) {
      return NextResponse.json({ error: 'Malformed webhook payload.' }, { status: 400 })
    }

    const supabase = await createClient()

    // Process event
    if (type === 'invoice.paid') {
      const invoiceObj = data.object
      const userId = invoiceObj.metadata?.user_id
      const planId = invoiceObj.metadata?.plan_id

      if (!userId || !planId) {
        return NextResponse.json({ error: 'Missing userId or planId in metadata.' }, { status: 400 })
      }

      // Entitlements features configurations
      let features = {}
      if (planId === 'pro') {
        features = {
          byow_allowed: true,
          roadmap_regen_cooldown_hours: 24,
          unlimited_projects: false,
        }
      } else if (planId === 'pro_plus') {
        features = {
          byow_allowed: true,
          roadmap_regen_cooldown_hours: 0,
          unlimited_projects: true,
        }
      } else {
        features = {
          byow_allowed: false,
          roadmap_regen_cooldown_hours: 168,
          unlimited_projects: false,
        }
      }

      const periodStart = new Date().toISOString()
      const periodEnd = new Date()
      periodEnd.setMonth(periodEnd.getMonth() + 1)

      // 1. Update billing.subscriptions
      const { error: subErr } = await supabase
        .schema('billing')
        .from('subscriptions')
        .upsert({
          user_id: userId,
          stripe_customer_id: invoiceObj.customer || 'cus_mock',
          stripe_subscription_id: invoiceObj.subscription || 'sub_mock',
          plan_id: planId,
          status: 'active',
          current_period_start: periodStart,
          current_period_end: periodEnd.toISOString(),
          updated_at: new Date().toISOString(),
        })

      if (subErr) {
        console.error('Webhook: subscription update error:', subErr)
        return NextResponse.json({ error: subErr.message }, { status: 500 })
      }

      // 2. Update billing.entitlements
      const { error: entErr } = await supabase
        .schema('billing')
        .from('entitlements')
        .upsert({
          user_id: userId,
          plan_id: planId,
          features: features,
          updated_at: new Date().toISOString(),
        })

      if (entErr) {
        console.error('Webhook: entitlements update error:', entErr)
        return NextResponse.json({ error: entErr.message }, { status: 500 })
      }

      // 3. Log invoice in billing.invoices
      const { error: invErr } = await supabase
        .schema('billing')
        .from('invoices')
        .insert({
          user_id: userId,
          stripe_invoice_id: invoiceObj.id || 'inv_' + Math.random().toString(36).substring(2, 9),
          amount_due: invoiceObj.amount_due || 0,
          amount_paid: invoiceObj.amount_paid || 0,
          currency: invoiceObj.currency || 'usd',
          status: invoiceObj.status || 'paid',
          hosted_invoice_url: invoiceObj.hosted_invoice_url || null,
          invoice_pdf: invoiceObj.invoice_pdf || null,
        })

      if (invErr) {
        console.error('Webhook: invoice insert warning/error:', invErr)
        // Non-blocking warning (don't fail webhook if invoice log fails due to unique constraint, etc.)
      }

      // 4. Emit outbox events
      await supabase.rpc('write_outbox_event', {
        p_aggregate: 'billing',
        p_type: 'SubscriptionChanged',
        p_payload: {
          user_id: userId,
          plan_id: planId,
          stripe_subscription_id: invoiceObj.subscription,
          timestamp: new Date().toISOString(),
        },
      })

      await supabase.rpc('write_outbox_event', {
        p_aggregate: 'billing',
        p_type: 'EntitlementUpdated',
        p_payload: {
          user_id: userId,
          plan_id: planId,
          features: features,
          timestamp: new Date().toISOString(),
        },
      })

      // 5. Send success notification to user
      await supabase.rpc('send_in_app_notification', {
        p_user_id: userId,
        p_type: 'success',
        p_title: 'Upgrade Successful!',
        p_body: `Welcome to the ${planId.toUpperCase()} plan. Your new feature entitlements are active immediately.`,
        p_deep_link: '/settings?tab=billing',
      })
    }

    return NextResponse.json({ received: true })
  } catch (err: any) {
    console.error('Error in Stripe webhook handler:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
