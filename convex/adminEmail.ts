import { v } from "convex/values"

import { components } from "./_generated/api"
import { internalMutation } from "./_generated/server"
import { isAdminEmail } from "./lib/admin"

// Convex Auth calls this sender after validation and rate limiting. Check the
// actual recipient and keep the same public response for unlisted addresses.
export const sendSignInLink = internalMutation({
  args: {
    options: v.object({
      apiKey: v.string(),
      initialBackoffMs: v.number(),
      retryAttempts: v.number(),
      testMode: v.boolean(),
    }),
    from: v.string(),
    to: v.array(v.string()),
    subject: v.optional(v.string()),
    text: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    if (args.to.length !== 1 || !isAdminEmail(args.to[0])) return "skipped"
    return ctx.runMutation(components.resend.lib.sendEmail, args)
  },
})
