import { v } from "convex/values"

import { mutation, query } from "./_generated/server"
import { requireAdmin } from "./lib/admin"

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    return await ctx.storage.generateUploadUrl()
  },
})

export const saveMedia = mutation({
  args: {
    storageId: v.id("_storage"),
    kind: v.union(v.literal("image"), v.literal("video")),
    filename: v.string(),
    contentType: v.string(),
    size: v.number(),
    articleId: v.optional(v.id("articles")),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx)
    const mediaId = await ctx.db.insert("media", {
      ...args,
      uploadedBy: admin._id,
      createdAt: Date.now(),
    })
    const url = await ctx.storage.getUrl(args.storageId)
    return { mediaId, url }
  },
})

export const listMedia = query({
  args: { articleId: v.optional(v.id("articles")) },
  handler: async (ctx, { articleId }) => {
    await requireAdmin(ctx)
    const assets = articleId
      ? await ctx.db
          .query("media")
          .withIndex("by_articleId", (q) => q.eq("articleId", articleId))
          .order("desc")
          .collect()
      : await ctx.db.query("media").order("desc").take(200)
    return await Promise.all(
      assets.map(async (asset) => ({
        ...asset,
        url: await ctx.storage.getUrl(asset.storageId),
      }))
    )
  },
})

export const deleteMedia = mutation({
  args: { mediaId: v.id("media") },
  handler: async (ctx, { mediaId }) => {
    await requireAdmin(ctx)
    const asset = await ctx.db.get("media", mediaId)
    if (!asset) return { success: false }
    await ctx.storage.delete(asset.storageId)
    await ctx.db.delete("media", mediaId)
    return { success: true }
  },
})
