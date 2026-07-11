'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Notification {
  id: string
  type: string
  title: string
  body: string
  deep_link: string
  read: boolean
  created_at: string
}

export function NotificationsClient() {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [cursor, setCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [markingAll, setMarkingAll] = useState(false)

  const fetchNotifications = async (currentCursor: string | null = null, append = false) => {
    try {
      const url = `/api/notifications?limit=15${currentCursor ? `&cursor=${encodeURIComponent(currentCursor)}` : ''}`
      const res = await fetch(url)
      if (res.ok) {
        const json = await res.json()
        if (append) {
          setNotifications((prev) => [...prev, ...json.data])
        } else {
          setNotifications(json.data)
        }
        setCursor(json.next_cursor)
        setHasMore(!!json.next_cursor)
      }
    } catch (e) {
      console.error('Error fetching notifications:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()

    // Real-time SSE listener
    let eventSource: EventSource | null = null
    try {
      eventSource = new EventSource('/api/notifications/stream')
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data)
          if (payload.type === 'notification') {
            const newNotif = payload.data as Notification
            setNotifications((prev) => {
              // Avoid duplicates
              if (prev.some((n) => n.id === newNotif.id)) return prev
              return [newNotif, ...prev]
            })
          }
        } catch (e) {
          // ignore parsing error
        }
      }
    } catch (err) {
      console.error('SSE connection failed:', err)
    }

    return () => {
      if (eventSource) {
        eventSource.close()
      }
    }
  }, [])

  const markAsRead = async (id: string) => {
    try {
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      )
      await fetch(`/api/notifications/${id}/read`, { method: 'POST' })
      // Refresh count on nav header if needed
      router.refresh()
    } catch (e) {
      console.error('Failed to mark read', e)
    }
  }

  const handleMarkAllRead = async () => {
    setMarkingAll(true)
    try {
      const unreads = notifications.filter((n) => !n.read)
      await Promise.all(
        unreads.map((n) => fetch(`/api/notifications/${n.id}/read`, { method: 'POST' }))
      )
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      router.refresh()
    } catch (e) {
      console.error('Error marking all as read', e)
    } finally {
      setMarkingAll(false)
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <span className="material-symbols-outlined text-green-500 text-[20px]">check_circle</span>
      case 'warning':
        return <span className="material-symbols-outlined text-[#FF5C00] text-[20px]">warning</span>
      case 'error':
        return <span className="material-symbols-outlined text-red-500 text-[20px]">error</span>
      default:
        return <span className="material-symbols-outlined text-[#2B5FFF] text-[20px]">notifications</span>
    }
  }

  const formatTime = (isoString: string) => {
    const d = new Date(isoString)
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-wider">NOTIFICATION_CENTER</h1>
          <p className="text-xs text-text-secondary font-mono mt-1">
            Realtime updates and actionable alerts.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/settings?tab=notifications"
            className="text-xs border border-border-primary rounded-[8px] px-3 py-2 hover:bg-bg-panel transition-all font-mono"
          >
            PREFERENCES
          </Link>
          {notifications.some((n) => !n.read) && (
            <button
              onClick={handleMarkAllRead}
              disabled={markingAll}
              className="text-xs bg-[#2B5FFF] text-white rounded-[8px] px-3 py-2 hover:bg-opacity-90 transition-all font-mono font-bold cursor-pointer disabled:opacity-50"
            >
              {markingAll ? 'MARKING...' : 'MARK_ALL_READ'}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="border border-border-primary rounded-[8px] bg-bg-panel p-12 text-center">
          <span className="animate-spin material-symbols-outlined text-[#2B5FFF] text-[32px] block mx-auto mb-4">
            progress_activity
          </span>
          <span className="text-xs font-mono text-text-secondary">LOADING_NOTIFICATIONS...</span>
        </div>
      ) : notifications.length === 0 ? (
        <div className="border border-border-primary rounded-[8px] bg-bg-panel p-16 text-center">
          <span className="material-symbols-outlined text-text-secondary text-[48px] block mb-4">
            notifications_off
          </span>
          <h3 className="text-sm font-bold font-mono tracking-wider mb-1">INBOX_EMPTY</h3>
          <p className="text-xs text-text-secondary font-mono max-w-sm mx-auto">
            You don't have any notifications at the moment. System events will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`border rounded-[8px] p-4 flex gap-4 transition-all relative ${
                notif.read
                  ? 'border-border-primary bg-bg-panel opacity-75'
                  : 'border-[#2B5FFF]/40 bg-bg-panel shadow-sm shadow-[#2B5FFF]/5'
              }`}
            >
              {!notif.read && (
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FF5C00] block animate-pulse" title="Unread" />
                  <button
                    onClick={() => markAsRead(notif.id)}
                    className="text-[10px] font-mono text-[#2B5FFF] hover:underline cursor-pointer"
                  >
                    MARK_READ
                  </button>
                </div>
              )}

              <div className="mt-1 flex-shrink-0">{getIcon(notif.type)}</div>

              <div className="flex-1 pr-16">
                <div className="flex items-baseline gap-2 mb-1">
                  <h4 className="font-bold text-sm tracking-wider font-mono text-text-primary">
                    {notif.title}
                  </h4>
                  <span className="text-[10px] text-text-secondary font-mono">
                    {formatTime(notif.created_at)}
                  </span>
                </div>
                <p className="text-xs text-text-secondary font-mono leading-relaxed mb-3">
                  {notif.body}
                </p>
                {notif.deep_link && (
                  <Link
                    href={notif.deep_link}
                    onClick={() => {
                      if (!notif.read) markAsRead(notif.id)
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#2B5FFF] hover:text-[#1a4bcf] font-mono font-bold transition-all"
                  >
                    TAKE_ACTION
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </Link>
                )}
              </div>
            </div>
          ))}

          {hasMore && (
            <button
              onClick={() => fetchNotifications(cursor, true)}
              className="w-full text-center py-3 border border-dashed border-border-primary rounded-[8px] hover:bg-bg-panel transition-all text-xs font-mono text-text-secondary cursor-pointer block mt-4"
            >
              LOAD_MORE_NOTIFICATIONS
            </button>
          )}
        </div>
      )}
    </div>
  )
}
