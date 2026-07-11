"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Logo } from "@foundry/ui"

interface DocItem {
  name: string
  slug: string
}

interface DocGroup {
  title: string
  items: DocItem[]
}

const docGroups: DocGroup[] = [
  {
    title: "PRODUCT",
    items: [
      { name: "How it Works", slug: "how-it-works" },
      { name: "Capabilities", slug: "capabilities" },
      { name: "Pricing Model", slug: "pricing" },
      { name: "Challenge Catalog", slug: "catalog" },
    ],
  },
  {
    title: "METHODOLOGY",
    items: [
      { name: "Readiness Engine", slug: "readiness-engine" },
      { name: "Sandbox Isolation", slug: "sandbox" },
      { name: "Cryptographic Proof", slug: "verify" },
      { name: "DSAR & Sovereignty", slug: "gdpr" },
    ],
  },
  {
    title: "COMPLIANCE",
    items: [
      { name: "Privacy Policy", slug: "privacy" },
      { name: "Terms of Service", slug: "terms" },
      { name: "System Audit Log", slug: "audit-log" },
      { name: "Consent Ledger", slug: "consent-ledger" },
    ],
  },
]

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const activeSlug = pathname.split("/").pop() || "how-it-works"
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Force light (Paper) theme on document level when entering docs, restore on unmount
  useEffect(() => {
    const isLight = document.documentElement.classList.contains("light")
    if (!isLight) {
      document.documentElement.classList.add("light")
    }
    return () => {
      // Restore user theme from localStorage on exit
      const savedTheme = localStorage.getItem("theme")
      if (savedTheme !== "light") {
        document.documentElement.classList.remove("light")
      }
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#14161A] font-sans antialiased flex flex-col selection:bg-[#E1562A] selection:text-white">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E6E4DD] bg-[#F7F5F0]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 border border-[#E6E4DD]">
              <Logo />
            </div>
            <span className="font-mono text-sm font-bold tracking-wider uppercase group-hover:opacity-80 transition-opacity">
              AI Foundry
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EFECE6] border border-[#E6E4DD]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono text-[10px] font-bold text-[#555] tracking-wider uppercase">
                ENGINE STATE: ACTIVE
              </span>
            </div>

            <Link
              href="/signup"
              className="px-4 py-2 bg-[#14161A] text-[#F7F5F0] hover:bg-opacity-90 rounded-lg text-xs font-mono font-bold tracking-wider transition-all"
            >
              IGNITE_LOOP
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-[#EFECE6] rounded-lg transition-colors"
              aria-label="Toggle navigation menu"
            >
              <span className="material-symbols-outlined text-[20px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8 relative">
        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden w-full border border-[#E6E4DD] bg-[#F7F5F0] rounded-xl p-6 mb-4 flex flex-col gap-6 animate-in fade-in slide-in-from-top-4 duration-200">
            {docGroups.map((group) => (
              <div key={group.title} className="flex flex-col gap-2">
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#8A8880] uppercase">
                  {group.title}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {group.items.map((item) => {
                    const isActive = activeSlug === item.slug
                    return (
                      <Link
                        key={item.slug}
                        href={`/docs/${item.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`px-3 py-2 rounded-lg text-xs font-mono transition-all text-left ${
                          isActive
                            ? "bg-[#14161A] text-[#F7F5F0] font-bold border border-[#14161A]"
                            : "bg-[#EFECE6]/50 border border-[#E6E4DD] hover:bg-[#EFECE6] text-[#333]"
                        }`}
                      >
                        {item.name}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:block w-64 flex-shrink-0 self-start sticky top-24">
          <nav className="flex flex-col gap-8">
            {docGroups.map((group) => (
              <div key={group.title} className="flex flex-col gap-3">
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#8A8880] uppercase border-b border-[#E6E4DD] pb-1.5">
                  {group.title}
                </span>
                <ul className="flex flex-col gap-1">
                  {group.items.map((item) => {
                    const isActive = activeSlug === item.slug
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/docs/${item.slug}`}
                          className={`group flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                            isActive
                              ? "bg-[#14161A] text-[#F7F5F0] font-bold"
                              : "hover:bg-[#EFECE6] text-[#333] hover:text-[#14161A]"
                          }`}
                        >
                          <span>{item.name}</span>
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E1562A]" />
                          )}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Dynamic Content Panel */}
        <main className="flex-1 min-w-0 bg-[#F7F5F0] border border-[#E6E4DD] rounded-xl p-8 lg:p-12 shadow-sm">
          {children}
        </main>
      </div>

      {/* Minimalistic docs footer */}
      <footer className="mt-auto border-t border-[#E6E4DD] py-6 text-center text-[10px] font-mono text-[#8A8880] tracking-wider uppercase">
        © 2026 AI Foundry · CALIBRATED SECURE SYSTEM
      </footer>
    </div>
  )
}
