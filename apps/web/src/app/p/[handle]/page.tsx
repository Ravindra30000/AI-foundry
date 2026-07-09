import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { PublicPortfolioClient } from './PublicPortfolioClient'

export default async function PublicPortfolioPage({
  params
}: {
  params: Promise<{ handle: string }>
}) {
  const supabase = await createClient()
  const { handle } = await params

  // Execute public.get_public_portfolio_data RPC directly
  const { data, error } = await supabase.rpc('get_public_portfolio_data', {
    p_handle: handle
  })

  if (error || !data) {
    notFound()
  }

  return <PublicPortfolioClient initialData={data} />
}
