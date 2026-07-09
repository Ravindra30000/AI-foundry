"use client"

import * as React from "react"
import Link from "next/link"
import { Card, Button, Input } from "@foundry/ui"
import { KeyRound } from "lucide-react"

export default function ResetPasswordPage() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert("In production, this will trigger the Supabase Auth password reset flow.")
  }

  return (
    <div className="bg-[#F2EFE8] text-[#14161A] min-h-screen flex items-center justify-center p-4 md:p-8 font-sans antialiased">
      <main className="w-full max-w-[440px] flex flex-col gap-6">
        <Card className="bg-white border border-[#DBD5C7] rounded-[8px] p-8 md:p-10 flex flex-col gap-6">
          
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 bg-[#2B5FFF]/10 text-[#2B5FFF] flex items-center justify-center rounded-[8px]">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-center">Reset Password</h1>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-700 uppercase font-mono tracking-wider" htmlFor="email">
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="focus:ring-[#2B5FFF]"
              />
            </div>
            <Button type="submit" className="w-full bg-[#E1562A] text-white border-[#E1562A] hover:bg-[#c8451c] font-semibold">
              Send Reset Link
            </Button>
          </form>

          <div className="text-center">
            <Link href="/login" className="text-sm text-[#2B5FFF] font-semibold hover:underline">
              Back to Log In
            </Link>
          </div>

        </Card>
      </main>
    </div>
  )
}
