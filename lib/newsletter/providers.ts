import "server-only"

import { Resend } from "resend"

/**
 * Newsletter provider adapters. Select one with NEWSLETTER_PROVIDER and set
 * that provider's variables (see README). If nothing is configured the
 * subscribe endpoint reports that signups are unavailable; it never
 * pretends a subscription succeeded.
 */

export type SubscribeResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "invalid_email" | "provider_error" }

type Provider = (email: string) => Promise<Response>

function env(name: string) {
  const value = process.env[name]?.trim()
  return value ? value : undefined
}

const providers: Record<string, () => Provider | undefined> = {
  // https://resend.com/docs/api-reference/contacts/create-contact
  // Saves each signup as a Resend contact so you can email everyone with a
  // Broadcast from the Resend dashboard.
  resend: () => {
    const key = env("RESEND_API_KEY")
    if (!key) return
    // "VR Vector Newsletter" segment. Contacts are still created without it.
    const segmentId = env("RESEND_SEGMENT_ID")
    const resend = new Resend(key)
    return async (email) => {
      const { error } = await resend.contacts.create({
        email,
        ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
      })
      if (!error) return new Response(null, { status: 201 })
      return new Response(JSON.stringify(error), {
        status:
          "statusCode" in error && typeof error.statusCode === "number"
            ? error.statusCode
            : 500,
      })
    }
  },

  // https://docs.buttondown.com/api-subscribers-create
  buttondown: () => {
    const key = env("BUTTONDOWN_API_KEY")
    if (!key) return
    return (email) =>
      fetch("https://api.buttondown.com/v1/subscribers", {
        method: "POST",
        headers: {
          Authorization: `Token ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email_address: email }),
      })
  },

  // https://developers.kit.com/api-reference/subscribers/create-a-subscriber
  kit: () => {
    const key = env("KIT_API_KEY")
    const formId = env("KIT_FORM_ID")
    if (!key || !formId) return
    return async (email) => {
      const headers = {
        "X-Kit-Api-Key": key,
        "Content-Type": "application/json",
      }
      const created = await fetch("https://api.kit.com/v4/subscribers", {
        method: "POST",
        headers,
        body: JSON.stringify({ email_address: email }),
      })
      if (!created.ok) return created
      return fetch(`https://api.kit.com/v4/forms/${formId}/subscribers`, {
        method: "POST",
        headers,
        body: JSON.stringify({ email_address: email }),
      })
    }
  },

  // https://mailchimp.com/developer/marketing/api/list-members/
  mailchimp: () => {
    const key = env("MAILCHIMP_API_KEY")
    const listId = env("MAILCHIMP_AUDIENCE_ID")
    const dc = key?.split("-")[1]
    if (!key || !listId || !dc) return
    return (email) =>
      fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${listId}/members`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`vrvector:${key}`).toString("base64")}`,
          "Content-Type": "application/json",
        },
        // "pending" sends a confirmation email (double opt-in).
        body: JSON.stringify({ email_address: email, status: "pending" }),
      })
  },

  // https://developers.beehiiv.com/api-reference/subscriptions/create
  beehiiv: () => {
    const key = env("BEEHIIV_API_KEY")
    const publicationId = env("BEEHIIV_PUBLICATION_ID")
    if (!key || !publicationId) return
    return (email) =>
      fetch(
        `https://api.beehiiv.com/v2/publications/${publicationId}/subscriptions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            reactivate_existing: false,
            send_welcome_email: true,
            utm_source: "vrvector.com",
          }),
        }
      )
  },

  // Generic JSON webhook (Zapier, Make, n8n, a custom API, etc.)
  webhook: () => {
    const url = env("NEWSLETTER_WEBHOOK_URL")
    if (!url) return
    const secret = env("NEWSLETTER_WEBHOOK_SECRET")
    return (email) =>
      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
        },
        body: JSON.stringify({ email, source: "vrvector.com" }),
      })
  },
}

function getProvider(): Provider | undefined {
  // Resend is used by default whenever its API key is present.
  const name =
    env("NEWSLETTER_PROVIDER")?.toLowerCase() ??
    (env("RESEND_API_KEY") ? "resend" : undefined)
  if (!name || !(name in providers)) return
  return providers[name]()
}

export function isNewsletterConfigured() {
  return getProvider() !== undefined
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(email: string) {
  return email.length <= 254 && EMAIL_PATTERN.test(email)
}

/** Providers that answer "already subscribed" with an error status. */
function isAlreadySubscribed(status: number, body: string) {
  return (
    (status === 400 || status === 409 || status === 422) &&
    /already|exists|member/i.test(body)
  )
}

export async function subscribe(rawEmail: string): Promise<SubscribeResult> {
  const email = rawEmail.trim().toLowerCase()
  if (!isValidEmail(email)) return { ok: false, reason: "invalid_email" }

  const provider = getProvider()
  if (!provider) return { ok: false, reason: "not_configured" }

  try {
    const res = await provider(email)
    if (res.ok) return { ok: true }
    const body = await res.text()
    if (isAlreadySubscribed(res.status, body)) return { ok: true }
    console.error(`[newsletter] provider responded ${res.status}: ${body}`)
    return { ok: false, reason: "provider_error" }
  } catch (error) {
    console.error("[newsletter] request failed", error)
    return { ok: false, reason: "provider_error" }
  }
}
