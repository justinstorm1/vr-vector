import { ConvexError, v } from "convex/values"

import { internal } from "./_generated/api"
import type { Id } from "./_generated/dataModel"
import {
  internalMutation,
  internalQuery,
  type QueryCtx,
} from "./_generated/server"
import { logActivity } from "./activity"
import { isAdminEmail } from "./lib/admin"

/**
 * One-off import of a StormXR article backup, driven by
 * scripts/import-stormxr.mjs. Internal only: these can be run with the
 * deployment's admin key (`npx convex run`), never from the browser.
 * Imported articles never send the newsletter.
 */

/** Slugs and links already here, so re-running never duplicates. */
export const existing = internalQuery({
  args: {},
  handler: async (ctx) => {
    const articles = await ctx.db.query("articles").collect()
    return {
      slugs: articles.flatMap((a) => (a.slug ? [a.slug] : [])),
      links: articles.flatMap((a) => (a.link ? [a.link] : [])),
    }
  },
})

export const uploadUrls = internalMutation({
  args: { count: v.number() },
  handler: async (ctx, { count }) => {
    const urls: string[] = []
    for (let i = 0; i < count; i++) {
      urls.push(await ctx.storage.generateUploadUrl())
    }
    return urls
  },
})

async function importer(ctx: Pick<QueryCtx, "db">) {
  const users = await ctx.db.query("users").collect()
  const admin = users.find((u) => isAdminEmail(u.email))
  if (!admin) {
    throw new ConvexError(
      "Sign in to /admin once on this deployment first, so uploads have an owner."
    )
  }
  return admin._id
}

/** Records uploaded files in `media` and returns their public URLs. */
export const registerFiles = internalMutation({
  args: {
    files: v.array(
      v.object({
        storageId: v.id("_storage"),
        filename: v.string(),
        contentType: v.string(),
        size: v.number(),
      })
    ),
  },
  handler: async (ctx, { files }) => {
    const uploadedBy = await importer(ctx)
    const out: {
      storageId: Id<"_storage">
      mediaId: Id<"media">
      url: string
    }[] = []
    for (const f of files) {
      const url = await ctx.storage.getUrl(f.storageId)
      if (!url) throw new ConvexError(`Upload ${f.filename} is missing.`)
      const mediaId = await ctx.db.insert("media", {
        ...f,
        kind: f.contentType.startsWith("video/") ? "video" : "image",
        uploadedBy,
        createdAt: Date.now(),
      })
      out.push({ storageId: f.storageId, mediaId, url })
    }
    return out
  },
})

/**
 * Inserts cleaned articles (see the script for the field mapping). The
 * schema validates every row; duplicates by slug or link are skipped.
 */
export const importArticles = internalMutation({
  args: {
    articles: v.array(
      v.object({ article: v.any(), mediaIds: v.array(v.id("media")) })
    ),
  },
  handler: async (ctx, { articles }) => {
    const results: { title: string; result: "imported" | "skipped" }[] = []
    for (const { article, mediaIds } of articles) {
      const dupe =
        (article.slug &&
          (await ctx.db
            .query("articles")
            .withIndex("by_slug", (q) => q.eq("slug", article.slug))
            .first())) ||
        (article.link &&
          (await ctx.db
            .query("articles")
            .filter((q) => q.eq(q.field("link"), article.link))
            .first()))
      if (dupe) {
        results.push({ title: article.title, result: "skipped" })
        continue
      }
      const articleId = await ctx.db.insert("articles", {
        ...article,
        emailSubscribers: false,
      })
      for (const mediaId of mediaIds) {
        const m = await ctx.db.get("media", mediaId)
        if (m && !m.articleId)
          await ctx.db.patch("media", mediaId, { articleId })
      }
      if (
        article.status === "scheduled" &&
        typeof article.scheduledFor === "number" &&
        article.scheduledFor > Date.now()
      ) {
        await ctx.scheduler.runAt(
          article.scheduledFor,
          internal.articles.publishScheduledArticles
        )
      }
      await logActivity(ctx, {
        action: "article.create",
        targetId: articleId,
        targetTitle: article.title,
        detail: "Imported from StormXR",
      })
      results.push({ title: article.title, result: "imported" })
    }
    return results
  },
})
