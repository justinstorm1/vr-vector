import {
  ARTICLES_PATH,
  articleHref,
  FEED_PATH,
  isExternal,
} from "@/lib/articles"
import { getPublishedArticles } from "@/lib/convex-server"
import { cachedImageUrl } from "@/lib/images"
import { siteConfig } from "@/lib/site-config"

// Picks up newly published articles without a redeploy.
export const revalidate = 600

function escapeXml(s: string) {
  return s.replace(
    /[<>&'"]/g,
    (ch) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;",
      })[ch]!
  )
}

export async function GET() {
  // Every published article, newest first.
  const articles = await getPublishedArticles()
  const channelUrl = `${siteConfig.url}${ARTICLES_PATH}`

  const items = articles.map((a) => {
    const href = articleHref(a)
    const url = isExternal(a) ? href : `${siteConfig.url}${href}`
    const description = a.metaDescription ?? a.excerpt
    const image = a.headerImage && cachedImageUrl(a.headerImage)
    return [
      "    <item>",
      `      <title>${escapeXml(a.title)}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      isExternal(a)
        ? `      <guid isPermaLink="false">${a._id}</guid>`
        : `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <pubDate>${new Date(a.date).toUTCString()}</pubDate>`,
      `      <dc:creator>${escapeXml(a.author)}</dc:creator>`,
      ...[a.category, ...(a.tags ?? [])].map(
        (c) => `      <category>${escapeXml(c)}</category>`
      ),
      description &&
        `      <description>${escapeXml(description)}</description>`,
      image &&
        `      <enclosure url="${escapeXml(image)}" type="image/jpeg" length="0" />`,
      image &&
        `      <media:content url="${escapeXml(image)}" medium="image" />`,
      "    </item>",
    ]
      .filter(Boolean)
      .join("\n")
  })

  const lastBuild = articles[0]
    ? `\n    <lastBuildDate>${new Date(articles[0].updatedAt ?? articles[0].date).toUTCString()}</lastBuildDate>`
    : ""

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(siteConfig.name)}</title>
    <link>${channelUrl}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>en-us</language>
    <atom:link href="${siteConfig.url}${FEED_PATH}" rel="self" type="application/rss+xml" />${lastBuild}
${items.join("\n")}
  </channel>
</rss>
`

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}
