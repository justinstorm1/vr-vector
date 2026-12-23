"use client"

import { Check, CircleAlert } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"

import { cx } from "@/lib/cx"

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "limited"; seconds: number }
  | { kind: "invalid"; message: string }
  | { kind: "error"; message: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const MESSAGES = {
  empty: "Please enter your email address.",
  invalid: "Please enter a valid email address, like name@example.com.",
  not_configured:
    "Newsletter signups are not open yet, so your address was not saved. Please check back soon.",
  provider_error:
    "Something went wrong on our end and your address was not saved. Please try again in a moment.",
  network: "We couldn't reach the server. Check your connection and try again.",
  success:
    "Almost done. Check your inbox for an email from VR Vector and confirm your address to start receiving articles.",
} as const

export function NewsletterForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" })
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const messageId = useId()

  useEffect(() => {
    if (status.kind !== "limited") return
    const timer = setTimeout(
      () => setStatus({ kind: "idle" }),
      status.seconds * 1000
    )
    return () => clearTimeout(timer)
  }, [status])

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status.kind === "submitting" || status.kind === "limited") return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const email = String(form.get("email") ?? "").trim()
    const company = String(form.get("company") ?? "")

    if (!email || !EMAIL_PATTERN.test(email)) {
      setStatus({
        kind: "invalid",
        message: email ? MESSAGES.invalid : MESSAGES.empty,
      })
      inputRef.current?.focus()
      return
    }

    setStatus({ kind: "submitting" })
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company }),
      })
      if (res.status === 429) {
        const seconds = Number(res.headers.get("Retry-After"))
        setStatus({ kind: "limited", seconds: seconds > 0 ? seconds : 60 })
        return
      }
      const data: { ok?: boolean; reason?: string } = await res
        .json()
        .catch(() => ({}))

      if (res.ok && data.ok) {
        setStatus({ kind: "success" })
        formElement.reset()
        return
      }
      if (data.reason === "invalid_email") {
        setStatus({ kind: "invalid", message: MESSAGES.invalid })
        inputRef.current?.focus()
        return
      }
      setStatus({
        kind: "error",
        message:
          data.reason === "not_configured"
            ? MESSAGES.not_configured
            : MESSAGES.provider_error,
      })
    } catch {
      setStatus({ kind: "error", message: MESSAGES.network })
    }
  }

  const invalid = status.kind === "invalid"
  const submitting = status.kind === "submitting"

  return (
    <form noValidate onSubmit={onSubmit}>
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          ref={inputRef}
          id={inputId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="you@example.com"
          aria-invalid={invalid || undefined}
          aria-describedby={messageId}
          disabled={submitting || status.kind === "limited"}
          onChange={() => invalid && setStatus({ kind: "idle" })}
          className={cx(
            "h-13 w-full min-w-0 rounded-[3px] border bg-background px-4 text-base text-text-primary transition-[color,background-color,border-color] placeholder:text-text-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 sm:flex-1",
            invalid
              ? "border-danger focus-visible:outline-danger"
              : "border-border hover:border-text-secondary/60 focus-visible:border-primary focus-visible:outline-primary"
          )}
        />

        {/* Honeypot for bots. Hidden from people and assistive tech. */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
        >
          <label>
            Company
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting || status.kind === "limited"}
          className="h-13 shrink-0 pressable rounded-[3px] bg-primary px-7 text-[0.9375rem] font-semibold text-background hover:bg-primary-strong disabled:cursor-progress disabled:opacity-70"
        >
          {submitting ? "Subscribing…" : "Subscribe"}
        </button>
      </div>

      <div id={messageId} aria-live="polite" className="min-h-6">
        {(status.kind === "invalid" || status.kind === "error") && (
          <p
            role="alert"
            className="mt-3 flex gap-2 text-sm leading-relaxed text-danger"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {status.message}
          </p>
        )}
        {status.kind === "limited" && (
          <p className="mt-3 text-sm text-text-secondary">
            Too many attempts. Try again in {status.seconds}{" "}
            {status.seconds === 1 ? "second" : "seconds"}.
          </p>
        )}
        {status.kind === "success" && (
          <p
            role="status"
            className="mt-3 flex gap-2 text-sm leading-relaxed text-primary"
          >
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {MESSAGES.success}
          </p>
        )}
      </div>
    </form>
  )
}
