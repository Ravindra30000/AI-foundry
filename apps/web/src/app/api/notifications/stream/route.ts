import { NextRequest } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const responseHeaders = new Headers({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
  })

  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const stream = new ReadableStream({
      async start(controller) {
        let lastChecked = new Date().toISOString()

        const sendEvent = (data: any) => {
          controller.enqueue(`data: ${JSON.stringify(data)}\n\n`)
        }

        // Send initial connection verification ping
        sendEvent({ type: 'ping', timestamp: new Date().toISOString() })

        const interval = setInterval(async () => {
          try {
            const { data: newNotifs, error } = await supabase
              .schema('notifications')
              .from('notifications')
              .select('*')
              .eq('user_id', user.id)
              .gt('created_at', lastChecked)
              .order('created_at', { ascending: true })

            if (error) {
              console.error('SSE polling database error:', error)
              return
            }

            if (newNotifs && newNotifs.length > 0) {
              lastChecked = newNotifs[newNotifs.length - 1].created_at
              for (const notif of newNotifs) {
                sendEvent({ type: 'notification', data: notif })
              }
            } else {
              // Send keepalive heartbeat
              sendEvent({ type: 'heartbeat' })
            }
          } catch (err) {
            console.error('SSE interval loop error:', err)
          }
        }, 4000)

        // Clear resource handles when request is cancelled
        req.signal.addEventListener('abort', () => {
          clearInterval(interval)
          try {
            controller.close()
          } catch (e) {
            // Controller might already be closed
          }
        })
      }
    })

    return new Response(stream, { headers: responseHeaders })
  } catch (err: any) {
    console.error('Error in SSE Stream initialization:', err)
    return new Response('Internal Server Error', { status: 500 })
  }
}
