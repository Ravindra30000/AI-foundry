import { Logo } from '@foundry/ui'

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E]">
      {/* Minimal brand mark — no nav during onboarding */}
      <div className="px-8 pt-8 pb-0">
        <div className="flex items-center gap-2">
          <Logo size="sm" variant="light" className="w-6 h-6" />
          <span className="text-white text-sm font-bold tracking-tight">AI Foundry</span>
        </div>
      </div>

      {/* Page content */}
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  )
}
