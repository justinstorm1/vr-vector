import type { Metadata } from "next"

import { AuthCard } from "@/components/admin/auth-card"
import { SignInWithLink } from "@/components/admin/sign-in-with-link"

export const metadata: Metadata = { title: "Signing in" }

/** Landing page for the emailed sign-in link (/sign-in/link?code=…). */
export default async function SignInLinkPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string | string[] }>
}) {
  const { code } = await searchParams
  return (
    <AuthCard title="Signing in">
      <SignInWithLink code={typeof code === "string" ? code : null} />
    </AuthCard>
  )
}
