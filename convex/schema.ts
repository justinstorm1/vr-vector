import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export const articleStatus = v.union(
  v.literal("draft"),
  v.literal("scheduled"),
  v.literal("published")
)

export const emailStatus = v.union(
  v.literal("queued"),
  v.literal("draft"),
  v.literal("sent"),
  v.literal("failed")
)

export default defineSchema({
  // Convex Auth keeps sessions and verified addresses in its components.
  // The app owns this table; `email` is copied in on every sign-in.
  users: defineTable({
    email: v.optional(v.string()),
  }).index("by_email", ["email"]),

  articles: defineTable({
    title: v.string(),
    author: v.string(),
    /** The category NAME, as text. See the categories table. */
    category: v.string(),
    /** Display and publish date (epoch ms, noon UTC for picked dates). */
    date: v.number(),
    /** Kept in sync with `status`, for simple filtering. */
    published: v.boolean(),
    status: articleStatus,
    slug: v.optional(v.string()),
    /** TipTap JSON document. Never returned by list queries. */
    content: v.optional(v.any()),
    excerpt: v.optional(v.string()),
    metaDescription: v.optional(v.string()),
    canonicalUrl: v.optional(v.string()),
    /** Header image URL (Convex storage or another site). */
    headerImage: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    featured: v.optional(v.boolean()),
    scheduledFor: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
    authorId: v.optional(v.id("users")),
    /** "link" rows point at an article on another site. */
    source: v.optional(v.union(v.literal("native"), v.literal("link"))),
    link: v.optional(v.string()),

    // Newsletter. `emailSubscribers` is the admin's choice; the email goes
    // out once, the first time the article is published, if it is set.
    emailSubscribers: v.optional(v.boolean()),
    emailStatus: v.optional(emailStatus),
    emailError: v.optional(v.string()),
    broadcastId: v.optional(v.string()),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_category", ["category"]),

  // Categories set up ahead of time. Articles store the category name as
  // text, so a category in use doesn't need a row here.
  categories: defineTable({
    name: v.string(),
  }),

  media: defineTable({
    storageId: v.id("_storage"),
    kind: v.union(v.literal("image"), v.literal("video")),
    filename: v.string(),
    contentType: v.string(),
    size: v.number(),
    articleId: v.optional(v.id("articles")),
    uploadedBy: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_articleId", ["articleId"])
    .index("by_uploadedBy", ["uploadedBy"]),

  // Audit log of admin changes. The actor's email is copied in so entries
  // stay readable after an account is removed.
  activity: defineTable({
    action: v.string(),
    actorId: v.optional(v.id("users")),
    actorEmail: v.optional(v.string()),
    targetId: v.optional(v.string()),
    targetTitle: v.optional(v.string()),
    detail: v.optional(v.string()),
    scheduledFor: v.optional(v.number()),
  }),
})
