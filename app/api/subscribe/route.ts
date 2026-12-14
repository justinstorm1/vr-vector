import { subscribe } from "@/lib/newsletter/providers"

const STATUS = {
  invalid_email: 400,
  not_configured: 503,
  provider_error: 502,
} as const

export async function POST(request: Request) {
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

  const result = await subscribe(email)
  if (result.ok) return Response.json(result)
  return Response.json(result, { status: STATUS[result.reason] })
}
