"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useActionState, useEffect } from "react"
import { signup } from "@/app/auth/actions"
import { Button, Input, Card, Logo } from "@foundry/ui"
import { ShieldAlert, Info } from "lucide-react"

export default function SignupPage() {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(signup, null)

  // Redirect to verify-email on successful signup
  useEffect(() => {
    if (state?.success) {
      router.push("/verify-email")
    }
  }, [state, router])

  return (
    <div className="bg-[#F2EFE8] text-[#14161A] min-h-screen flex items-center justify-center p-4 md:p-8 font-sans antialiased">
      <main className="w-full max-w-[440px] flex flex-col gap-6">
        
        {/* Main signup card */}
        <Card className="bg-white border border-[#DBD5C7] rounded-[8px] p-8 md:p-10 flex flex-col gap-6">
          
          {/* Logo and Header */}
          <div className="flex flex-col items-center justify-center gap-3">
            <Logo size="md" />
            <h1 className="text-2xl font-bold tracking-tight text-center font-sans">
              AI FOUNDRY
            </h1>
          </div>

          {/* Error Banner */}
          {state?.error && (
            <div className="bg-red-50 text-red-800 border border-red-200 p-3 rounded-[8px] flex gap-2 items-start text-sm" role="alert">
              <ShieldAlert className="w-5 h-5 shrink-0 text-red-600" />
              <p>{state.error}</p>
            </div>
          )}

          {/* Social Logins */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => alert("OAuth configuration will be completed in production.")}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white border border-[#DBD5C7] text-[#14161A] font-medium text-sm rounded-[8px] hover:bg-neutral-50 transition-colors focus:ring-2 focus:ring-[#2B5FFF] focus:outline-none cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
              </svg>
              Continue with Google
            </button>
            <button
              type="button"
              onClick={() => alert("OAuth configuration will be completed in production.")}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white border border-[#DBD5C7] text-[#14161A] font-medium text-sm rounded-[8px] hover:bg-neutral-50 transition-colors focus:ring-2 focus:ring-[#2B5FFF] focus:outline-none cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"></path>
              </svg>
              Continue with GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#DBD5C7]"></div>
            <span className="flex-shrink-0 mx-4 text-neutral-500 text-xs font-mono tracking-widest uppercase">
              or
            </span>
            <div className="flex-grow border-t border-[#DBD5C7]"></div>
          </div>

          {/* Signup Form */}
          <form action={formAction} className="flex flex-col gap-4">
            
            {/* Account Credentials */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-700 uppercase font-mono tracking-wider" htmlFor="email">
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="alex@example.com"
                className="focus:ring-[#2B5FFF]"
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-neutral-700 uppercase font-mono tracking-wider" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="focus:ring-[#2B5FFF]"
              />
              <span className="text-[10px] text-neutral-500 font-mono">MUST BE AT LEAST 8 CHARACTERS</span>
            </div>

            {/* Profile Metadata */}
            <div className="border-t border-[#DBD5C7]/50 pt-4 mt-1 flex flex-col gap-4">
              <h2 className="text-xs font-bold text-[#14161A] tracking-wider uppercase font-mono">
                Profile Setup
              </h2>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-neutral-700 uppercase font-mono tracking-wider" htmlFor="handle">
                  User Handle
                </label>
                <Input
                  id="handle"
                  name="handle"
                  type="text"
                  required
                  placeholder="alex_dev"
                  className="focus:ring-[#2B5FFF]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-neutral-700 uppercase font-mono tracking-wider" htmlFor="displayName">
                  Display Name
                </label>
                <Input
                  id="displayName"
                  name="displayName"
                  type="text"
                  required
                  placeholder="Alex Rivers"
                  className="focus:ring-[#2B5FFF]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-neutral-700 uppercase font-mono tracking-wider" htmlFor="profession">
                  Profession / Role
                </label>
                <select
                  id="profession"
                  name="profession"
                  required
                  className="flex w-full bg-white text-sm font-sans px-3 py-2 border border-solid border-[#14161A]/20 rounded-[8px] focus:outline-none focus:border-[#2B5FFF] focus:ring-1 focus:ring-[#2B5FFF] text-[#14161A] h-10"
                >
                  <option value="Product Manager">Product Manager</option>
                  <option value="Software Engineer">Software Engineer</option>
                  <option value="Designer">Designer</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Other Professional">Other Professional</option>
                </select>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-[#E1562A] text-white border-[#E1562A] hover:bg-[#c8451c] mt-4 font-semibold"
            >
              {isPending ? "Creating account..." : "Create account"}
            </Button>
          </form>

          {/* Login redirection */}
          <div className="text-center">
            <p className="text-sm text-neutral-600">
              Already have an account?{" "}
              <Link href="/login" className="text-[#2B5FFF] font-semibold hover:underline">
                Log in
              </Link>
            </p>
          </div>

        </Card>

        {/* Footer */}
        <div className="text-center px-4">
          <p className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider">
            By signing up, you agree to our Terms of Service & Privacy Policy.
          </p>
        </div>

      </main>
    </div>
  )
}
