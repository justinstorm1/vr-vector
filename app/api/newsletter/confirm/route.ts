import { CONFIRM_PATH } from "@/lib/newsletter/confirm"
import { confirmSubscription } from "@/lib/newsletter/providers"

/**
 * The confirmation page's button posts here. Confirming takes a click, not
 * just opening the link, so mail scanners that open links can't subscribe
 * anyone.
 */
export async function POST(request: Request) {
  let token = ""
  try {
    const value = (await request.formData()).get("token")
    token = typeof value === "string" ? value : ""
  } catch {
    // Treated as an invalid link below.
  }
  const result = await confirmSubscription(token)
  const status = result.ok ? "confirmed" : result.reason
  return Response.redirect(
    new URL(`${CONFIRM_PATH}?status=${status}`, request.url),
    303
  )
}
