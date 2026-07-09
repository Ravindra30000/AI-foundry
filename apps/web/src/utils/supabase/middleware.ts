import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Use getUser() as it validates the JWT on the server
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isAuthRoute = path.startsWith('/login') || path.startsWith('/signup')
  const isOnboardingRoute = path.startsWith('/onboarding')
  const isProtectedRoute = path.startsWith('/today') || isOnboardingRoute

  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user) {
    // Use RPC — .schema('identity') SELECT fails silently when schema is not
    // in PostgREST db-schemas allowlist, causing step to always fall back to 'profession'.
    const { data: step_data } = await supabase.rpc('get_my_onboarding_step')
    const step: string = step_data || 'profession'

    if (step !== 'completed') {
      const targetOnboardingPath = `/onboarding/${step}`
      const shouldBypass =
        path.startsWith('/api/') ||
        path.startsWith('/_next/') ||
        path.startsWith('/auth/') ||
        path === targetOnboardingPath

      if (!shouldBypass) {
        const url = request.nextUrl.clone()
        url.pathname = targetOnboardingPath
        return NextResponse.redirect(url)
      }
    } else {
      if (isOnboardingRoute || isAuthRoute) {
        const url = request.nextUrl.clone()
        url.pathname = '/today'
        return NextResponse.redirect(url)
      }
    }
  }

  return response
}
