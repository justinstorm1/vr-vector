"use node"

import { v } from "convex/values"
import { Resend } from "resend"

import { internal } from "./_generated/api"
import { env, internalAction } from "./_generated/server"
import { renderArticleEmail, renderArticleText } from "./lib/articleEmail"
import {
  articleHref,
  excerptFromContent,
  isExternal,
  readingMinutes,
} from "../lib/articles"

/**
 * Creates a Resend Broadcast of a newly published article to the
 * "VR Vector Newsletter" segment. Queued by convex/articles.ts the first
 * time an article with "Email subscribers" ticked goes live.
 *
 * By default the Broadcast is a draft to review and send in Resend. Set
 * NEWSLETTER_AUTO_SEND=true on the Convex deployment to send immediately.
 */
export const sendArticle = internalAction({
  args: { articleId: v.id("articles") },
  handler: async (ctx, { articleId }) => {
    const fail = (emailError: string) =>
      ctx.runMutation(internal.articles.setEmailResult, {
        id: articleId,
        emailStatus: "failed",
        emailError,
      })

    const article = await ctx.runQuery(internal.articles.getForEmail, {
      id: articleId,
    })
    if (!article || article.emailStatus !== "queued") return
    if (article.status !== "published" || !article.emailSubscribers) {
      // Unpublished or unticked before the job ran: start over next time.
      await ctx.runMutation(internal.articles.setEmailResult, {
        id: articleId,
        emailStatus: undefined,
      })
      return
    }

    const apiKey = env.RESEND_API_KEY
    const segmentId = env.RESEND_SEGMENT_ID
    const from = env.EMAIL_FROM
    if (!apiKey || !segmentId || !from) {
      await fail(
        "Set RESEND_API_KEY, RESEND_SEGMENT_ID and EMAIL_FROM on the Convex deployment."
      )
      return
    }

    const siteUrl = (env.SITE_URL ?? "https://vrvector.com").replace(/\/$/, "")
    const external = isExternal(article)
    const href = articleHref(article)
    const url = external ? href : `${siteUrl}${href}`
    const summary =
      article.excerpt ??
      article.metaDescription ??
      excerptFromContent(article.content) ??
      ""
    // Uploaded images go through the site's image optimizer, so email
    // clients get a resized copy instead of the original from Convex.
    const imageUrl = article.headerImage
      ? /\.convex\.cloud$/.test(safeHost(article.headerImage))
        ? `${siteUrl}/_next/image?url=${encodeURIComponent(article.headerImage)}&w=1200&q=75`
        : article.headerImage
      : null

    const html = renderArticleEmail({
      title: article.title,
      author: article.author,
      summary,
      category: article.category,
      url,
      publishedAt: article.date,
      readMinutes: external ? undefined : readingMinutes(article.content),
      imageUrl,
      imageAlt: "",
      // The body's opening, unless the summary already came from it.
      excerpt:
        external || !article.excerpt
          ? ""
          : (excerptFromContent(article.content, 320) ?? ""),
      keyPoints: [],
      siteUrl,
      mailingAddress: env.MAILING_ADDRESS ?? "",
    })

    const autoSend = env.NEWSLETTER_AUTO_SEND === "true"
    const resend = new Resend(apiKey)
    const broadcast = {
      name: `article:${article.slug ?? article._id}`,
      segmentId,
      from,
      subject: article.title,
      previewText: summary,
      html,
      text: renderArticleText(article.title, summary, url),
    }
    const { data, error } = autoSend
      ? await resend.broadcasts.create({ ...broadcast, send: true })
      : await resend.broadcasts.create(broadcast)
    if (error || !data) {
      await fail(error?.message ?? "Resend did not create the broadcast.")
      return
    }
    await ctx.runMutation(internal.articles.setEmailResult, {
      id: articleId,
      emailStatus: autoSend ? "sent" : "draft",
      broadcastId: data.id,
    })
  },
})

function safeHost(url: string) {
  try {
    return new URL(url).hostname
  } catch {
    return ""
  }
}
