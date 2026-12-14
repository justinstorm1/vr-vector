import { MINUTE, RateLimiter } from "@convex-dev/rate-limiter"
import { v } from "convex/values"

import { components } from "./_generated/api"
import { mutation } from "./_generated/server"

const limits = new RateLimiter(components.rateLimiter, {
  subscribe: { kind: "fixed window", rate: 5, period: MINUTE },
})

export const checkSignup = mutation({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    if (!/^[a-f0-9]{64}$/.test(key)) throw new Error("Invalid signup key")
    const result = await limits.limit(ctx, "subscribe", { key })
    return result.ok ? 0 : Math.max(1, Math.ceil(result.retryAfter / 1000))
  },
})
