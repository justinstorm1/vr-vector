import { ConvexError, v } from "convex/values"

import { internal } from "./_generated/api"
import type { Doc, Id } from "./_generated/dataModel"
import {
  env,
  internalMutation,
  internalQuery,
  mutation,
  query,
  type MutationCtx,
} from "./_generated/server"
import { logActivity } from "./activity"
import { requireAdmin } from "./lib/admin"
import { articleStatus, emailStatus } from "./schema"
import { readingMinutes, reservedSlugs } from "../lib/articles"

type Status = Doc<"articles">["status"]

// ---------------------------------------------------------------------------
// Helpers

function isPublished(a: Doc<"articles">) {
  return a.status ? a.status === "published" : a.published
}

/** List views never get the (large) rich-text body. */
function withoutContent(a: Doc<"articles">) {
  const { content, ...rest } = a
  void content
  return rest
}

/** Names an edit by the status change it made, if any. */
function statusChangeAction(before: Doc<"articles">, status: Status) {
  if (status === before.status) return "article.update" as const
  if (status === "published") return "article.publish" as const
  if (status === "scheduled") return "article.schedule" as const
  return "article.unpublish" as const
}

async function checkSlug(
  ctx: MutationCtx,
  raw: string,
  articleId?: Id<"articles">
) {
  const slug = raw.trim()
  if (!slug) throw new ConvexError("Add a slug.")
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new ConvexError(
      "Slugs can only use lowercase letters, numbers and single hyphens."
    )
  }
  if (reservedSlugs.includes(slug)) {
    throw new ConvexError(`“${slug}” is reserved. Pick another slug.`)
  }
  const existing = await ctx.db
    .query("articles")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .first()
  if (existing && existing._id !== articleId) {
    throw new ConvexError("That slug is already in use.")
  }
  return slug
}

function checkLink(raw: string) {
  try {
    const url = new URL(raw.trim())
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString()
    }
  } catch {
    // Fall through.
  }
  throw new ConvexError("Enter the article's full web address (https://…).")
}

function required(value: string, what: string) {
  const clean = value.trim()
  if (!clean) throw new ConvexError(`Add ${what}.`)
  return clean
}

/**
 * Runs publishScheduledArticles once, at the publish time, instead of
 * polling on a cron. A job left behind by a reschedule is harmless: it only
 * publishes articles that are still scheduled and due.
 */
async function schedulePublish(
  ctx: MutationCtx,
  status: Status,
  scheduledFor: number | undefined
) {
  if (status !== "scheduled" || scheduledFor === undefined) return
  await ctx.scheduler.runAt(
    Math.max(scheduledFor, Date.now()),
    internal.articles.publishScheduledArticles
  )
}

/**
 * Queues the newsletter the first time an article is live with
 * "Email subscribers" ticked. `emailStatus` makes it happen once at most.
 */
async function maybeQueueEmail(ctx: MutationCtx, articleId: Id<"articles">) {
  const a = await ctx.db.get("articles", articleId)
  if (!a || !isPublished(a) || !a.emailSubscribers) return
  if (a.emailStatus !== undefined) return
  await ctx.db.patch("articles", articleId, { emailStatus: "queued" })
  await ctx.scheduler.runAfter(0, internal.newsletter.sendArticle, {
    articleId,
  })
}

/** Every URL a TipTap document points at (images, videos, posters). */
function referencedUrls(content: unknown, out = new Set<string>()) {
  if (Array.isArray(content)) {
    for (const item of content) referencedUrls(item, out)
  } else if (content && typeof content === "object") {
    const node = content as Record<string, unknown>
    const attrs = node.attrs as Record<string, unknown> | undefined
    for (const key of ["src", "poster"]) {
      if (typeof attrs?.[key] === "string") out.add(attrs[key] as string)
    }
    referencedUrls(node.content, out)
  }
  return out
}

/**
 * Attaches uploads that the article uses but that aren't linked to it yet
 * (for example, files uploaded before the first save), so deleting the
 * article also deletes them.
 */
async function claimMedia(ctx: MutationCtx, articleId: Id<"articles">) {
  const a = await ctx.db.get("articles", articleId)
  if (!a) return
  const urls = referencedUrls(a.content)
  if (a.headerImage) urls.add(a.headerImage)
  if (urls.size === 0) return
  const loose = await ctx.db
    .query("media")
    .withIndex("by_articleId", (q) => q.eq("articleId", undefined))
    .take(200)
  for (const m of loose) {
    const url = await ctx.storage.getUrl(m.storageId)
    if (url && urls.has(url)) {
      await ctx.db.patch("media", m._id, { articleId })
    }
  }
}

// ---------------------------------------------------------------------------
// Public, read-only

export const listPublishedArticles = query({
  args: {},
  handler: async (ctx) => {
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect()
    return articles
      .filter(isPublished)
      .sort((a, b) => b.date - a.date)
      .map((a) => ({
        ...withoutContent(a),
        // Cards show reading time without downloading the body.
        readMinutes: readingMinutes(a.content),
      }))
  },
})

export const getPublishedArticle = query({
  args: { idOrSlug: v.string() },
  handler: async (ctx, { idOrSlug }) => {
    const id = ctx.db.normalizeId("articles", idOrSlug)
    const article = id
      ? await ctx.db.get("articles", id)
      : await ctx.db
          .query("articles")
          .withIndex("by_slug", (q) => q.eq("slug", idOrSlug))
          .first()
    return article && isPublished(article) ? article : null
  },
})

// ---------------------------------------------------------------------------
// Admin queries

export const listAllArticles = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    const articles = await ctx.db.query("articles").collect()
    return articles.sort((a, b) => b.date - a.date).map(withoutContent)
  },
})

export const getArticleForEdit = query({
  // A string, so a mistyped URL shows "not found" instead of an error.
  args: { articleId: v.string() },
  handler: async (ctx, { articleId }) => {
    await requireAdmin(ctx)
    const id = ctx.db.normalizeId("articles", articleId)
    return id ? await ctx.db.get("articles", id) : null
  },
})

export const checkSlugAvailable = query({
  args: { slug: v.string(), excludeArticleId: v.optional(v.id("articles")) },
  handler: async (ctx, { slug, excludeArticleId }) => {
    await requireAdmin(ctx)
    const existing = await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", slug.trim()))
      .first()
    return !existing || existing._id === excludeArticleId
  },
})

/** What the editor needs to explain the newsletter checkbox. */
export const newsletterSettings = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    const required = {
      RESEND_API_KEY: env.RESEND_API_KEY,
      RESEND_SEGMENT_ID: env.RESEND_SEGMENT_ID,
      EMAIL_FROM: env.EMAIL_FROM,
      SITE_URL: env.SITE_URL,
      MAILING_ADDRESS: env.MAILING_ADDRESS,
    }
    return {
      missing: Object.entries(required)
        .filter(([, value]) => !value)
        .map(([name]) => name),
    }
  },
})

// ---------------------------------------------------------------------------
// Written articles

const nativeArticleFields = {
  title: v.string(),
  slug: v.string(),
  author: v.string(),
  content: v.any(),
  excerpt: v.optional(v.string()),
  category: v.string(),
  tags: v.optional(v.array(v.string())),
  featured: v.optional(v.boolean()),
  status: articleStatus,
  scheduledFor: v.optional(v.number()),
  date: v.optional(v.number()),
  metaDescription: v.optional(v.string()),
  canonicalUrl: v.optional(v.string()),
  headerImage: v.optional(v.string()),
  emailSubscribers: v.optional(v.boolean()),
}

type NativeFields = {
  title: string
  slug: string
  author: string
  category: string
  status: Status
  scheduledFor?: number
  tags?: string[]
}

async function cleanNative(
  ctx: MutationCtx,
  args: NativeFields,
  articleId?: Id<"articles">
) {
  if (args.status === "scheduled" && args.scheduledFor === undefined) {
    throw new ConvexError("Pick a publish time.")
  }
  return {
    title: required(args.title, "a title"),
    author: required(args.author, "an author"),
    category: required(args.category, "a category"),
    slug: await checkSlug(ctx, args.slug, articleId),
    tags: args.tags?.map((t) => t.trim()).filter(Boolean),
  }
}

export const createArticle = mutation({
  args: nativeArticleFields,
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx)
    const clean = await cleanNative(ctx, args)
    const now = Date.now()
    const articleId = await ctx.db.insert("articles", {
      ...args,
      ...clean,
      featured: args.featured ?? false,
      scheduledFor: args.status === "scheduled" ? args.scheduledFor : undefined,
      published: args.status === "published",
      date: args.date ?? now,
      updatedAt: now,
      source: "native",
      authorId: admin._id,
      emailSubscribers: args.emailSubscribers ?? false,
    })
    await logActivity(ctx, {
      action: "article.create",
      actorId: admin._id,
      targetId: articleId,
      targetTitle: clean.title,
      detail: args.status === "draft" ? undefined : `Created as ${args.status}`,
      scheduledFor: args.status === "scheduled" ? args.scheduledFor : undefined,
    })
    await claimMedia(ctx, articleId)
    await schedulePublish(ctx, args.status, args.scheduledFor)
    await maybeQueueEmail(ctx, articleId)
    return articleId
  },
})

export const updateArticle = mutation({
  args: { articleId: v.id("articles"), ...nativeArticleFields },
  handler: async (ctx, { articleId, ...args }) => {
    const admin = await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article) throw new ConvexError("This article no longer exists.")
    // Links can't become written articles: the change only goes one way.
    if (article.source === "link") {
      throw new ConvexError(
        "Links to other sites can't be edited as written articles."
      )
    }
    const clean = await cleanNative(ctx, args, articleId)
    await ctx.db.patch("articles", articleId, {
      ...args,
      ...clean,
      featured: args.featured ?? false,
      scheduledFor: args.status === "scheduled" ? args.scheduledFor : undefined,
      published: args.status === "published",
      date: args.date ?? article.date,
      updatedAt: Date.now(),
      emailSubscribers: args.emailSubscribers ?? false,
    })
    await logActivity(ctx, {
      action: statusChangeAction(article, args.status),
      actorId: admin._id,
      targetId: articleId,
      targetTitle: clean.title,
      scheduledFor: args.status === "scheduled" ? args.scheduledFor : undefined,
    })
    await claimMedia(ctx, articleId)
    await schedulePublish(ctx, args.status, args.scheduledFor)
    await maybeQueueEmail(ctx, articleId)
    return { success: true }
  },
})

export const autosaveArticle = mutation({
  args: { articleId: v.id("articles"), content: v.any() },
  handler: async (ctx, { articleId, content }) => {
    await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article) return { success: false }
    await ctx.db.patch("articles", articleId, {
      content,
      updatedAt: Date.now(),
    })
    return { success: true }
  },
})

// ---------------------------------------------------------------------------
// Imported links (articles hosted on other sites)

const linkArticleFields = {
  link: v.string(),
  title: v.string(),
  author: v.string(),
  category: v.string(),
  headerImage: v.optional(v.string()),
  date: v.number(),
  published: v.boolean(),
  excerpt: v.optional(v.string()),
  emailSubscribers: v.optional(v.boolean()),
}

export const addLinkArticle = mutation({
  args: linkArticleFields,
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx)
    const title = required(args.title, "a title")
    const articleId = await ctx.db.insert("articles", {
      ...args,
      title,
      link: checkLink(args.link),
      author: required(args.author, "an author"),
      category: required(args.category, "a category"),
      headerImage: args.headerImage?.trim() || undefined,
      excerpt: args.excerpt?.trim() || undefined,
      source: "link",
      status: args.published ? "published" : "draft",
      updatedAt: Date.now(),
      authorId: admin._id,
      emailSubscribers: args.emailSubscribers ?? false,
    })
    await logActivity(ctx, {
      action: "article.create",
      actorId: admin._id,
      targetId: articleId,
      targetTitle: title,
      detail: "Imported link",
    })
    await claimMedia(ctx, articleId)
    await maybeQueueEmail(ctx, articleId)
    return articleId
  },
})

export const updateLinkArticle = mutation({
  args: { articleId: v.id("articles"), ...linkArticleFields },
  handler: async (ctx, { articleId, ...args }) => {
    const admin = await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article) throw new ConvexError("This article no longer exists.")
    // Turning a written article into a link goes through convertToLinkArticle.
    if (article.source !== "link") {
      throw new ConvexError("This is a written article, not a link.")
    }
    const status: Status = args.published ? "published" : "draft"
    const title = required(args.title, "a title")
    await ctx.db.patch("articles", articleId, {
      ...args,
      title,
      link: checkLink(args.link),
      author: required(args.author, "an author"),
      category: required(args.category, "a category"),
      headerImage: args.headerImage?.trim() || undefined,
      excerpt: args.excerpt?.trim() || undefined,
      source: "link",
      status,
      scheduledFor: undefined,
      updatedAt: Date.now(),
      emailSubscribers: args.emailSubscribers ?? false,
    })
    await logActivity(ctx, {
      action: statusChangeAction(article, status),
      actorId: admin._id,
      targetId: articleId,
      targetTitle: title,
      detail: "Imported link",
    })
    await claimMedia(ctx, articleId)
    await maybeQueueEmail(ctx, articleId)
    return { success: true }
  },
})

/**
 * Turns a written article into a link to the same article published on
 * another site. One way only: the written body, slug, tags and SEO fields
 * are removed. Uploads stay attached, so deleting the article still
 * deletes them.
 */
export const convertToLinkArticle = mutation({
  args: { articleId: v.id("articles"), link: v.string() },
  handler: async (ctx, { articleId, link }) => {
    const admin = await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article) throw new ConvexError("This article no longer exists.")
    if (article.source === "link") {
      throw new ConvexError("This article is already a link.")
    }
    // Links are live or hidden; a scheduled article goes back to draft.
    const published = article.status === "published"
    await ctx.db.patch("articles", articleId, {
      source: "link",
      link: checkLink(link),
      status: published ? "published" : "draft",
      published,
      scheduledFor: undefined,
      content: undefined,
      slug: undefined,
      tags: undefined,
      featured: undefined,
      metaDescription: undefined,
      canonicalUrl: undefined,
      updatedAt: Date.now(),
    })
    await logActivity(ctx, {
      action: "article.update",
      actorId: admin._id,
      targetId: articleId,
      targetTitle: article.title,
      detail: "Changed to a link to another site",
    })
    return { success: true }
  },
})

// ---------------------------------------------------------------------------
// Status changes and deletion

export const publishArticle = mutation({
  args: { articleId: v.id("articles") },
  handler: async (ctx, { articleId }) => {
    const admin = await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article) throw new ConvexError("This article no longer exists.")
    await ctx.db.patch("articles", articleId, {
      status: "published",
      published: true,
      scheduledFor: undefined,
      updatedAt: Date.now(),
    })
    await logActivity(ctx, {
      action: "article.publish",
      actorId: admin._id,
      targetId: articleId,
      targetTitle: article.title,
    })
    await maybeQueueEmail(ctx, articleId)
    return { success: true }
  },
})

export const unpublishArticle = mutation({
  args: { articleId: v.id("articles") },
  handler: async (ctx, { articleId }) => {
    const admin = await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article) throw new ConvexError("This article no longer exists.")
    await ctx.db.patch("articles", articleId, {
      status: "draft",
      published: false,
      scheduledFor: undefined,
      updatedAt: Date.now(),
    })
    await logActivity(ctx, {
      action: "article.unpublish",
      actorId: admin._id,
      targetId: articleId,
      targetTitle: article.title,
    })
    return { success: true }
  },
})

export const deleteArticle = mutation({
  args: { articleId: v.id("articles") },
  handler: async (ctx, { articleId }) => {
    const admin = await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article) return { success: false }
    const relatedMedia = await ctx.db
      .query("media")
      .withIndex("by_articleId", (q) => q.eq("articleId", articleId))
      .collect()
    for (const asset of relatedMedia) {
      await ctx.storage.delete(asset.storageId)
      await ctx.db.delete("media", asset._id)
    }
    await ctx.db.delete("articles", articleId)
    await logActivity(ctx, {
      action: "article.delete",
      actorId: admin._id,
      targetId: articleId,
      targetTitle: article.title,
      detail: relatedMedia.length
        ? `${relatedMedia.length} uploaded file${relatedMedia.length === 1 ? "" : "s"} removed`
        : undefined,
    })
    return { success: true }
  },
})

/** Tries the newsletter again after a failure. */
export const retryEmail = mutation({
  args: { articleId: v.id("articles") },
  handler: async (ctx, { articleId }) => {
    const admin = await requireAdmin(ctx)
    const article = await ctx.db.get("articles", articleId)
    if (!article || !isPublished(article)) {
      throw new ConvexError("Publish the article first.")
    }
    if (article.emailStatus !== "failed") return
    await ctx.db.patch("articles", articleId, {
      emailStatus: undefined,
      emailError: undefined,
      emailSubscribers: true,
    })
    await logActivity(ctx, {
      action: "article.email",
      actorId: admin._id,
      targetId: articleId,
      targetTitle: article.title,
      detail: "Retried the newsletter email",
    })
    await maybeQueueEmail(ctx, articleId)
  },
})

// ---------------------------------------------------------------------------
// Scheduled publishing

export const publishScheduledArticles = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now()
    const scheduled = await ctx.db
      .query("articles")
      .withIndex("by_status", (q) => q.eq("status", "scheduled"))
      .collect()
    for (const article of scheduled) {
      if (article.scheduledFor === undefined || article.scheduledFor > now) {
        continue
      }
      await ctx.db.patch("articles", article._id, {
        status: "published",
        published: true,
        updatedAt: now,
      })
      await logActivity(ctx, {
        action: "article.autopublish",
        targetId: article._id,
        targetTitle: article.title,
      })
      await maybeQueueEmail(ctx, article._id)
    }
  },
})

// ---------------------------------------------------------------------------
// Newsletter (internal)

export const getForEmail = internalQuery({
  args: { id: v.id("articles") },
  handler: async (ctx, { id }) => await ctx.db.get("articles", id),
})

export const setEmailResult = internalMutation({
  args: {
    id: v.id("articles"),
    /** Undefined puts the article back to "never emailed". */
    emailStatus: v.optional(emailStatus),
    broadcastId: v.optional(v.string()),
    emailError: v.optional(v.string()),
  },
  handler: async (ctx, { id, emailStatus, broadcastId, emailError }) => {
    const article = await ctx.db.get("articles", id)
    if (!article) return
    await ctx.db.patch("articles", id, { emailStatus, broadcastId, emailError })
    if (emailStatus === "draft" || emailStatus === "sent") {
      await logActivity(ctx, {
        action: "article.email",
        targetId: id,
        targetTitle: article.title,
        detail:
          emailStatus === "sent"
            ? "Emailed to the newsletter segment"
            : "Draft email created in Resend",
      })
    }
  },
})

/**
 * One-off repair: older link rows were saved without `source`, so the admin
 * counted them as written. Marks every row that has a link but no source as
 * a link. Safe to run again. `dryRun` only reports.
 */
export const backfillLinkSource = internalMutation({
  args: { dryRun: v.optional(v.boolean()) },
  handler: async (ctx, { dryRun }) => {
    const articles = await ctx.db.query("articles").collect()
    const missing = articles.filter((a) => a.source === undefined && a.link)
    if (!dryRun) {
      for (const a of missing) {
        await ctx.db.patch("articles", a._id, { source: "link" })
      }
    }
    return { fixed: dryRun ? 0 : missing.length, found: missing.length }
  },
})
