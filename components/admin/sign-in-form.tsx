"use client"

import { useSendEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react"
import { useId, useState } from "react"

import { api } from "@/convex/_generated/api"

import { buttonPrimary, field, label } from "./styles"

export function SignInForm() {
  const { sendMagicLink, pending } = useSendEmailMagicLink(api.auth)
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputId = useId()

  if (sent) {
    return (
      <div
        aria-live="polite"
        className="space-y-3 text-[0.9375rem] leading-relaxed text-text-secondary"
      >
        <p>
          If <span className="text-text-primary">{email}</span> is an admin
          address, a sign-in link is on its way.
        </p>
        <p>
          Open it in this browser within 10 minutes. Only the newest link works.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          Use a different email
        </button>
      </div>
    )
  }

  return (
    <form
      noValidate
      onSubmit={async (event) => {
        event.preventDefault()
        setError(null)
        const result = await sendMagicLink({ email: email.trim() })
        if (result.success) {
          setSent(true)
          return
        }
        switch (result.userError.error) {
          case "INVALID_EMAIL":
            setError("Enter a valid email address.")
            break
          case "RATE_LIMITED":
            setError(
              `Too many attempts. Try again in ${Math.ceil(result.userError.retryAfterMs / 60_000)} minutes.`
            )
            break
          default:
            console.error("Sign-in link failed:", result.userError)
            setError("Couldn't send the link. Try again.")
        }
      }}
    >
      <label htmlFor={inputId} className={label}>
        Email
      </label>
      <input
        id={inputId}
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={field}
      />
      <div aria-live="polite">
        {error && (
          <p id={`${inputId}-error`} className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={pending || !email.trim()}
        className={`${buttonPrimary} mt-5 w-full`}
      >
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  )
}
