import { getAuthUserId } from "@convex-dev/auth/server"
import { ConvexError } from "convex/values"

import type { Doc } from "../_generated/dataModel"
import { env, type MutationCtx, type QueryCtx } from "../_generated/server"

/**
 * Admins are the addresses in the ADMIN_EMAILS environment variable of the
 * Convex deployment (comma separated). Removing an address takes effect on
 * the next request.
 */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const admins = (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return admins.includes(email.trim().toLowerCase())
}

/** The signed-in user if they are an admin, otherwise null. */
export async function getAdmin(
  ctx: QueryCtx | MutationCtx
): Promise<Doc<"users"> | null> {
  const userId = await getAuthUserId(ctx)
  if (userId === null) return null
  const user = await ctx.db.get("users", userId)
  return user && isAdminEmail(user.email) ? user : null
}

/**
 * Call first in every function that reads drafts or changes data.
 * Convex functions are public endpoints: hiding the admin pages is not
 * enough on its own.
 */
export async function requireAdmin(
  ctx: QueryCtx | MutationCtx
): Promise<Doc<"users">> {
  const admin = await getAdmin(ctx)
  if (!admin) throw new ConvexError("Not authorized")
  return admin
}
