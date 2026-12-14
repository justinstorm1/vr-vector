"use client"

import { useSignInWithEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react"
import Link from "next/link"
import { useEffect } from "react"

import { api } from "@/convex/_generated/api"

import { errorMessage } from "./styles"

export function SignInWithLink({ code }: { code: string | null }) {
  if (!code) {
    return (
      <Problem>This link is incomplete. Use the link from your email.</Problem>
    )
  }
  return <Exchange code={code} />
}

function Exchange({ code }: { code: string }) {
  const state = useSignInWithEmailMagicLink(api.auth, { emailCode: code })

  useEffect(() => {
    // A full navigation, so the server sees the new session cookies.
    if (state.status === "complete") window.location.replace("/admin")
  }, [state.status])

  if (state.status !== "error") {
    return (
      <p aria-live="polite" className="text-text-secondary">
        {state.status === "complete"
          ? "Signed in. Opening the admin…"
          : "Checking your link…"}
      </p>
    )
  }

  switch (state.userError.error) {
    case "MISSING_SECRET":
      return (
        <Problem>
          This link only works in the browser where you asked for it, and only
          once.
        </Problem>
      )
    case "INVALID_CHALLENGE":
      return <Problem>This link has expired or was already used.</Problem>
    case "INCORRECT_CODE":
      return (
        <Problem>
          This isn&apos;t the newest link. Open the latest email.
        </Problem>
      )
    default:
      return <Problem>{errorMessage(state.userError.cause)}</Problem>
  }
}

function Problem({ children }: { children: React.ReactNode }) {
  return (
    <div aria-live="polite" className="space-y-4">
      <p className="leading-relaxed text-danger">{children}</p>
      <Link
        href="/sign-in"
        className="text-sm text-primary underline-offset-4 hover:underline"
      >
        Request a new link
      </Link>
    </div>
  )
}
