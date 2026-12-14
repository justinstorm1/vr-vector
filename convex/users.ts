import { ConvexError, v } from "convex/values"

import { components } from "./_generated/api"
import { internalMutation, query } from "./_generated/server"
import { getAdmin, isAdminEmail } from "./lib/admin"

const method = v.object({
  name: v.literal("emailMagicLink"),
  profile: v.object({}),
})

/** Convex Auth calls this once, the first time an address signs in. */
export const createUser = internalMutation({
  args: { method },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await ctx.db.insert("users", {})
  },
})

/**
 * Runs on every sign-in. Only admin addresses may sign in: anyone else is
 * rejected here, which on a first sign-in also rolls back the new user.
 */
export const onSignIn = internalMutation({
  args: { method, userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const email = await ctx.runQuery(
      components.authEmail.verifiedEmails.getPrimaryEmail,
      { userId }
    )
    if (!isAdminEmail(email)) {
      throw new ConvexError("This email address can't sign in.")
    }
    await ctx.db.patch("users", userId, { email: email ?? undefined })
    return null
  },
})

/** The signed-in admin, or null. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const admin = await getAdmin(ctx)
    return admin ? { email: admin.email ?? "" } : null
  },
})
