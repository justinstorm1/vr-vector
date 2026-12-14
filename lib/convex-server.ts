import "server-only"

import { fetchQuery } from "convex/nextjs"
import { unstable_cache } from "next/cache"

import { api } from "@/convex/_generated/api"
import type { ArticleSummary } from "@/lib/articles"

/**
 * Public pages read articles only through these cached functions, never
 * through client `useQuery`, which keeps Convex reads and egress low.
 * New and changed articles show up within a minute.
 */
const REVALIDATE_SECONDS = 60

const cachedPublishedArticles = unstable_cache(
  async () => fetchQuery(api.articles.listPublishedArticles, {}),
  ["published-articles"],
  { revalidate: REVALIDATE_SECONDS, tags: ["articles"] }
)

const cachedPublishedArticle = unstable_cache(
  async (idOrSlug: string) =>
    fetchQuery(api.articles.getPublishedArticle, { idOrSlug }),
  ["published-article"],
  { revalidate: REVALIDATE_SECONDS, tags: ["articles"] }
)

/** Published articles, newest first. Never throws: the site stays up. */
export async function getPublishedArticles(): Promise<ArticleSummary[]> {
  try {
    return await cachedPublishedArticles()
  } catch (error) {
    console.error("Failed to load articles from Convex", error)
    return []
  }
}

export async function getPublishedArticle(idOrSlug: string) {
  try {
    return await cachedPublishedArticle(idOrSlug)
  } catch (error) {
    console.error(`Failed to load article "${idOrSlug}" from Convex`, error)
    return null
  }
}
