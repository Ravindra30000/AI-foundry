'use client'

import { useEffect, useState, use } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function CheckoutSimulator() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const plan = searchParams.get('plan') || 'pro'

  const [userId, setUserId] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/me')
        if (res.ok) {
          const json = await res.json()
          setUserId(json.id)
          setEmail(json.email)
        } else {
          setError('Failed to fetch user session. Please log in.')
        }
      } catch (e: any) {
        setError(e.message || 'Failed to authenticate session.')
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [])

  const handleSimulatePayment = async (status: 'paid' | 'cancelled') => {
    if (status === 'cancelled') {
      router.push('/settings?tab=billing&checkout=cancelled')
      return
    }

    if (!userId) {
      setError('User session not found.')
      return
    }

    setSubmitting(true)
    try {
      const amount = plan === 'pro_plus' ? 7900 : 2900
      const invoiceId = 'inv_' + Math.random().toString(36).substring(2, 9)
      const subId = 'sub_' + Math.random().toString(36).substring(2, 9)
      const cusId = 'cus_' + Math.random().toString(36).substring(2, 9)

      // Post payload to our webhook simulator
      const response = await fetch('/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'invoice.paid',
          data: {
            object: {
              id: invoiceId,
              customer: cusId,
              subscription: subId,
              amount_due: amount,
              amount_paid: amount,
              currency: 'usd',
              status: 'paid',
              hosted_invoice_url: `https://stripe.com/invoice/${invoiceId}`,
              invoice_pdf: `https://stripe.com/pdf/${invoiceId}`,
              metadata: {
                user_id: userId,
                plan_id: plan,
              },
            },
          },
        }),
      })

      if (response.ok) {
        router.push('/settings?tab=billing&checkout=success')
      } else {
        const errJson = await response.json()
        setError(errJson.error || 'Failed to process checkout webhook.')
      }
    } catch (e: any) {
      setError(e.message || 'Payment simulation failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const planName = plan === 'pro_plus' ? 'PRO_PLUS' : 'PRO'
  const planCost = plan === 'pro_plus' ? '$79.00' : '$29.00'

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0E12] text-text-primary flex items-center justify-center font-mono">
        <div className="text-center">
          <span className="animate-spin material-symbols-outlined text-[#2B5FFF] text-[32px] block mb-4">
            progress_activity
          </span>
          <p className="text-xs text-text-secondary">CONNECTING_SECURE_PAYMENT_GATEWAY...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0D0E12] text-text-primary flex items-center justify-center font-mono px-6">
      <div className="max-w-md w-full border border-border-primary rounded-[8px] bg-bg-panel p-8 shadow-lg">
        <div className="text-center mb-8 border-b border-border-primary pb-6">
          <span className="material-symbols-outlined text-[#2B5FFF] text-[40px] mb-2 block">
            payment
          </span>
          <h1 className="text-lg font-bold tracking-wider">STRIPE_CHECKOUT_SIMULATOR</h1>
          <p className="text-[10px] text-text-secondary mt-1">
            Secure Payment Gateway for AI Foundry
          </p>
        </div>

        {error && (
          <div className="border border-red-500/20 bg-red-500/5 text-red-500 rounded-[6px] p-3 text-xs mb-6 text-center">
            {error}
          </div>
        )}

        <div className="border border-border-primary bg-bg-surface rounded-[6px] p-4 mb-6">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-text-secondary">ACCOUNT</span>
            <span className="font-bold">{email}</span>
          </div>
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-text-secondary">UPGRADE_TO</span>
            <span className="font-bold text-[#2B5FFF]">{planName}</span>
          </div>
          <div className="flex justify-between items-center text-xs pt-2 border-t border-border-primary/50 font-bold">
            <span>TOTAL_DUE</span>
            <span className="text-[#FF5C00]">{planCost} / month</span>
          </div>
        </div>

        <p className="text-[10px] text-text-secondary text-center mb-8 leading-normal">
          This is a simulated sandbox checkouts flow. Card detail handling complies with PCI-DSS by never touching database stores. Payments are processed asynchronously.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => handleSimulatePayment('paid')}
            disabled={submitting}
            className="w-full bg-[#2B5FFF] text-white hover:bg-opacity-95 text-xs py-3 rounded-[6px] font-bold tracking-wider cursor-pointer transition-all disabled:opacity-50"
          >
            {submitting ? 'PROCESSING_PAYMENT...' : 'SIMULATE_SUCCESSFUL_PAYMENT'}
          </button>
          <button
            onClick={() => handleSimulatePayment('cancelled')}
            disabled={submitting}
            className="w-full border border-border-primary hover:bg-bg-surface text-xs py-3 rounded-[6px] font-bold tracking-wider cursor-pointer transition-all disabled:opacity-50"
          >
            CANCEL_PAYMENT
          </button>
        </div>
      </div>
    </div>
  )
}

import { Suspense } from 'react'

export default function CheckoutSimulatorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0D0E12] text-text-primary flex items-center justify-center font-mono">
        <div className="text-center">
          <p className="text-xs text-text-secondary">LOADING_CHECKOUT_GATEWAY...</p>
        </div>
      </div>
    }>
      <CheckoutSimulator />
    </Suspense>
  )
}
