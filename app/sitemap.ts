import type { MetadataRoute } from "next"

import { getTopics, topicHref } from "@/components/articles/topic-page"
import { ARTICLES_PATH, articleHref, isExternal } from "@/lib/articles"
import { getPublishedArticles } from "@/lib/convex-server"
import { siteConfig } from "@/lib/site-config"

// Rebuilt at most hourly, so new articles appear without a deploy.
export const revalidate = 3600

const changedAt = (a: { date: number; updatedAt?: number }) =>
  a.updatedAt ?? a.date

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, tags] = await Promise.all([
    getPublishedArticles(),
    getTopics("category"),
    getTopics("tag"),
  ])
  const url = (path: string) => `${siteConfig.url}${path}`

  return [
    { url: siteConfig.url, changeFrequency: "weekly", priority: 1 },
    { url: url(ARTICLES_PATH), changeFrequency: "daily", priority: 0.8 },
    {
      url: url(siteConfig.athleticsHref),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    // Imported links live on other sites, so only written articles count.
    ...articles
      .filter((a) => !isExternal(a))
      .map((a) => ({
        url: url(articleHref(a)),
        lastModified: new Date(changedAt(a)),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ...[...categories.values(), ...tags.values()].map((t) => ({
      url: url(topicHref(t.kind, t.name)),
      lastModified: new Date(Math.max(...t.articles.map(changedAt))),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    {
      url: url(siteConfig.privacyHref),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: url(siteConfig.termsHref),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ]
}
