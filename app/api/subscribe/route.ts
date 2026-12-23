import { createHash } from "node:crypto"
import { fetchMutation } from "convex/nextjs"

import { api } from "@/convex/_generated/api"
import { subscribe } from "@/lib/newsletter/providers"

const STATUS = {
  invalid_email: 400,
  not_configured: 503,
  provider_error: 502,
} as const

export async function POST(request: Request) {
  // Vercel supplies the client address. Other proxies must overwrite forwarding headers.
  const address =
    request.headers
      .get(process.env.VERCEL ? "x-vercel-forwarded-for" : "x-forwarded-for")
      ?.split(",")
      .at(-1)
      ?.trim() || "local"
  const key = createHash("sha256").update(address).digest("hex")
  let retryAfter: number
  try {
    retryAfter = await fetchMutation(api.subscriptions.checkSignup, { key })
  } catch {
    return Response.json(
      { ok: false, reason: "provider_error" },
      { status: 503 }
    )
  }
  if (retryAfter > 0) {
    return Response.json(
      { ok: false, reason: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    )
  }

  let email = ""
  let company = ""
  try {
    const body = await request.json()
    email = typeof body?.email === "string" ? body.email : ""
    company = typeof body?.company === "string" ? body.company : ""
  } catch {
    return Response.json(
      { ok: false, reason: "invalid_email" },
      { status: 400 }
    )
  }

  // Honeypot: real visitors never see or fill this field.
  if (company) return Response.json({ ok: true })

  const result = await subscribe(email, new URL(request.url).origin)
  if (result.ok) return Response.json(result)
  return Response.json(result, { status: STATUS[result.reason] })
}
