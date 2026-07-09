import Link from "next/link"
import { Card, Button } from "@foundry/ui"
import { Mail } from "lucide-react"

export default function VerifyEmailPage() {
  return (
    <div className="bg-[#F2EFE8] text-[#14161A] min-h-screen flex items-center justify-center p-4 md:p-8 font-sans antialiased">
      <main className="w-full max-w-[440px] flex flex-col gap-6">
        <Card className="bg-white border border-[#DBD5C7] rounded-[8px] p-8 md:p-10 flex flex-col gap-6 text-center">
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 bg-[#2B5FFF]/10 text-[#2B5FFF] flex items-center justify-center rounded-[8px]">
              <Mail className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Confirm Email</h1>
          </div>
          <p className="text-sm text-neutral-600">
            We sent a verification link to your email address. Please click the link in that email to confirm and activate your profile.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link href="/login">
              <Button className="w-full bg-[#E1562A] text-white border-[#E1562A] hover:bg-[#c8451c] font-semibold">
                Proceed to Log In
              </Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  )
}
