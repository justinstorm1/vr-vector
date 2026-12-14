import type { Metadata } from "next"

import { AuthCard } from "@/components/admin/auth-card"
import { SignInForm } from "@/components/admin/sign-in-form"

export const metadata: Metadata = { title: "Sign in" }

export default function SignInPage() {
  return (
    <AuthCard title="Admin sign in">
      <SignInForm />
    </AuthCard>
  )
}
