import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import LandingClient from "./LandingClient"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "AI Foundry — Prove Your AI Readiness With Real Work",
  description: "Ditch multiple-choice certifications. AI Foundry is an operating system for learning and applying AI. Complete real-world work challenges and get measured by the Bayesian Readiness Engine.",
  openGraph: {
    title: "AI Foundry — Prove Your AI Readiness With Real Work",
    description: "Dynamic sandbox challenges and Bayesian skill calibration for modern professionals.",
    url: "https://aifoundry.com",
    siteName: "AI Foundry",
    images: [
      {
        url: "/assets/landing/og-card.png",
        width: 1200,
        height: 630,
        alt: "AI Foundry wordmark on a warm Paper background with a single Ember orange spark pixel",
      },
    ],
    locale: "en_US",
    type: "website",
  },
}

export default async function Home() {
  const supabase = await createClient()

  // Use getUser() as it validates the JWT on the server
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    // Check onboarding progress
    const { data: step_data } = await supabase.rpc("get_my_onboarding_step")
    const step: string = step_data || "profession"

    if (step === "completed") {
      redirect("/today")
    } else {
      redirect(`/onboarding/${step}`)
    }
  }

  return <LandingClient />
}
