import { defineApp } from "convex/server"
import { v } from "convex/values"
import auth from "@convex-dev/auth/convex.config.js"
import authEmail from "@convex-dev/auth/components/email/convex.config.js"
import resend from "@convex-dev/resend/convex.config.js"

// Set these per deployment with `npx convex env set NAME value`.
// They are optional so a fresh deployment still starts; the admin and the
// newsletter report what is missing.
const app = defineApp({
  env: {
    /** Comma-separated addresses allowed to sign in to /admin. */
    ADMIN_EMAILS: v.optional(v.string()),
    /** Origin of the site: http://localhost:3000 in dev, https://vrvector.com in prod. */
    SITE_URL: v.optional(v.string()),
    RESEND_API_KEY: v.optional(v.string()),
    /** The "VR Vector Newsletter" segment. */
    RESEND_SEGMENT_ID: v.optional(v.string()),
    /** Sender on a domain verified in Resend, e.g. "VR Vector <hello@vrvector.com>". */
    EMAIL_FROM: v.optional(v.string()),
    /** Postal address shown in the newsletter footer (required by anti-spam law). */
    MAILING_ADDRESS: v.optional(v.string()),
    /** "true" sends the article email on publish. Otherwise a draft is created in Resend. */
    NEWSLETTER_AUTO_SEND: v.optional(v.literal("true")),
  },
})

// Convex Auth core (sessions), its email component (verified addresses and
// sign-in links), and the Resend component that delivers the sign-in emails.
app.use(auth)
app.use(authEmail)
app.use(resend)

export default app
