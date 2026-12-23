import "server-only"

import { createHash, createHmac, timingSafeEqual } from "node:crypto"

import { siteConfig } from "@/lib/site-config"

/**
 * Double opt-in for providers that add contacts straight away (Resend).
 * A signup only emails a confirmation link; the address joins the list when
 * its owner confirms. The link is a signed, expiring token, so nothing is
 * stored for addresses that never confirm.
 */

export const CONFIRM_PATH = "/newsletter/confirm"
const TTL_MS = 3 * 24 * 60 * 60 * 1000

function secret() {
  const key =
    process.env.NEWSLETTER_CONFIRM_SECRET?.trim() ||
    process.env.RESEND_API_KEY?.trim()
  if (!key) throw new Error("No secret to sign newsletter confirmations")
  // Derived, so the API key itself never signs anything.
  return createHash("sha256").update(`newsletter-confirm:${key}`).digest()
}

const sign = (payload: string) =>
  createHmac("sha256", secret()).update(payload).digest("base64url")

export function createConfirmToken(email: string, now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: now + TTL_MS })
  ).toString("base64url")
  return `${payload}.${sign(payload)}`
}

export type ConfirmTokenResult =
  { ok: true; email: string } | { ok: false; reason: "invalid" | "expired" }

export function readConfirmToken(token: string): ConfirmTokenResult {
  const [payload, signature, extra] = token.split(".")
  if (!payload || !signature || extra !== undefined) {
    return { ok: false, reason: "invalid" }
  }
  const expected = Buffer.from(sign(payload))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { ok: false, reason: "invalid" }
  }
  try {
    const { email, exp } = JSON.parse(
      Buffer.from(payload, "base64url").toString()
    )
    if (typeof email !== "string" || typeof exp !== "number") {
      return { ok: false, reason: "invalid" }
    }
    if (Date.now() > exp) return { ok: false, reason: "expired" }
    return { ok: true, email }
  } catch {
    return { ok: false, reason: "invalid" }
  }
}

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!
  )

/** Subject, HTML and text of the confirmation email. */
export function confirmEmail(link: string) {
  const subject = `Confirm your ${siteConfig.name} subscription`
  const lines = [
    `Someone, hopefully you, asked to receive new ${siteConfig.name} articles at this address.`,
    "Confirm within three days to start receiving them. If you didn't ask, ignore this email and you won't hear from us again.",
  ]
  const footer = `${siteConfig.name}, a ${siteConfig.company} brand. ${siteConfig.mailingAddress.join(", ")}`
  const text = `${lines.join("\n\n")}\n\nConfirm your subscription: ${link}\n\n${footer}`
  // Same dark background as the newsletter (convex/lib/articleEmail.ts),
  // set as bgcolor attributes and inline styles so clients that strip one
  // still show it, with dark-mode hints so clients don't invert it.
  const bg = "#080D16"
  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${esc(subject)}</title>
  <style>
    :root { color-scheme: dark; supported-color-schemes: dark; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: ${bg}; }
    @media (prefers-color-scheme: dark) {
      body, .wrapper, .container { background-color: ${bg} !important; }
    }
  </style>
</head>
<body bgcolor="${bg}" style="margin:0;padding:0;background-color:${bg};color:#F4F7FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table role="presentation" class="wrapper" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${bg}" style="background-color:${bg};">
    <tr>
      <td align="center" bgcolor="${bg}" style="background-color:${bg};padding:40px 20px;">
        <table role="presentation" class="container" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${bg}" style="background-color:${bg};max-width:520px;">
          <tr>
            <td bgcolor="${bg}" style="background-color:${bg};color:#F4F7FB;font-size:22px;font-weight:600;padding-bottom:20px;">${esc(subject)}</td>
          </tr>
          ${lines
            .map(
              (l) =>
                `<tr><td bgcolor="${bg}" style="background-color:${bg};font-size:16px;line-height:1.6;color:#C4CEDB;padding-bottom:16px;">${esc(l)}</td></tr>`
            )
            .join("")}
          <tr>
            <td bgcolor="${bg}" style="background-color:${bg};padding:12px 0 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="#00D4F0" style="background-color:#00D4F0;border-radius:3px;">
                    <a href="${esc(link)}" style="display:inline-block;color:${bg};font-size:16px;font-weight:600;text-decoration:none;padding:14px 24px;border-radius:3px;">Confirm subscription</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="${bg}" style="background-color:${bg};font-size:13px;line-height:1.6;color:#98A6BA;">${esc(footer)}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
  return { subject, html, text }
}
