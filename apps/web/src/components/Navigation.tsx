'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/auth/actions'
import { Logo } from '@foundry/ui'

interface NavigationProps {
  handle?: string | null
}

export function Navigation({ handle }: NavigationProps) {
  const pathname = usePathname()
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    const saved = localStorage.getItem('theme') as 'dark' | 'light' || 'dark'
    setTheme(saved)
    if (saved === 'light') {
      document.documentElement.classList.add('light')
    } else {
      document.documentElement.classList.remove('light')
    }
  }, [])

  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    // 1. Initial fetch
    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/notifications?limit=50')
        if (res.ok) {
          const json = await res.json()
          const unreads = json.data.filter((n: any) => !n.read).length
          setUnreadCount(unreads)
        }
      } catch (e) {
        console.error('Failed to fetch unread notifications count', e)
      }
    }
    fetchUnread()

    // 2. SSE subscription
    let eventSource: EventSource | null = null
    try {
      eventSource = new EventSource('/api/notifications/stream')
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data)
          if (payload.type === 'notification') {
            setUnreadCount(prev => prev + 1)
          }
        } catch (e) {
          // ignore
        }
      }
    } catch (err) {
      console.error('SSE initialization in Navigation failed', err)
    }

    return () => {
      if (eventSource) {
        eventSource.close()
      }
    }
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('theme', next)
    if (next === 'light') {
      document.documentElement.classList.add('light')
    } else {
      document.documentElement.classList.remove('light')
    }
  }

  const links = [
    { name: 'TODAY', href: '/today' },
    { name: 'ROADMAP', href: '/roadmap' },
    { name: 'CATALOG', href: '/catalog' },
    { name: 'PROJECTS', href: '/projects' },
    { name: 'COMMUNITY', href: '/community' },
    { name: 'READINESS', href: '/readiness' },
    { name: 'MENTOR', href: '/mentor' },
    { name: 'PORTFOLIO', href: '/portfolio' },
  ]

  return (
    <header className="border-b border-border-primary bg-bg-panel px-6 py-4 flex items-center justify-between z-10 sticky top-0">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <Logo size="sm" variant={theme === 'light' ? 'light' : 'default'} className="w-6 h-6" />
          <span className="font-mono text-xs tracking-wider uppercase text-text-secondary font-bold font-mono">
            AI FOUNDRY
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href + '/')
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs font-mono tracking-wider transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#2B5FFF] font-bold border-b border-[#2B5FFF] pb-1'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {/* Mobile Navigation Links */}
        <nav className="flex md:hidden items-center gap-3 mr-2">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href + '/')
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[10px] font-mono tracking-wider transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#2B5FFF] font-bold'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.name}
              </Link>
            )
          })}
        </nav>

        {handle && (
          <span className="text-xs font-mono text-text-secondary hidden sm:inline">
            @{handle}
          </span>
        )}

        <Link
          href="/notifications"
          className="relative p-1.5 bg-bg-surface border border-border-primary text-text-primary hover:bg-bg-panel rounded-[6px] flex items-center justify-center transition-all cursor-pointer"
          title="Notification Center"
        >
          <span className="material-symbols-outlined text-[16px] block">notifications</span>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-sans font-bold">
              {unreadCount}
            </span>
          )}
        </Link>

        <Link
          href="/settings"
          className="p-1.5 bg-bg-surface border border-border-primary text-text-primary hover:bg-bg-panel rounded-[6px] flex items-center justify-center transition-all cursor-pointer mr-1"
          title="Account Settings"
        >
          <span className="material-symbols-outlined text-[16px] block">settings</span>
        </Link>

        <button
          onClick={toggleTheme}
          className="p-1.5 bg-bg-surface border border-border-primary text-text-primary hover:bg-bg-panel rounded-[6px] flex items-center justify-center transition-all cursor-pointer mr-1"
          title="Toggle Color Theme"
        >
          <span className="material-symbols-outlined text-[16px] block">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        <form action={logout}>
          <button
            type="submit"
            className="text-xs bg-bg-surface border border-border-primary text-text-primary rounded-[6px] px-3 py-1.5 hover:bg-bg-panel transition-all font-mono cursor-pointer"
          >
            LOG_OUT
          </button>
        </form>
      </div>
    </header>
  )
}
